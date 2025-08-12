
# Frontend Scaffold

This is a scaffold for a modern frontend development environment.

## Tech Stack

- **Runtime**: Bun
- **Frontend Framework**: Astro + Preact  
- **UI Framework**: Shoelace + Tailwind CSS
- **Testing**: Playwright (E2E)
- **Deployment**: Cloudflare Pages
- **Future**: Hono (API routes)

## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Set up Playwright

```bash
bun run install-playwright
```

## Development

### Start the development server

```bash
bun run dev
```

The local development server will start at `http://localhost:4321`.

### Build

```bash
bun run build
```

### Preview

```bash
bun run preview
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
├── src/
│   ├── components/        # Preact components
│   │   ├── Counter.tsx
│   │   └── Counter.css
│   ├── layouts/          # Astro layouts
│   │   └── Layout.astro
│   ├── pages/            # Astro pages
│   │   └── index.astro
│   ├── styles/           # Global styles
│   │   └── global.css
│   └── shoelace-init.ts  # Shoelace initialization
├── tests/                # Playwright tests
│   └── example.spec.ts
├── functions/            # Cloudflare Pages Functions
│   └── _middleware.ts    # Preparation for future Hono integration
├── astro.config.mjs      # Astro config
├── tailwind.config.mjs   # Tailwind CSS config
├── playwright.config.ts  # Playwright config
├── tsconfig.json         # TypeScript config
├── wrangler.toml         # Cloudflare config
└── package.json
```

## Cloudflare Pages Deployment

### 1. Install Wrangler

Install Wrangler globally:

```bash
npm install -g wrangler
```

Or locally in your project:

```bash
npm install -D wrangler
# or
bun add -d wrangler
```

### 2. Log in to your Cloudflare account

```bash
wrangler login
```
This will open a browser window to authorize Wrangler with your Cloudflare account.

### 3. Create a Pages project (first time only)

```bash
wrangler pages project create <project-name>
# Example:
wrangler pages project create supplyments
```

### 4. Build your project

Cloudflare Pages can deploy static files directly. For Astro/Preact, build the output:

```bash
bun run build
# or
npm run build
# Output directory: dist/
```

### 5. Deploy with Wrangler

```bash
wrangler pages deploy ./dist
# ./dist is the build output directory
```
On first deploy, Wrangler may prompt for project name and branch (can be skipped with flags).

### 6. Confirm deployment

After deployment, check the displayed URL. Example:

```
✨ Deployment complete!
✨ https://supplyments.pages.dev
```

## Development Guide

### Using Shoelace + Tailwind CSS together

```astro
<!-- Example usage in an Astro file -->
<div class="max-w-md mx-auto p-6 bg-white rounded-xl shadow-lg">
  <sl-button variant="primary" class="w-full mb-4">
    Shoelace Button with Tailwind width
  </sl-button>
  <sl-input 
    label="Email" 
    placeholder="Enter email" 
    class="mb-4"
  ></sl-input>
</div>
```

### Tailwind with Shoelace Design Tokens

```css
/* Use Shoelace design tokens in Tailwind config */
.custom-button {
  @apply inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium;
  background-color: var(--sl-color-primary-600);
  color: var(--sl-color-neutral-0);
  border: 1px solid var(--sl-color-primary-600);
}
```

### Using Shoelace components

```astro
<!-- In an Astro file -->
<sl-button variant="primary">Click me</sl-button>
<sl-input label="Your name" placeholder="Enter name"></sl-input>
```

### Preact Components

```tsx
// src/components/MyComponent.tsx
import { useState } from 'preact/hooks';

export default function MyComponent() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>Count: {count}</p>
      <sl-button onClick={() => setCount(count + 1)}>
        Increment
      </sl-button>
    </div>
  );
}
```

```astro
---
// src/pages/example.astro
import MyComponent from '../components/MyComponent.tsx';
---

<html>
  <body>
    <MyComponent client:load />
  </body>
</html>
```

### Writing tests

```typescript
// tests/my-feature.spec.ts
import { test, expect } from '@playwright/test';

test('my feature works', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-testid="my-element"]')).toBeVisible();
});
```

## Future Extensions

### Hono Integration

Preparation for API routes is set up in `functions/_middleware.ts` for future Hono integration.

```bash
# Add Hono (in the future)
bun add hono
```

### Additional UI Components

You can use Shoelace's rich component library:
- Data table
- Dialog
- Tabs
- Accordion
- etc.

## Integration with Claude Code

This project is designed for test execution from Claude Code:

1. Use Playwright MCP in Claude Code
2. Communicate test requirements to Claude Code
3. E2E tests are automatically executed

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

## License

MIT