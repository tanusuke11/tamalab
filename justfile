import 'scripts/dotfile.just'
import 'scripts/playwright.just'

# デフォルトレシピを表示
default:
    @just --list

dev:
    bun dev

deploy:
    bun run build
    wrangler pages deploy ./dist
    @echo https://tamalab.pages.dev