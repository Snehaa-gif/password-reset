import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// During development, API calls to /api are forwarded to the Express server
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": "http://localhost:5000" },
  },
});
