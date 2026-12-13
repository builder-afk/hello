import NodeCache from 'node-cache';

/**
 * In-memory cache instance
 * Default TTL: 10 minutes
 * Check period: 2 minutes (checks for expired keys)
 */
const cache = new NodeCache({
  stdTTL: 600, // 10 minutes default TTL
  checkperiod: process.env.VERCEL ? 0 : 120, // Avoid background timer in serverless
  useClones: false, // Disable cloning for better performance (be careful with mutations)
});

/**
 * Get value from cache
 */
export function get<T>(key: string): T | undefined {
  return cache.get<T>(key);
}

/**
 * Set value in cache with optional TTL
 */
export function set<T>(key: string, value: T, ttl?: number): boolean {
  if (ttl !== undefined) {
    return cache.set(key, value, ttl);
  }
  return cache.set(key, value);
}

/**
 * Delete key from cache
 */
export function del(key: string): number {
  return cache.del(key);
}

/**
 * Delete multiple keys from cache
 */
export function delMultiple(keys: string[]): number {
  return cache.del(keys);
}

/**
 * Check if key exists in cache
 */
export function has(key: string): boolean {
  return cache.has(key);
}

/**
 * Get all keys in cache
 */
export function keys(): string[] {
  return cache.keys();
}

/**
 * Get cache statistics
 */
export function getStats(): NodeCache.Stats {
  return cache.getStats();
}

/**
 * Flush all keys from cache
 */
export function flush(): void {
  cache.flushAll();
}

/**
 * Get cache size
 */
export function size(): number {
  return cache.keys().length;
}

/**
 * Set value with custom TTL and return cached value if exists
 */
export async function getOrSet<T>(
  key: string,
  factory: () => Promise<T>,
  ttl?: number
): Promise<T> {
  const cached = get<T>(key);
  if (cached !== undefined) {
    return cached;
  }

  const value = await factory();
  set(key, value, ttl);
  return value;
}

export default cache;
