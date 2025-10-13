/**
 * Tamalab Proxy Worker
 * Google Sheets APIに直接アクセスし、CORS対応とキャッシュ機能を提供
 */

import googleServiceAccount from "../../../secrets/googleServiceAccount";

interface Env {
  CACHE: KVNamespace;
}

// スプレッドシート設定
const SPREADSHEET_CONFIG = {
  spreadsheetId: "1VIUp9kg-vaxHHsq2kMYtJYmyyUOVVm5_JXDg-htUSD8",
  range: "supplyments!A1:AD50",
};

// CORS ヘッダーを設定
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

// Google Sheets APIのスコープ
const GOOGLE_SHEETS_SCOPE =
  "https://www.googleapis.com/auth/spreadsheets.readonly";

// PEM形式秘密鍵を ArrayBuffer に変換
function str2ab(str: string): ArrayBuffer {
  const cleaned = str
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s+/g, "");
  const binary = atob(cleaned);
  const buffer = new ArrayBuffer(binary.length);
  const view = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    view[i] = binary.charCodeAt(i);
  }
  return buffer;
}

// JWTを生成
async function createJWT(
  privateKey: string,
  clientEmail: string
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);

  // ヘッダー
  const jwtHeader = {
    alg: "RS256",
    typ: "JWT",
  };

  // ペイロード
  const jwtClaimSet = {
    iss: clientEmail,
    scope: GOOGLE_SHEETS_SCOPE,
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  };

  // JWT生成
  const encoder = new TextEncoder();
  const header = btoa(JSON.stringify(jwtHeader))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
  const payload = btoa(JSON.stringify(jwtClaimSet))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");

  const unsignedToken = `${header}.${payload}`;

  // 秘密鍵をインポート
  const key = await crypto.subtle.importKey(
    "pkcs8",
    str2ab(privateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  // 署名
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    encoder.encode(unsignedToken)
  );

  // Base64URL エンコードした署名
  const encodedSignature = btoa(
    String.fromCharCode(...new Uint8Array(signature))
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");

  return `${unsignedToken}.${encodedSignature}`;
}

// アクセストークンを取得
async function getAccessToken(
  privateKey: string,
  clientEmail: string
): Promise<string> {
  const jwt = await createJWT(privateKey, clientEmail);

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Token error:", errorBody);
    throw new Error(
      `Failed to get access token: ${response.status} - ${errorBody}`
    );
  }

  const data = (await response.json()) as { access_token: string };
  return data.access_token;
}

// Google Sheets APIからデータを取得
async function fetchSheetsData(accessToken: string): Promise<string> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_CONFIG.spreadsheetId}/values/${SPREADSHEET_CONFIG.range}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error("Sheets API error response:", errorBody);
    throw new Error(`Sheets API error: ${response.status} - ${errorBody}`);
  }

  const data = (await response.json()) as { values?: any[][] };

  if (!data.values) {
    return "";
  }

  // JSON → TSV 変換
  const tsv = data.values
    .map((row) =>
      row
        .map((cell) => {
          // タブや改行をエスケープ
          if (cell === null || cell === undefined) return "";
          const str = String(cell).replace(/\r?\n/g, " "); // 改行除去
          return str.replace(/\t/g, " "); // タブ除去
        })
        .join("\t")
    )
    .join("\n");

  return tsv;
}

// キャッシュキー生成
function getCacheKey(url: string): string {
  return `cache:${new URL(url).pathname}`;
}

// レスポンスをキャッシュに保存
async function setCacheResponse(
  env: Env,
  key: string,
  response: Response,
  ttl: number = 3600
): Promise<void> {
  try {
    const headersObj: Record<string, string> = {};
    response.headers.forEach((value: string, name: string) => {
      headersObj[name] = value;
    });

    const cacheData = {
      status: response.status,
      statusText: response.statusText,
      headers: headersObj,
      body: await response.text(),
      timestamp: Date.now(),
    };

    await env.CACHE.put(key, JSON.stringify(cacheData), {
      expirationTtl: ttl,
    });
  } catch (error) {
    console.error("Failed to cache response:", error);
  }
}

// キャッシュからレスポンスを取得
async function getCacheResponse(
  env: Env,
  key: string
): Promise<Response | null> {
  try {
    const cached = await env.CACHE.get(key);
    if (!cached) return null;

    const cacheData = JSON.parse(cached);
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

// メインハンドラー
export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    const { method, url } = request;
    const requestUrl = new URL(url);

    // OPTIONS リクエスト（プリフライト）の処理
    if (method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // ヘルスチェック
    if (requestUrl.pathname === "/health") {
      return new Response(
        JSON.stringify({
          status: "ok",
          timestamp: new Date().toISOString(),
          worker: "tamalab-proxy",
        }),
        {
          headers: {
            "Content-Type": "application/json",
            ...corsHeaders,
          },
        }
      );
    }

    // サプリメントデータの取得（Google Sheets API使用）
    if (requestUrl.pathname === "/api/supplements" && method === "GET") {
      const cacheKey = getCacheKey(url);

      // キャッシュから確認
      // const cachedResponse = await getCacheResponse(env, cacheKey);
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

        // レスポンスを作成
        const response = new Response(tsvData, {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "X-Cache-Hit": "false",
            "X-Data-Source": "Google-Sheets-API",
            ...corsHeaders,
          },
        });

        // レスポンスをキャッシュに保存（1時間）
        // ctx.waitUntil(setCacheResponse(env, cacheKey, response.clone(), 3600));

        return response;
      } catch (error) {
        console.error("Google Sheets API error:", error);
        return new Response(
          JSON.stringify({
            error: "Failed to fetch supplements data",
            message: error instanceof Error ? error.message : "Unknown error",
          }),
          {
            status: 502,
            headers: {
              "Content-Type": "application/json",
              ...corsHeaders,
            },
          }
        );
      }
    }

    // キャッシュクリア（開発用）
    if (requestUrl.pathname === "/api/cache/clear" && method === "POST") {
      try {
        const cacheKey = getCacheKey("/api/supplements");
        await env.CACHE.delete(cacheKey);

        return new Response(
          JSON.stringify({
            message: "Cache cleared successfully",
          }),
          {
            headers: {
              "Content-Type": "application/json",
              ...corsHeaders,
            },
          }
        );
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: "Failed to clear cache",
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json",
              ...corsHeaders,
            },
          }
        );
      }
    }

    // 未対応のパス
    return new Response(
      JSON.stringify({
        error: "Not Found",
        path: requestUrl.pathname,
        method: method,
      }),
      {
        status: 404,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  },
};
