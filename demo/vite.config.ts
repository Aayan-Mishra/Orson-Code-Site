import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import app from "../../package.json" with { type: "json" };

const ui = resolve(import.meta.dirname, "../../ui/src");
/** The few places where a web page can't be the app. Fails if the interface no longer has them. */
const EDITS: Record<string, [string, string][]> = {
  "main.tsx": [["mac && inApp ? \"mac\" : \"\"", "\"mac\""]],
  "Browser.tsx": [["src={url}", "src={/^http:\\/\\/localhost:3000/.test(url) ? \"/demo/cart.html\" : url}"]],
};
const demo: Plugin = {
  name: "demo", enforce: "pre",
  resolveId: (id, from) => id.endsWith("/api.ts") && from?.startsWith(ui) ? resolve(import.meta.dirname, "api.ts") : null,
  transform(code, id) {
    const file = id.split("?")[0]!, edits = file.startsWith(ui) ? EDITS[file.slice(ui.length + 1)] : undefined;
    for (const [from, to] of edits ?? []) { if (!code.includes(from)) throw new Error(`${file} doesn't have ${from} anymore`); code = code.replace(from, to); }
    return edits ? code : null;
  },
};
export default defineConfig({
  root: import.meta.dirname, base: "/demo/", publicDir: false, plugins: [demo, react()], define: { VERSION: JSON.stringify(app.version) },
  build: { outDir: "../public/demo", emptyOutDir: true, target: ["safari16", "chrome111"], chunkSizeWarningLimit: 1200, rollupOptions: { input: [resolve(import.meta.dirname, "index.html"), resolve(import.meta.dirname, "cart.html")], output: { entryFileNames: "[name]-[hash].js", assetFileNames: "[name]-[hash][extname]", chunkFileNames: "[name]-[hash].js" } } },
});
