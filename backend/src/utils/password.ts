import { randomBytes, scrypt, timingSafeEqual, ScryptOptions } from 'crypto';

const OPTIONS: ScryptOptions = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, OPTIONS, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await derive(password, salt)).toString('hex')}`;
}

// Compared against when the email is unknown, so both cases take the same time
const DUMMY_HASH = `${'00'.repeat(16)}:${'00'.repeat(64)}`;

export async function verifyPassword(password: string, stored: string | undefined): Promise<boolean> {
  const [salt, hash] = (stored ?? DUMMY_HASH).split(':');
  const key = await derive(password, Buffer.from(salt, 'hex'));
  return timingSafeEqual(key, Buffer.from(hash, 'hex')) && stored !== undefined;
}
