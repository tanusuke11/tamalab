
# Astro Preact - Hono - Google API

## Tech Stack

- **Runtime**: Bun
- **Testing**: Playwright (E2E)
- **Pages (Frontend)**
    - **Framework**: Astro + Preact
    - **UI**: Shoelace + Tailwind CSS
    - **Deployment**: Cloudflare Pages
- **Workers (API Proxy)**
    - **Framework**: Hono
    - **API**: Google Sheets API (Service Account認証)
    - **Cache**: Cloudflare KV
    - **Deployment**: Cloudflare Workers


## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Set up Playwright

```bash
bun run install-playwright
```

### 3. Configure Google Service Account

Create `secrets/googleServiceAccount.ts` with your Google Service Account credentials:

```typescript
export default {
  type: "service_account",
  project_id: "your-project-id",
  private_key: "-----BEGIN PRIVATE KEY-----\n...",
  client_email: "your-service-account@project.iam.gserviceaccount.com",
  // ... other fields
};
```

## Architecture

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────┐
│  Cloudflare Pages (Astro)   │
│  - Preact Components        │
│  - Static Site Generation   │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Cloudflare Worker (Hono)   │
│  - API Proxy                │
│  - CORS Handling            │
│  - KV Cache                 │
└──────┬──────────────────────┘
       │
       ▼
┌─────────────────────────────┐
│  Google Sheets API          │
│  - Service Account Auth     │
│  - TSV Data Retrieval       │
└─────────────────────────────┘
```

## Development

### Start the development servers

```bash
# Start both Pages and Worker
just dev

# Or individually:
just pages-dev    # Frontend: http://localhost:4321
just proxy-dev    # Worker: http://localhost:8787
```

### Build

```bash
# Build both
just pages-build
just proxy-build

# Or individually
just pages-build
just proxy-build
```

### Deploy

```bash
# Deploy both to production
just deploy

# Or individually
just pages-deploy    # → https://appname.pages.dev
just proxy-deploy    # → https://appname-proxy.tns.workers.dev
```

## Testing

### Run E2E tests

```bash
# Run in headless mode
bun run test

# Run in headed mode (browser will be shown)
bun run test:headed

# Run in UI mode (Playwright Test Runner)
bun run test:ui
```

## Project Structure

```
├── pages/                    # Cloudflare Pages (Frontend)
│   ├── src/
│   │   ├── components/       # Preact components
│   │   │   ├── SupplementCard.tsx
│   │   │   ├── SupplementModal.tsx
│   │   │   ├── GanttChart.tsx
│   │   │   └── ...
│   │   ├── config/           # Configuration
│   │   │   └── endpoints.ts  # API endpoints (local/prod)
│   │   ├── hooks/            # Custom hooks
│   │   │   └── useSupplyments.ts
│   │   ├── layouts/          # Astro layouts
│   │   │   └── Layout.astro
│   │   ├── pages/            # Astro pages
│   │   │   └── index.astro
│   │   ├── styles/           # Global styles
│   │   │   └── global.css
│   │   └── utils/            # Utilities
│   │       ├── types.ts
│   │       ├── dataParser.ts
│   │       └── cache.ts
│   ├── dist/                 # Build output
│   ├── astro.config.mjs
│   ├── tailwind.config.mjs
│   └── package.json
├── workers/                  # Cloudflare Workers
│   └── proxy/                # API Proxy Worker
│       ├── src/
│       │   ├── index.ts      # Hono app
│       │   ├── lib/
│       │   │   ├── googleAuth.ts      # Google OAuth2
│       │   │   ├── googleSheets.ts    # Sheets API
│       │   │   └── cache.ts           # KV cache
│       │   └── types/
│       │       └── googleServiceAccount.d.ts
│       ├── wrangler.toml
│       └── package.json
├── secrets/                  # Service Account credentials
│   └── googleServiceAccount.ts
├── tests/                    # E2E tests
│   └── recording.spec.ts
├── scripts/                  # Build scripts
├── justfile                  # Task runner (just commands)
├── playwright.config.ts
├── tsconfig.json
└── package.json              # Root package (monorepo)
```

## Deployment

### Quick Deploy

```bash
just deploy
```

This will deploy both:
- **Pages**: https://appname.pages.dev
- **Proxy**: https://appname-proxy.tns.workers.dev

### Manual Deployment

#### Pages (Frontend)

```bash
cd pages
bun run build
bunx wrangler pages deploy dist --project-name appname --branch appname
```

#### Worker (API Proxy)

```bash
cd workers/proxy
bun run build
bunx wrangler deploy
```

### Configuration

- **Pages**: Production branch is set to `appname` in Cloudflare Dashboard
- **Worker**: KV namespace for caching is configured in `wrangler.toml`
- **Environment**: Local/Prod endpoints are managed in `pages/src/config/endpoints.ts`

## Troubleshooting

### Bun Issues

```bash
# Clear Bun cache
bun pm cache rm

# Reinstall dependencies
rm -rf node_modules bun.lockb
bun install
```

### Playwright Issues

```bash
# Reinstall Playwright browsers
bun run install-playwright
```

### Worker Issues

```bash
# Check worker logs
cd workers/proxy
bunx wrangler tail

# Clear KV cache
curl -X POST http://localhost:8787/api/cache/clear
```

## License

MIT