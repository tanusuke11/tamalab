import { useState, useEffect } from "preact/hooks";
import type { SupplementData } from "../utils/types";
import { parseTSVData } from "../utils/dataParser";
import {
  getCache,
  setCache,
  getCacheInfo,
  cleanExpiredCache,
} from "../utils/cache";

interface UseSupplementsOptions {
  autoFetch?: boolean;
  /** キャッシュの有効期限（ミリ秒）。デフォルト: 1日 */
  cacheTTL?: number;
  /** キャッシュを無効にする場合はfalse */
  useCache?: boolean;
}

interface UseSupplementsResult {
  data: SupplementData[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  /** キャッシュからデータを読み込んだかどうか */
  fromCache: boolean;
  /** キャッシュをクリアする関数 */
  clearCache: () => void;
}

/**
 * GASエンドポイントからサプリメントデータを取得するカスタムhook
 */
const CACHE_KEY_SUPPLEMENTS = "supplements_data";

export function useSupplements(
  options: UseSupplementsOptions = {}
): UseSupplementsResult {
  const {
    autoFetch = true,
    cacheTTL = 24 * 60 * 60 * 1000, // 1日
    useCache = true,
  } = options;

  const [data, setData] = useState<SupplementData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState<boolean>(false);

  // 期限切れキャッシュをクリーンアップ
  useEffect(() => {
    cleanExpiredCache();
  }, []);

  const fetchSupplements = async (forceRefresh = false): Promise<void> => {
    setLoading(true);
    setError(null);
    setFromCache(false);

    try {
      // キャッシュチェック（強制リフレッシュでない場合）
      if (useCache && !forceRefresh) {
        const cachedData = getCache<SupplementData[]>(CACHE_KEY_SUPPLEMENTS, {
          ttl: cacheTTL,
        });
        if (cachedData) {
          setData(cachedData);
          setFromCache(true);
          setLoading(false);
          return;
        }
      }

      const endpoint = import.meta.env.PUBLIC_GAS_ENDPOINT_SUPPLYMENTS;

      if (!endpoint) {
        throw new Error(
          "PUBLIC_GAS_ENDPOINT_SUPPLYMENTS environment variable is not set"
        );
      }

      const response = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Content-Type": "text/plain",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const tsvData = await response.text();

      if (!tsvData || tsvData.trim() === "") {
        throw new Error("Received empty data from GAS endpoint");
      }

      const parsedData = parseTSVData(tsvData);

      // データをキャッシュに保存
      if (useCache) {
        setCache(CACHE_KEY_SUPPLEMENTS, parsedData, { ttl: cacheTTL });
      }

      setData(parsedData);
      setFromCache(false);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      console.error("Failed to fetch supplements data:", err);

      // エラー時はキャッシュからフォールバック
      if (useCache) {
        const cachedData = getCache<SupplementData[]>(CACHE_KEY_SUPPLEMENTS, {
          ttl: cacheTTL,
        });
        if (cachedData) {
          setData(cachedData);
          setFromCache(true);
          setError(
            "最新データの取得に失敗しましたが、キャッシュデータを表示しています"
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClearCache = () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(`tamalab_cache_${CACHE_KEY_SUPPLEMENTS}`);
        console.log("Cache cleared successfully");
      } catch (error) {
        console.warn("Failed to clear cache:", error);
      }
    }
  };

  useEffect(() => {
    if (autoFetch) {
      fetchSupplements();
    }
  }, [autoFetch]);

  return {
    data,
    loading,
    error,
    refetch: () => fetchSupplements(true), // 強制リフレッシュ
    fromCache,
    clearCache: handleClearCache,
  };
}

/**
 * GASエンドポイントからTSVデータを直接取得する関数
 */
export async function fetchSupplementsTSV(): Promise<string> {
  const endpoint = import.meta.env.PUBLIC_GAS_ENDPOINT_SUPPLYMENTS;

  if (!endpoint) {
    throw new Error(
      "PUBLIC_GAS_ENDPOINT_SUPPLYMENTS environment variable is not set"
    );
  }

  const response = await fetch(endpoint, {
    method: "GET",
    headers: {
      "Content-Type": "text/plain",
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const tsvData = await response.text();

  if (!tsvData || tsvData.trim() === "") {
    throw new Error("Received empty data from GAS endpoint");
  }

  return tsvData;
}
