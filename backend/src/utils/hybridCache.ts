import * as redis from './redis';
import * as memoryCache from './cache';

/**
 * Hybrid cache layer
 * Uses Redis when available, falls back to in-memory cache
 * This provides distributed caching when Redis is available
 * and in-memory caching as a fallback
 */

export async function get<T>(key: string): Promise<T | undefined> {
  // Try Redis first
  if (redis.isAvailable()) {
    const value = await redis.get<T>(key);
    if (value !== null) {
      return value;
    }
  }

  // Fallback to in-memory cache
  return memoryCache.get<T>(key);
}

export async function set<T>(key: string, value: T, ttl?: number): Promise<boolean> {
  let success = false;

  // Try Redis first
  if (redis.isAvailable()) {
    success = await redis.set(key, value, ttl);
  }

  // Always set in memory cache as fallback
  const memorySuccess = memoryCache.set(key, value, ttl);

  return success || memorySuccess;
}

export async function del(key: string): Promise<boolean> {
  let success = false;

  // Try Redis first
  if (redis.isAvailable()) {
    success = await redis.del(key);
  }

  // Always delete from memory cache
  memoryCache.del(key);

  return success;
}

export async function delMultiple(keys: string[]): Promise<boolean> {
  let success = false;

  // Try Redis first
  if (redis.isAvailable()) {
    success = await redis.delMultiple(keys);
  }

  // Always delete from memory cache
  memoryCache.delMultiple(keys);

  return success;
}

export async function exists(key: string): Promise<boolean> {
  // Try Redis first
  if (redis.isAvailable()) {
    return await redis.exists(key);
  }

  // Fallback to in-memory cache
  return memoryCache.has(key);
}

export async function keys(pattern: string): Promise<string[]> {
  // Try Redis first
  if (redis.isAvailable()) {
    return await redis.keys(pattern);
  }

  // Fallback to in-memory cache
  return memoryCache.keys();
}

export async function getOrSet<T>(
  key: string,
  factory: () => Promise<T>,
  ttl?: number
): Promise<T> {
  // Try Redis first
  if (redis.isAvailable()) {
    const cached = await redis.get<T>(key);
    if (cached !== null) {
      return cached;
    }
  }

  // Fallback to in-memory cache
  const memoryCached = memoryCache.get<T>(key);
  if (memoryCached !== undefined) {
    return memoryCached;
  }

  // Not in either cache, fetch and set
  const value = await factory();
  await set(key, value, ttl);
  return value;
}

export async function incr(key: string): Promise<number> {
  // Try Redis first
  if (redis.isAvailable()) {
    return await redis.incr(key);
  }

  // In-memory doesn't support atomic increment directly
  // This is a simplified fallback
  const current = memoryCache.get<number>(key) || 0;
  const newValue = current + 1;
  memoryCache.set(key, newValue);
  return newValue;
}

export async function decr(key: string): Promise<number> {
  // Try Redis first
  if (redis.isAvailable()) {
    return await redis.decr(key);
  }

  // In-memory fallback
  const current = memoryCache.get<number>(key) || 0;
  const newValue = current - 1;
  memoryCache.set(key, newValue);
  return newValue;
}

export async function expire(key: string, seconds: number): Promise<boolean> {
  // Try Redis first
  if (redis.isAvailable()) {
    return await redis.expire(key, seconds);
  }

  // In-memory cache doesn't support dynamic TTL after set
  // This is a limitation of the fallback
  return false;
}

export async function ttl(key: string): Promise<number> {
  // Try Redis first
  if (redis.isAvailable()) {
    return await redis.ttl(key);
  }

  // In-memory cache doesn't expose TTL
  return -1;
}

export async function flushAll(): Promise<boolean> {
  let success = false;

  // Try Redis first
  if (redis.isAvailable()) {
    success = await redis.flushAll();
  }

  // Always flush memory cache
  memoryCache.flush();

  return success;
}

export async function getStats(): Promise<{
  redisAvailable: boolean;
  redisKeyCount?: number;
  redisMemoryUsage?: string;
  memoryKeyCount: number;
  memoryStats: any;
}> {
  const stats: any = {
    redisAvailable: redis.isAvailable(),
    memoryKeyCount: memoryCache.size(),
    memoryStats: memoryCache.getStats(),
  };

  if (redis.isAvailable()) {
    const redisStats = await redis.getStats();
    stats.redisKeyCount = redisStats.keyCount;
    stats.redisMemoryUsage = redisStats.memoryUsage;
  }

  return stats;
}

export function isRedisAvailable(): boolean {
  return redis.isAvailable();
}

export async function close(): Promise<void> {
  await redis.closeRedis();
  memoryCache.flush();
}

export default {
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
  isRedisAvailable,
  close,
};
