/**
 * KVキャッシュユーティリティ
 */

export interface CachedResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  timestamp: number;
}

// キャッシュキー生成
export function getCacheKey(pathname: string): string {
  return `cache:${pathname}`;
}

// レスポンスをキャッシュに保存
export async function setCacheResponse(
  kv: KVNamespace,
  key: string,
  response: Response,
  ttl: number = 3600
): Promise<void> {
  try {
    const headersObj: Record<string, string> = {};
    response.headers.forEach((value: string, name: string) => {
      headersObj[name] = value;
    });

    const cacheData: CachedResponse = {
      status: response.status,
      statusText: response.statusText,
      headers: headersObj,
      body: await response.text(),
      timestamp: Date.now(),
    };

    await kv.put(key, JSON.stringify(cacheData), {
      expirationTtl: ttl,
    });
  } catch (error) {
    console.error("Failed to cache response:", error);
  }
}

// キャッシュからレスポンスを取得
export async function getCacheResponse(
  kv: KVNamespace,
  key: string
): Promise<Response | null> {
  try {
    const cached = await kv.get(key);
    if (!cached) return null;

    const cacheData: CachedResponse = JSON.parse(cached);
    return new Response(cacheData.body, {
      status: cacheData.status,
      statusText: cacheData.statusText,
      headers: {
        ...cacheData.headers,
        "X-Cache-Hit": "true",
        "X-Cache-Timestamp": new Date(cacheData.timestamp).toISOString(),
      },
    });
  } catch (error) {
    console.error("Failed to retrieve cache:", error);
    return null;
  }
}
