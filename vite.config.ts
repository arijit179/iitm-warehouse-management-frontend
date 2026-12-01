import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiBase =
    env.VITE_API_BASE_URL ||
    env.REACT_APP_API_BASE_URL ||
    env.API_BASE_URL ||
    "http://127.0.0.1:8000";
  const host = env.HOST || "127.0.0.1";
  const port = Number(env.PORT || 3000);

  return {
    plugins: [react()],
    base: '/iitm-warehouse-management-frontend/',
    define: {
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(apiBase),
    },
    server: {
      host,
      port,
      strictPort: true,
    },
    preview: {
      host,
      port,
    },
  };
});
