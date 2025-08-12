/// <reference path="../.astro/types.d.ts" />
/// <reference types="@cloudflare/workers-types" />

interface Env {
  // Define your environment variables here
}

type PagesFunction<Env = any> = (context: {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}) => Promise<Response> | Response;

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'sl-button': any;
      'sl-badge': any;
      'sl-icon': any;
    }
  }
}