import { defineConfig } from "vite";
// While editing the page, live data still comes from server.py.
export default defineConfig({ server: { proxy: { "/api": "http://127.0.0.1:5317" } } });
