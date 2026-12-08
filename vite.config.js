import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "");

  if (command === "build") {
    if (!env.VITE_API_URL) {
      throw new Error("VITE_API_URL must be set to the deployed API URL ending in /api");
    }

    let apiUrl;
    try {
      apiUrl = new URL(env.VITE_API_URL);
    } catch {
      throw new Error("VITE_API_URL must be an absolute HTTP(S) URL ending in /api");
    }

    if (!["http:", "https:"].includes(apiUrl.protocol) ||
      apiUrl.pathname.replace(/\/+$/, "") !== "/api") {
      throw new Error("VITE_API_URL must be an absolute HTTP(S) URL ending in /api");
    }
  }

  return {
    plugins: [react(), tailwindcss()],
  };
})
