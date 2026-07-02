import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import type { ProxyOptions } from "vite";
import https from "node:https";

// Atlas's gateway replies with `Connection: close`. Node 22's global agent keeps
// sockets alive by default, so the proxy would reuse an already-closed socket and
// fail with ECONNRESET → 502. A non-keep-alive agent forces a fresh connection per
// request, which is what makes the upstream return real statuses (401/403/etc.).
const freshAgent = new https.Agent({ keepAlive: false });

// Log proxy errors + upstream statuses to the terminal so failures like 502 are
// traceable (which host, what the upstream actually returned).
function withLogging(label: string, opts: ProxyOptions): ProxyOptions {
  return {
    ...opts,
    agent: freshAgent,
    configure: (proxy) => {
      proxy.on("error", (err, req) => {
        console.error(`[proxy ${label}] ERROR ${req.method} ${req.url} → ${err.message}`);
      });
      proxy.on("proxyRes", (proxyRes, req) => {
        if ((proxyRes.statusCode || 0) >= 400) {
          console.warn(`[proxy ${label}] ${proxyRes.statusCode} ${req.method} ${req.url}`);
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy Atlas Cloud API calls so the browser talks to a same-origin path
    // (/atlas-api/...) and Vite forwards to the real gateway — avoids CORS and
    // keeps the API key out of cross-origin requests during local dev.
    proxy: {
      // Generation / upload gateway.
      "/atlas-api": withLogging("api", {
        target: "https://api.atlascloud.ai/api/v1",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/atlas-api/, ""),
      }),
      // Asset Library lives on the console host (register + poll assets).
      "/atlas-console": withLogging("console", {
        target: "https://console.atlascloud.ai/api/v1",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/atlas-console/, ""),
      }),
    },
  },
});
