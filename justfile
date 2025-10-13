import 'scripts/dotfile.just'
import 'scripts/playwright.just'

# アプリケーション設定
APP_NAME := "tamalab"
PROXY_NAME := APP_NAME + "-proxy"

# デフォルトレシピを表示
default:
    @just --list

# 変数の値を確認
show-config:
    @echo "APP_NAME: {{APP_NAME}}"
    @echo "PROXY_NAME: {{PROXY_NAME}}"
    @echo "Pages URL: https://{{APP_NAME}}.pages.dev"
    @echo "ProxyURL: https://{{PROXY_NAME}}.tns.workers.dev"

# 開発環境の同時起動
dev:
    @echo "🚀 Starting development servers..."
    @echo "⚡ Proxy: http://localhost:8787"
    @echo "🌐 Pages: http://localhost:3000"
    just proxy-dev & just pages-dev

# 本番環境への同時デプロイ
deploy:
    @echo "🚀 Deploying to production..."
    just proxy-deploy
    just pages-deploy
    @echo "✅ Deployment complete!"
    @echo "⚡ Proxy: https://{{PROXY_NAME}}.tns.workers.dev"
    @echo "🌐 Pages: https://{{APP_NAME}}.pages.dev"

# Cloudflare Pages commands
pages-dev:
    cd pages && bun dev

pages-build:
    cd pages && bun run build

pages-deploy:
    cd pages && bun run build
    cd pages && bunx wrangler pages deploy dist --project-name {{APP_NAME}} --branch {{APP_NAME}} --commit-dirty=true
    @echo "✅ Pages deployed: https://{{APP_NAME}}.pages.dev"

# Cloudflare Workers commands
proxy-dev:
    cd workers/proxy && bun run dev

proxy-build:
    cd workers/proxy && bun run build

proxy-deploy:
    cd workers/proxy && bun run build
    cd workers/proxy && bunx wrangler deploy
    @echo "✅ Worker deployed: https://{{PROXY_NAME}}.tns.workers.dev"

proxy-tail:
    cd workers/proxy && bun run tail

# Testing commands
test:
    bun test

test-headed:
    bun test:headed

test-ui:
    bun test:ui