import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Static SPA — builds to dist/, deployable to Vercel with no backend.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
