/**
 * Database Connection Pool
 * Supports PostgreSQL and MySQL with connection pooling
 * 
 * PostgreSQL: npm install pg
 * MySQL: npm install mysql2
 */

import { Pool, PoolConfig } from 'pg';

// PostgreSQL Pool Configuration
// DATABASE_URL (e.g. the Neon connection string) wins over the separate DB_* settings
const poolConfig: PoolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000, // Neon can take a moment to wake up when idle
    }
  : {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'petalyx',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: parseInt(process.env.DB_POOL_MAX || '20'), // Maximum pool size
  min: parseInt(process.env.DB_POOL_MIN || '2'), // Minimum pool size
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000'), // 30 seconds
  connectionTimeoutMillis: parseInt(process.env.DB_CONN_TIMEOUT || '2000'), // 2 seconds
};

let pool: Pool | null = null;

/**
 * Initialize database connection pool
 */
export function initPool(): Pool {
  if (!pool) {
    pool = new Pool(poolConfig);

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
  } catch (error) {
    console.error('Database query error:', error);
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
export async function healthCheck(): Promise<boolean> {
  try {
    await query('SELECT 1');
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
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
  query,
  transaction,
  getPoolStats,
  closePool,
  healthCheck,
};
