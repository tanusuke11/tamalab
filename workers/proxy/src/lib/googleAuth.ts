/**
 * Google OAuth2 認証ユーティリティ
 */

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
export async function getAccessToken(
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
