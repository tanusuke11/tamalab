/**
 * フロントエンドキャッシュユーティリティ
 * localStorage を使用してデータをキャッシュし、パフォーマンスを向上させます
 */

interface CacheItem<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

interface CacheOptions {
  /** キャッシュの有効期限（ミリ秒）。デフォルト: 1日 */
  ttl?: number;
  /** キャッシュキーのプレフィックス */
  prefix?: string;
}

const DEFAULT_TTL = 24 * 60 * 60 * 1000; // 1日
const DEFAULT_PREFIX = "tamalab_cache_";

/**
 * キャッシュキーを生成
 */
function getCacheKey(key: string, prefix = DEFAULT_PREFIX): string {
  return `${prefix}${key}`;
}

/**
 * データをキャッシュに保存
 */
export function setCache<T>(
  key: string,
  data: T,
  options: CacheOptions = {}
): void {
  const { ttl = DEFAULT_TTL, prefix = DEFAULT_PREFIX } = options;
  const now = Date.now();
  const cacheKey = getCacheKey(key, prefix);

  const cacheItem: CacheItem<T> = {
    data,
    timestamp: now,
    expiresAt: now + ttl,
  };

  try {
    localStorage.setItem(cacheKey, JSON.stringify(cacheItem));
  } catch (error) {
    console.warn("Failed to save to cache:", error);
  }
}

/**
 * キャッシュからデータを取得
 */
export function getCache<T>(key: string, options: CacheOptions = {}): T | null {
  const { prefix = DEFAULT_PREFIX } = options;
  const cacheKey = getCacheKey(key, prefix);

  try {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) {
      return null;
    }

    const cacheItem: CacheItem<T> = JSON.parse(cached);
    const now = Date.now();

    // 有効期限チェック
    if (now > cacheItem.expiresAt) {
      localStorage.removeItem(cacheKey);
      return null;
    }

    return cacheItem.data;
  } catch (error) {
    console.warn("Failed to read from cache:", error);
    return null;
  }
}

/**
 * キャッシュからデータを削除
 */
export function removeCache(key: string, options: CacheOptions = {}): void {
  const { prefix = DEFAULT_PREFIX } = options;
  const cacheKey = getCacheKey(key, prefix);

  try {
    localStorage.removeItem(cacheKey);
  } catch (error) {
    console.warn("Failed to remove from cache:", error);
  }
}

/**
 * 特定のプレフィックスを持つ全てのキャッシュを削除
 */
export function clearCache(prefix = DEFAULT_PREFIX): void {
  try {
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (error) {
    console.warn("Failed to clear cache:", error);
  }
}

/**
 * キャッシュの情報を取得
 */
export function getCacheInfo(
  key: string,
  options: CacheOptions = {}
): {
  exists: boolean;
  timestamp?: number;
  expiresAt?: number;
  isExpired?: boolean;
} {
  const { prefix = DEFAULT_PREFIX } = options;
  const cacheKey = getCacheKey(key, prefix);

  try {
    const cached = localStorage.getItem(cacheKey);
    if (!cached) {
      return { exists: false };
    }

    const cacheItem: CacheItem<any> = JSON.parse(cached);
    const now = Date.now();

    return {
      exists: true,
      timestamp: cacheItem.timestamp,
      expiresAt: cacheItem.expiresAt,
      isExpired: now > cacheItem.expiresAt,
    };
  } catch (error) {
    console.warn("Failed to get cache info:", error);
    return { exists: false };
  }
}

/**
 * 期限切れのキャッシュを全て削除
 */
export function cleanExpiredCache(prefix = DEFAULT_PREFIX): void {
  try {
    const now = Date.now();
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        try {
          const cached = localStorage.getItem(key);
          if (cached) {
            const cacheItem: CacheItem<any> = JSON.parse(cached);
            if (now > cacheItem.expiresAt) {
              keysToRemove.push(key);
            }
          }
        } catch {
          // 破損したキャッシュアイテムも削除
          keysToRemove.push(key);
        }
      }
    }

    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch (error) {
    console.warn("Failed to clean expired cache:", error);
  }
}
