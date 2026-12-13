import { query } from './dbPool';

// Everything lives in its own schema, so the database can be shared with other projects' tables
const SCHEMA = `
  CREATE SCHEMA IF NOT EXISTS petalyx_gym;

  CREATE TABLE IF NOT EXISTS petalyx_gym.users (
    id            UUID PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    gym_name      TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS petalyx_gym.sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    UUID NOT NULL REFERENCES petalyx_gym.users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON petalyx_gym.sessions (user_id);

  CREATE TABLE IF NOT EXISTS petalyx_gym.workspaces (
    user_id    UUID PRIMARY KEY REFERENCES petalyx_gym.users(id) ON DELETE CASCADE,
    data       JSONB NOT NULL,
    version    INTEGER NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`;

let ready: Promise<void> | null = null;

/** Creates the account tables once. A failed attempt is retried on the next call. */
export function ensureAccountTables(): Promise<void> {
  if (!ready) {
    ready = query(SCHEMA).then(
      () => undefined,
      (error) => {
        ready = null;
        throw error;
      }
    );
  }
  return ready;
}
