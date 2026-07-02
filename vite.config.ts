import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy Atlas Cloud API calls so the browser talks to a same-origin path
    // (/atlas-api/...) and Vite forwards to the real gateway — avoids CORS and
    // keeps the API key out of cross-origin requests during local dev.
    proxy: {
      // Generation / upload gateway.
      "/atlas-api": {
        target: "https://api.atlascloud.ai/api/v1",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/atlas-api/, ""),
      },
      // Asset Library lives on the console host (register + poll assets).
      "/atlas-console": {
        target: "https://console.atlascloud.ai/api/v1",
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/atlas-console/, ""),
      },
    },
  },
});
