// Supplement API endpoints configuration

export const endpoints = {
  supplements: {
    local: "http://localhost:8787/api/supplements",
    prod: "https://tamalab-proxy.tns.workers.dev/api/supplements",
  },
} as const;

// Get current environment
const isDev = import.meta.env.DEV;

// Export the appropriate endpoint based on environment
export const supplementsEndpoint = isDev
  ? endpoints.supplements.local
  : endpoints.supplements.prod;
