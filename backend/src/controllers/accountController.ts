import { createHash, randomBytes, randomUUID } from 'crypto';
import { CookieOptions, NextFunction, Request, Response } from 'express';
import { query } from '../utils/dbPool';
import { hashPassword, verifyPassword } from '../utils/password';

const COOKIE = 'petalyx_session';
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

interface UserRow {
  id: string;
  email: string;
  name: string;
  gym_name: string;
  password_hash: string;
}

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const publicUser = (u: UserRow) => ({ id: u.id, email: u.email, name: u.name, gymName: u.gym_name });
const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const fail = (res: Response, status: number, message: string) => {
  res.status(status).json({ success: false, message });
};

function passwordProblem(password: unknown): string | null {
  if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length > 200) return 'Password is too long.';
  return null;
}

// Failed logins per email + address, kept in memory
const failures = new Map<string, { count: number; until: number }>();

function isBlocked(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.until < Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

function recordFailure(key: string): void {
  if (failures.size > 10000) {
    for (const [k, v] of failures) if (v.until < Date.now()) failures.delete(k);
  }
  const count = (failures.get(key)?.count ?? 0) + 1;
  failures.set(key, { count, until: Date.now() + FAILURE_WINDOW_MS });
}

async function startSession(res: Response, userId: string): Promise<void> {
  const token = randomBytes(32).toString('hex');
  await query('DELETE FROM petalyx_gym.sessions WHERE expires_at < now()');
  await query('INSERT INTO petalyx_gym.sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [
    sha256(token),
    userId,
    new Date(Date.now() + SESSION_MS),
  ]);
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: SESSION_MS });
}

function sessionToken(req: Request): string | null {
  const token = req.cookies?.[COOKIE];
  return typeof token === 'string' ? token : null;
}

export async function requireAccount(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = sessionToken(req);
  const user = token
    ? (
        await query<UserRow>(
          `SELECT u.* FROM petalyx_gym.sessions s JOIN petalyx_gym.users u ON u.id = s.user_id
           WHERE s.token_hash = $1 AND s.expires_at > now()`,
          [sha256(token)]
        )
      ).rows[0]
    : undefined;
  if (!user) {
    fail(res, 401, 'Please log in.');
    return;
  }
  res.locals.account = user;
  next();
}

export async function signup(req: Request, res: Response): Promise<void> {
  const email = text(req.body?.email, 254).toLowerCase();
  const name = text(req.body?.name, 80);
  const gymName = text(req.body?.gymName, 80);
  const password = req.body?.password;

  if (!name || !gymName) return fail(res, 400, 'Your name and gym name are required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(res, 400, 'Enter a valid email address.');
  const problem = passwordProblem(password);
  if (problem) return fail(res, 400, problem);

  const user: UserRow = {
    id: randomUUID(),
    email,
    name,
    gym_name: gymName,
    password_hash: await hashPassword(password),
  };
  const added = await query(
    `INSERT INTO petalyx_gym.users (id, email, name, gym_name, password_hash)
     VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING`,
    [user.id, email, name, gymName, user.password_hash]
  );
  if (added.rowCount === 0) return fail(res, 409, 'An account with this email already exists. Log in instead.');

  await startSession(res, user.id);
  res.status(201).json({ success: true, user: publicUser(user) });
}

export async function login(req: Request, res: Response): Promise<void> {
  const email = text(req.body?.email, 254).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 200) : '';
  const key = `${email}|${req.ip}`;
  if (isBlocked(key)) return fail(res, 429, 'Too many failed attempts. Try again in 15 minutes.');

  const user: UserRow | undefined = (await query<UserRow>('SELECT * FROM petalyx_gym.users WHERE email = $1', [email])).rows[0];
  if (!(await verifyPassword(password, user?.password_hash)) || !user) {
    recordFailure(key);
    return fail(res, 401, 'Email or password is incorrect.');
  }

  failures.delete(key);
  await startSession(res, user.id);
  res.json({ success: true, user: publicUser(user) });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const token = sessionToken(req);
  if (token) await query('DELETE FROM petalyx_gym.sessions WHERE token_hash = $1', [sha256(token)]);
  res.clearCookie(COOKIE, cookieOptions);
  res.json({ success: true });
}

export function me(_req: Request, res: Response): void {
  res.json({ success: true, user: publicUser(res.locals.account) });
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const name = text(req.body?.name, 80);
  const gymName = text(req.body?.gymName, 80);
  if (!name || !gymName) return fail(res, 400, 'Your name and gym name are required.');
  const user: UserRow = res.locals.account;
  await query('UPDATE petalyx_gym.users SET name = $1, gym_name = $2 WHERE id = $3', [name, gymName, user.id]);
  res.json({ success: true, user: publicUser({ ...user, name, gym_name: gymName }) });
}

export async function changePassword(req: Request, res: Response): Promise<void> {
  const user: UserRow = res.locals.account;
  const { currentPassword, newPassword } = req.body ?? {};
  const key = `${user.email}|${req.ip}`;
  if (isBlocked(key)) return fail(res, 429, 'Too many failed attempts. Try again in 15 minutes.');
  if (typeof currentPassword !== 'string' || !(await verifyPassword(currentPassword.slice(0, 200), user.password_hash))) {
    recordFailure(key);
    return fail(res, 400, 'Current password is incorrect.');
  }
  const problem = passwordProblem(newPassword);
  if (problem) return fail(res, 400, problem);

  await query('UPDATE petalyx_gym.users SET password_hash = $1 WHERE id = $2', [await hashPassword(newPassword), user.id]);
  // Log out every device, then keep this one signed in
  await query('DELETE FROM petalyx_gym.sessions WHERE user_id = $1', [user.id]);
  await startSession(res, user.id);
  res.json({ success: true });
}

export async function getWorkspace(_req: Request, res: Response): Promise<void> {
  const user: UserRow = res.locals.account;
  const row = (
    await query<{ data: object; version: number }>('SELECT data, version FROM petalyx_gym.workspaces WHERE user_id = $1', [user.id])
  ).rows[0];
  res.json({ success: true, data: row?.data ?? null, version: row?.version ?? 0 });
}

export async function saveWorkspace(req: Request, res: Response): Promise<void> {
  const user: UserRow = res.locals.account;
  const { userId, data, version } = req.body ?? {};

  // Another tab may have switched accounts: never store one account's data under another
  if (userId !== user.id) {
    res.status(409).json({ success: false, code: 'ACCOUNT_CHANGED', message: 'You are logged in to a different account.' });
    return;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Number.isInteger(version) || version < 0) {
    return fail(res, 400, 'Invalid data.');
  }

  const json = JSON.stringify(data);
  const result =
    version === 0
      ? await query('INSERT INTO petalyx_gym.workspaces (user_id, data, version) VALUES ($1, $2, 1) ON CONFLICT (user_id) DO NOTHING', [
          user.id,
          json,
        ])
      : await query(
          'UPDATE petalyx_gym.workspaces SET data = $1, version = version + 1, updated_at = now() WHERE user_id = $2 AND version = $3',
          [json, user.id, version]
        );

  if (result.rowCount === 0) {
    res.status(409).json({ success: false, code: 'STALE', message: 'This data was changed in another window.' });
    return;
  }
  res.json({ success: true, version: version + 1 });
}
