/**
 * Cloudflare Pages Functions Middleware
 * 
 * This middleware is prepared for future Hono integration.
 * When you're ready to add API routes, you can:
 * 
 * 1. Install Hono: `bun add hono`
 * 2. Import and use Hono in this file
 * 3. Define your API routes
 * 
 * Current setup provides basic functionality for static site.
 */

interface Env {
  // Define your environment variables here
  // Example: API_KEY?: string;
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env, next } = context;
  
  // Add CORS headers for API routes
  const response = await next();
  
  // Only add CORS headers for API routes (if they start with /api/)
  if (request.url.includes('/api/')) {
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }

  // Add security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  
  return response;
};

// Handle OPTIONS requests for CORS
export const onRequestOptions: PagesFunction<Env> = async () => {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
};

/**
 * Future Hono Integration Example:
 * 
 * import { Hono } from 'hono';
 * import { handle } from 'hono/cloudflare-pages';
 * 
 * const app = new Hono();
 * 
 * app.get('/api/hello', (c) => {
 *   return c.json({ message: 'Hello from Hono!' });
 * });
 * 
 * app.post('/api/data', async (c) => {
 *   const body = await c.req.json();
 *   return c.json({ received: body });
 * });
 * 
 * export const onRequest = handle(app);
 */