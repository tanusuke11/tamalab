/**
 * Tamalab Proxy Worker with Hono
 * Google Sheets APIに直接アクセスし、CORS対応とキャッシュ機能を提供
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import googleServiceAccount from "../../../secrets/googleServiceAccount";
import { getAccessToken } from "./lib/googleAuth";
import { fetchSheetsData } from "./lib/googleSheets";
import { getCacheKey, getCacheResponse, setCacheResponse } from "./lib/cache";

// 環境変数の型定義
type Bindings = {
  CACHE: KVNamespace;
};

// Honoアプリの初期化
const app = new Hono<{ Bindings: Bindings }>();

// CORS設定
app.use(
  "/*",
  cors({
    origin: "*",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  })
);

// ヘルスチェックエンドポイント
app.get("/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    worker: "tamalab-proxy",
  });
});

// サプリメントデータ取得エンドポイント
app.get("/api/supplements", async (c) => {
  const cacheKey = getCacheKey("/api/supplements");

  // キャッシュから確認（コメントアウト時はキャッシュ無効）
  // const cachedResponse = await getCacheResponse(c.env.CACHE, cacheKey);
  // if (cachedResponse) {
  //   return cachedResponse;
  // }

  try {
    // Service Accountの情報を使用
    const privateKey = googleServiceAccount.private_key;
    const clientEmail = googleServiceAccount.client_email;

    // アクセストークンを取得
    const accessToken = await getAccessToken(privateKey, clientEmail);

    // Google Sheets APIからデータを取得
    const tsvData = await fetchSheetsData(accessToken);

    // レスポンスを返す
    const response = new Response(tsvData, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Cache-Hit": "false",
        "X-Data-Source": "Google-Sheets-API",
      },
    });

    // レスポンスをキャッシュに保存（1時間）
    // c.executionCtx.waitUntil(
    //   setCacheResponse(c.env.CACHE, cacheKey, response.clone(), 3600)
    // );

    return response;
  } catch (error) {
    console.error("Google Sheets API error:", error);
    return c.json(
      {
        error: "Failed to fetch supplements data",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      502
    );
  }
});

// キャッシュクリアエンドポイント（開発用）
app.post("/api/cache/clear", async (c) => {
  try {
    const cacheKey = getCacheKey("/api/supplements");
    await c.env.CACHE.delete(cacheKey);

    return c.json({
      message: "Cache cleared successfully",
    });
  } catch (error) {
    return c.json(
      {
        error: "Failed to clear cache",
      },
      500
    );
  }
});

// 404ハンドラー
app.notFound((c) => {
  return c.json(
    {
      error: "Not Found",
      path: c.req.path,
      method: c.req.method,
    },
    404
  );
});

// エラーハンドラー
app.onError((err, c) => {
  console.error("Unhandled error:", err);
  return c.json(
    {
      error: "Internal Server Error",
      message: err.message,
    },
    500
  );
});

export default app;
