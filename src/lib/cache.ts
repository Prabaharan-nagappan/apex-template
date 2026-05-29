import 'server-only';
import { Redis } from '@upstash/redis';
import { env } from './env';

/**
 * Application-layer cache. Backed by Upstash Redis in production; falls back to
 * a process-local Map in dev / when credentials are absent so the template runs
 * with zero external services.
 */
interface CacheBackend {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
}

class MemoryCache implements CacheBackend {
  private store = new Map<string, { value: unknown; expires: number }>();
  async get<T>(key: string): Promise<T | null> {
    const hit = this.store.get(key);
    if (!hit) return null;
    if (Date.now() > hit.expires) {
      this.store.delete(key);
      return null;
    }
    return hit.value as T;
  }
  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    this.store.set(key, { value, expires: Date.now() + ttlSeconds * 1000 });
  }
  async del(key: string): Promise<void> {
    this.store.delete(key);
  }
}

class RedisCache implements CacheBackend {
  constructor(private client: Redis) {}
  async get<T>(key: string): Promise<T | null> {
    return (await this.client.get<T>(key)) ?? null;
  }
  async set<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
    await this.client.set(key, value, { ex: ttlSeconds });
  }
  async del(key: string): Promise<void> {
    await this.client.del(key);
  }
}

function createBackend(): CacheBackend {
  if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
    return new RedisCache(
      new Redis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      }),
    );
  }
  if (env.NODE_ENV === 'production') {
    console.warn('[cache] No Redis configured in production — using in-memory cache.');
  }
  return new MemoryCache();
}

export const cache = createBackend();

/**
 * Cache-aside helper: return the cached value or compute, store, and return it.
 * @example const posts = await cached('posts:all', 60, () => db.post.findMany());
 */
export async function cached<T>(
  key: string,
  ttlSeconds: number,
  fn: () => Promise<T>,
): Promise<T> {
  const hit = await cache.get<T>(key);
  if (hit !== null) return hit;
  const value = await fn();
  await cache.set(key, value, ttlSeconds);
  return value;
}
