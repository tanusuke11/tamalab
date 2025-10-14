// Get current environment
const isDev = import.meta.env.DEV;

// Supplement API endpoints configuration
export const endpoints = {
  supplements: {
    prod: "https://tamalab-proxy.tns.workers.dev/api/supplements",
    get local(): string {
      // ブラウザ環境の場合、現在のホスト名に基づいてエンドポイントを決定
      if (typeof window !== "undefined") {
        const protocol = window.location.protocol;
        const hostname = window.location.hostname;
        return `${protocol}//${hostname}:8787/api/supplements`;
      }

      // SSR時はlocalhostを使用
      return "http://localhost:8787/api/supplements";
    },
  },
};

export const supplementsEndpoint = isDev
  ? endpoints.supplements.local
  : endpoints.supplements.prod;
