/**
 * Database Connection Pool
 * Supports PostgreSQL and MySQL with connection pooling
 * 
 * PostgreSQL: npm install pg
 * MySQL: npm install mysql2
 */

import { Pool, PoolConfig } from 'pg';

function isLocalHost(hostOrUrl: string): boolean {
  return (
    hostOrUrl.includes('localhost') ||
    hostOrUrl.includes('127.0.0.1') ||
    hostOrUrl.includes('::1')
  );
}

/**
 * Build PostgreSQL pool configuration dynamically from environment variables.
 * Supports Supabase connection strings (DATABASE_URL / POSTGRES_URL / SUPABASE_DB_URL / DIRECT_URL)
 * as well as Vercel Supabase / libpq (POSTGRES_* / PG*) and DB_* variables.
 */
function getPoolConfig(): PoolConfig {
  const connectionString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.SUPABASE_DB_URL ||
    process.env.DIRECT_URL ||
    process.env.POSTGRES_URL_NON_POOLING;

  const isServerless = Boolean(process.env.VERCEL);

  if (connectionString) {
    const useSsl = !isLocalHost(connectionString) && !connectionString.includes('sslmode=disable');
    let normalizedUrl = connectionString;

    // For Supabase pooler / remote hosts with sslmode=require (without explicit verify-full),
    // add uselibpqcompat=true so pg v8 skips the deprecation warning and allows Supabase pooler certs.
    if (
      useSsl &&
      /[?&]sslmode=(prefer|require)\b/.test(normalizedUrl) &&
      !normalizedUrl.includes('uselibpqcompat=')
    ) {
      normalizedUrl += normalizedUrl.includes('?') ? '&uselibpqcompat=true' : '?uselibpqcompat=true';
    }

    return {
      connectionString: normalizedUrl,
      ...(useSsl && !normalizedUrl.includes('sslmode=') ? { ssl: { rejectUnauthorized: false } } : {}),
      max: parseInt(process.env.DB_POOL_MAX || (isServerless ? '5' : '10'), 10),
      idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
      connectionTimeoutMillis: parseInt(process.env.DB_CONN_TIMEOUT || '15000', 10),
    };
  }

  const host = process.env.POSTGRES_HOST || process.env.PGHOST || process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.POSTGRES_PORT || process.env.PGPORT || process.env.DB_PORT || '5432', 10);
  const database = process.env.POSTGRES_DATABASE || process.env.PGDATABASE || process.env.DB_NAME || 'postgres';
  const user = process.env.POSTGRES_USER || process.env.PGUSER || process.env.DB_USER || 'postgres';
  const password = process.env.POSTGRES_PASSWORD || process.env.PGPASSWORD || process.env.DB_PASSWORD || 'password';
  const sslMode = process.env.PGSSLMODE;
  const useSsl = !isLocalHost(host) && sslMode !== 'disable';

  return {
    host,
    port,
    database,
    user,
    password,
    ...(useSsl
      ? { ssl: sslMode === 'verify-full' ? true : { rejectUnauthorized: false } }
      : {}),
    max: parseInt(process.env.DB_POOL_MAX || (isServerless ? '5' : '10'), 10),
    idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
    connectionTimeoutMillis: parseInt(process.env.DB_CONN_TIMEOUT || (useSsl ? '15000' : '5000'), 10),
  };
}

export function hasDatabaseConfig(): boolean {
  return Boolean(
    process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.SUPABASE_DB_URL ||
      process.env.DIRECT_URL ||
      process.env.POSTGRES_URL_NON_POOLING ||
      process.env.POSTGRES_HOST ||
      process.env.PGHOST ||
      process.env.DB_HOST
  );
}

let pool: Pool | null = null;

/**
 * Initialize database connection pool
 */
