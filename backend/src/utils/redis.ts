import { createClient, RedisClientType } from 'redis';

/**
 * Redis client for distributed caching
 * Falls back to in-memory cache if Redis is not available
 */

let redisClient: RedisClientType | null = null;
let isRedisAvailable = false;

/**
 * Initialize Redis connection (only when REDIS_URL is configured)
 */
export async function initRedis(): Promise<void> {
  const redisUrl = process.env.REDIS_URL?.trim();
  if (!redisUrl) {
    isRedisAvailable = false;
    return;
  }

  try {
    redisClient = createClient({
      url: redisUrl,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries >= 3) {
            return new Error('Redis reconnection failed');
          }
          return Math.min((retries + 1) * 200, 1000);
        },
      },
    });

    redisClient.on('error', (err) => {
      console.warn('Redis unavailable, using in-memory cache fallback:', err.message || err);
      isRedisAvailable = false;
    });

    redisClient.on('connect', () => {
      console.log('Redis Client Connected');
      isRedisAvailable = true;
    });

    redisClient.on('disconnect', () => {
      console.log('Redis Client Disconnected');
      isRedisAvailable = false;
    });

    await redisClient.connect();
    isRedisAvailable = true;
  } catch (error: any) {
    console.warn('Redis initialization failed, using in-memory cache fallback:', error?.message || error);
    isRedisAvailable = false;
    redisClient = null;
  }
}

/**
 * Get value from Redis
 */
export async function get<T>(key: string): Promise<T | null> {
  if (!isRedisAvailable || !redisClient) {
    return null;
  }

  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Redis get error:', error);
    return null;
  }
}

/**
 * Set value in Redis with optional TTL
 */
export async function set(key: string, value: any, ttl?: number): Promise<boolean> {
  if (!isRedisAvailable || !redisClient) {
    return false;
  }

  try {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await redisClient.setEx(key, ttl, serialized);
    } else {
      await redisClient.set(key, serialized);
    }
    return true;
  } catch (error) {
    console.error('Redis set error:', error);
    return false;
  }
}

/**
 * Delete key from Redis
 */
export async function del(key: string): Promise<boolean> {
  if (!isRedisAvailable || !redisClient) {
    return false;
  }

  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error('Redis del error:', error);
    return false;
  }
}

/**
 * Delete multiple keys from Redis
 */
export async function delMultiple(keys: string[]): Promise<boolean> {
  if (!isRedisAvailable || !redisClient || keys.length === 0) {
    return false;
  }

  try {
    await redisClient.del(keys);
    return true;
  } catch (error) {
    console.error('Redis delMultiple error:', error);
    return false;
  }
}

/**
 * Check if key exists in Redis
 */
export async function exists(key: string): Promise<boolean> {
  if (!isRedisAvailable || !redisClient) {
    return false;
  }

  try {
    const result = await redisClient.exists(key);
    return result === 1;
  } catch (error) {
    console.error('Redis exists error:', error);
    return false;
  }
}

/**
 * Get all keys matching pattern
 */
export async function keys(pattern: string): Promise<string[]> {
  if (!isRedisAvailable || !redisClient) {
    return [];
  }

  try {
    return await redisClient.keys(pattern);
  } catch (error) {
    console.error('Redis keys error:', error);
    return [];
  }
}

/**
 * Set value with TTL and return cached value if exists
 */
export async function getOrSet<T>(
  key: string,
  factory: () => Promise<T>,
  ttl?: number
): Promise<T> {
  const cached = await get<T>(key);
  if (cached !== null) {
    return cached;
  }

  const value = await factory();
  await set(key, value, ttl);
  return value;
}

/**
 * Increment counter
 */
export async function incr(key: string): Promise<number> {
  if (!isRedisAvailable || !redisClient) {
    return 0;
  }

  try {
    return await redisClient.incr(key);
  } catch (error) {
    console.error('Redis incr error:', error);
    return 0;
  }
}

/**
 * Decrement counter
 */
export async function decr(key: string): Promise<number> {
  if (!isRedisAvailable || !redisClient) {
    return 0;
  }

  try {
    return await redisClient.decr(key);
  } catch (error) {
    console.error('Redis decr error:', error);
    return 0;
  }
}

/**
 * Set expiration on key
 */
export async function expire(key: string, seconds: number): Promise<boolean> {
  if (!isRedisAvailable || !redisClient) {
    return false;
  }

  try {
    await redisClient.expire(key, seconds);
    return true;
  } catch (error) {
    console.error('Redis expire error:', error);
    return false;
  }
}

/**
 * Get TTL of key
 */
export async function ttl(key: string): Promise<number> {
  if (!isRedisAvailable || !redisClient) {
    return -1;
  }

  try {
    return await redisClient.ttl(key);
  } catch (error) {
    console.error('Redis ttl error:', error);
    return -1;
  }
}

/**
 * Flush all keys (use with caution)
 */
export async function flushAll(): Promise<boolean> {
  if (!isRedisAvailable || !redisClient) {
    return false;
  }

  try {
    await redisClient.flushAll();
    return true;
  } catch (error) {
    console.error('Redis flushAll error:', error);
    return false;
  }
}

/**
 * Get cache statistics
 */
export async function getStats(): Promise<{
  isAvailable: boolean;
  keyCount: number;
  memoryUsage?: string;
}> {
  if (!isRedisAvailable || !redisClient) {
    return {
      isAvailable: false,
      keyCount: 0,
    };
  }

  try {
    const keyCount = await redisClient.dbSize();
    const info = await redisClient.info('memory');
    const memoryMatch = info.match(/used_memory_human:([^\r\n]+)/);
    const memoryUsage = memoryMatch ? memoryMatch[1] : undefined;

    return {
      isAvailable: true,
      keyCount,
      memoryUsage,
    };
  } catch (error) {
    console.error('Redis getStats error:', error);
    return {
      isAvailable: false,
      keyCount: 0,
    };
  }
}

/**
 * Check if Redis is available
 */
export function isAvailable(): boolean {
  return isRedisAvailable;
}

/**
 * Close Redis connection
 */
export async function closeRedis(): Promise<void> {
  if (redisClient) {
    try {
      await redisClient.quit();
      redisClient = null;
      isRedisAvailable = false;
      console.log('Redis connection closed');
    } catch (error) {
      console.error('Error closing Redis connection:', error);
    }
  }
}

export default {
  initRedis,
  get,
  set,
  del,
  delMultiple,
  exists,
  keys,
  getOrSet,
  incr,
  decr,
  expire,
  ttl,
  flushAll,
  getStats,
  isAvailable,
  closeRedis,
};
