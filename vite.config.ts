import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 3001,
    allowedHosts: ["crummy-trinity-entree.ngrok-free.dev"],
    proxy: {
      "/api": {
        target: "http://127.0.1.1:5000",
        changeOrigin: true,
      },
    },
  },
});