export function initPool(): Pool {
  if (!pool) {
    pool = new Pool(getPoolConfig());

    pool.on('error', (err: Error) => {
      // Expected when the server drops an idle connection; the pool opens a new one when needed
      console.warn('Idle database connection closed:', err.message);
    });

    pool.on('connect', () => {
      console.log('New database client connected');
    });

    pool.on('remove', () => {
      console.log('Database client removed');
    });

    console.log('Database connection pool initialized');
  }

  return pool;
}

/**
 * Get the connection pool
 */
export function getPool(): Pool {
  if (!pool) {
    return initPool();
  }
  return pool;
}

/**
 * Execute a query with automatic connection management
 */
export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<{ rows: T[]; rowCount: number }> {
  const start = Date.now();
  const pool = getPool();

  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;

    // Log slow queries (> 100ms)
    if (duration > 100) {
      console.warn('Slow query detected', { text, duration, rows: result.rowCount });
    } else {
      console.log('Executed query', { text, duration, rows: result.rowCount });
    }

    return {
      rows: result.rows,
      rowCount: result.rowCount || 0,
    };
  } catch (error: any) {
    console.error('Database query error:', error?.message || error?.code || error);
    throw error;
  }
}

/**
 * Execute a transaction
 */
export async function transaction<T>(
  callback: (client: any) => Promise<T>
): Promise<T> {
  const pool = getPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Get pool statistics
 */
export async function getPoolStats(): Promise<{
  totalCount: number;
  idleCount: number;
  waitingCount: number;
}> {
  const pool = getPool();
  return {
    totalCount: pool.totalCount,
    idleCount: pool.idleCount,
    waitingCount: pool.waitingCount,
  };
}

/**
 * Close all connections in the pool
 */
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('Database connection pool closed');
  }
}

/**
 * Health check for database
 */
/**
 * Safe connection details for the health endpoint: which setting is used, the kind of host,
 * and the error code. Never includes the address, user name or password.
 */
export function describeDatabaseConfig() {
  const names = ['DATABASE_URL', 'POSTGRES_URL', 'SUPABASE_DB_URL', 'DIRECT_URL', 'POSTGRES_URL_NON_POOLING'];
  const source = names.find((name) => process.env[name]);
  if (!source) return { source: process.env.POSTGRES_HOST || process.env.PGHOST || process.env.DB_HOST ? 'host variables' : 'none' };
  try {
    const url = new URL(process.env[source] as string);
    return {
      source,
      host: url.hostname.includes('pooler.') ? 'pooler' : url.hostname.startsWith('db.') ? 'direct (IPv6 only on Supabase)' : 'other',
      port: url.port || '5432',
      passwordPlaceholder: /YOUR-PASSWORD/i.test(decodeURIComponent(url.password)),
    };
  } catch {
    return { source, host: 'not a valid URL' };
  }
}

export let lastDatabaseError: string | undefined;

export async function healthCheck(): Promise<boolean> {
  try {
    await query('SELECT 1');
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    const err = error as { code?: string };
    lastDatabaseError = err.code || 'unknown';
    return false;
  }
}

/**
 * Example usage for MySQL (if using mysql2 instead of pg)
 * 
 * import mysql from 'mysql2/promise';
 * 
 * const mysqlPool = mysql.createPool({
 *   host: process.env.DB_HOST,
 *   port: parseInt(process.env.DB_PORT || '3306'),
 *   database: process.env.DB_NAME,
 *   user: process.env.DB_USER,
 *   password: process.env.DB_PASSWORD,
 *   waitForConnections: true,
 *   connectionLimit: 20,
 *   queueLimit: 0,
 * });
 * 
 * export async function mysqlQuery<T = any>(
 *   sql: string,
 *   params?: any[]
 * ): Promise<T[]> {
 *   const [rows] = await mysqlPool.execute(sql, params);
 *   return rows as T[];
 * }
 */

export default {
  initPool,
  getPool,
  hasDatabaseConfig,
  query,
  transaction,
  getPoolStats,
  closePool,
  healthCheck,
};
