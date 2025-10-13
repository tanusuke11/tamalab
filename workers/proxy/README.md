# Tamalab Proxy Worker

Tamalab用のCloudflare Workerプロキシサーバー。Google Apps Script (GAS) エンドポイントへのプロキシ機能とキャッシュ機能を提供します。

## 機能

- 🔄 **プロキシ機能**: GASエンドポイントへの安全なプロキシ
- 🚀 **CORS対応**: フロントエンドからの直接アクセスを可能に
- ⚡ **キャッシュ機能**: KVストレージを使用した高速キャッシュ
- 🛡️ **エラーハンドリング**: 堅牢なエラー処理とフォールバック

## API エンドポイント

### サプリメントデータ取得
```
GET /api/supplements
```
GASエンドポイントからサプリメントデータ（TSV形式）を取得します。

### ヘルスチェック
```
GET /health
```
Workerの動作状況を確認します。

### キャッシュクリア（開発用）
```
POST /api/cache/clear
```
キャッシュをクリアします。

## セットアップ

### 1. 依存関係のインストール
```bash
cd workers/proxy
npm install
```

### 2. 設定
`wrangler.toml`で以下を設定：

```toml
[vars]
GAS_ENDPOINT_SUPPLYMENTS = "https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec"
```

### 3. 開発サーバー起動
```bash
npm run dev
```

### 4. デプロイ
```bash
npm run deploy
```

## 環境変数

- `GAS_ENDPOINT_SUPPLYMENTS`: Google Apps Scriptのエンドポイント URL

## キャッシュ仕様

- **TTL**: 1時間（3600秒）
- **ストレージ**: Cloudflare KV
- **キー形式**: `cache:/api/supplements`

## レスポンスヘッダー

- `X-Cache-Hit`: キャッシュヒットの場合は "true"
- `X-Cache-Timestamp`: キャッシュ作成時刻（ISO 8601形式）
- `X-Proxy-Source`: データソース（"GAS"）

## 開発

```bash
# 開発サーバー
npm run dev

# デプロイ
npm run deploy

# ログ監視
npm run tail
```

## トラブルシューティング

### キャッシュ問題
キャッシュをクリアする：
```bash
curl -X POST https://your-worker.your-subdomain.workers.dev/api/cache/clear
```

### 接続エラー
GAS_ENDPOINT_SUPPLYMENTSが正しく設定されているか確認してください。