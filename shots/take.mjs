// Takes the still pictures on the site from the demo. Needs Google Chrome, Node 24 and `npm run demo` first.
//   node shots/take.mjs [names…]     (in site/)
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const here = import.meta.dirname, files = join(here, "../public"), out = process.env.SHOTS ?? join(files, "app"), profile = mkdtempSync(join(tmpdir(), "orson-shots-"));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Presses a button the way a person does. `has` is part of what it says. */
const press = (sel, has = "") => `(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => ((x.getAttribute("aria-label") ?? "") + x.textContent).includes(${JSON.stringify(has)})); b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); b.click(); })()`;
// The fourth part is what to do first, and which elements to cut out. Around those it's see-through.
const SHOTS = {
  start: ["/demo/index.html?scene=start", 1280, 800], "start-small": ["/demo/index.html?scene=start", 430, 645],
  window: ["/demo/index.html?scene=window&still", 1280, 800], "window-small": ["/demo/index.html?scene=window&still", 430, 645],
  // For the docs.
  "docs-team": ["/demo/index.html?scene=start", 1280, 860, { steps: [press("[data-chip]")], cut: ".tray .box, .tray .pick" }],
  "docs-models": ["/demo/index.html?scene=start", 1280, 860, { steps: [press("[data-chip]"), press(".members .row", "Claude")], cut: ".tray .pick", not: ".tray .pick > footer" }],
  "docs-tests": ["/demo/index.html?scene=start", 1280, 860, { steps: [press(".side h2 .row", "harbor")], cut: ".block:has([aria-label='Test command']) .card" }],
  "docs-results": ["/demo/index.html?scene=start", 1280, 860, { steps: [press(".side h2 .row", "harbor")], cut: ".block .table" }],
  "docs-review": ["/demo/index.html?scene=window&still", 1280, 780, { steps: [press("[aria-label='More ways to use these changes']")], cut: ".sheet, .beside", solid: true }],
  "docs-team-small": ["/demo/index.html?scene=start", 400, 860, { steps: [press("[data-chip]")], cut: ".tray .box, .tray .pick" }],
  "docs-models-small": ["/demo/index.html?scene=start", 400, 860, { steps: [press("[data-chip]"), press(".members .row", "Claude")], cut: ".tray .pick", not: ".tray .pick > footer" }],
  "docs-tests-small": ["/demo/index.html?scene=start", 400, 860, { steps: [press(".fold"), press(".side h2 .row", "harbor")], cut: ".block:has([aria-label='Test command']) .card" }],
  "docs-results-small": ["/demo/index.html?scene=start", 400, 860, { steps: [press(".fold"), press(".side h2 .row", "harbor")], cut: ".block .table" }],
  "docs-review-small": ["/demo/index.html?scene=window&still", 400, 640, { steps: [press("[aria-label='Show or hide changes']"), press("[aria-label='More ways to use these changes']")], cut: ".sheet", solid: true }],
  // What a link to the site looks like in a chat or a post. Made last, from the picture of the window.
  social: ["/social.html", 1200, 630],
};
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp" };
const server = createServer((q, r) => {
  const path = normalize(new URL(q.url, "http://x").pathname);
  try { const b = readFileSync(join(path === "/social.html" ? here : files, path)); r.setHeader("content-type", TYPES[extname(path)] ?? "application/octet-stream"); r.end(b); } catch { r.statusCode = 404; r.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
try {
  mkdirSync(out, { recursive: true });
  const port = await new Promise((ok) => chrome.stderr.on("data", (d) => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(String(d)); if (m) ok(m[1]); }));
  const shot = async (name, [path, width, height, more]) => {
    const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json(), ws = new WebSocket(page.webSocketDebuggerUrl), asked = new Map(); let id = 0;
    await new Promise((r) => ws.onopen = r);
    ws.onmessage = (m) => { const d = JSON.parse(m.data); asked.get(d.id)?.(d.result ?? d.error); };
    const ask = (method, params = {}) => new Promise((r) => { asked.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    await ask("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: name === "social" ? 1 : 2, mobile: false });
    if (more) await ask("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await ask("Page.enable"); await ask("Page.navigate", { url: `http://127.0.0.1:${server.address().port}${path}` }); await wait(2600);
    const js = async (expression) => { const r = await ask("Runtime.evaluate", { expression, returnByValue: true }); if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description}`); return r.result.value; };
    let clip;
    if (more) {
      for (const s of more.steps) { await js(s); await wait(700); }
      if (!more.solid) { await js(`document.head.insertAdjacentHTML("beforeend", "<style>${more.not ?? "x-x"} { display: none !important; } html, body, body *:not(:is(${more.cut}), :is(${more.cut}) *) { background: none !important; border-color: transparent !important; box-shadow: none !important; } :is(${more.cut}) { background-color: #202020 !important; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.13) !important; }</style>")`); await ask("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } }); await wait(200); }
      clip = await js(`(() => { const all = [...document.querySelectorAll(${JSON.stringify(more.cut)})].map((e) => e.getBoundingClientRect()), x = Math.min(...all.map((r) => r.left)), y = Math.min(...all.map((r) => r.top)); return { x, y, width: Math.max(...all.map((r) => r.right)) - x, height: Math.max(...all.map((r) => r.bottom)) - y, scale: 1 }; })()`);
    }
    const social = name === "social", { data } = await ask("Page.captureScreenshot", social ? { format: "png" } : { format: "webp", quality: 90, ...(clip && { clip }) });
    const b = Buffer.from(data, "base64"); writeFileSync(social ? join(here, "../app/opengraph-image.png") : join(out, `${name}.webp`), b); ws.close(); console.log(name, b.length, clip ? `${clip.width} x ${clip.height}` : "");
  };
  const only = process.argv.slice(2), todo = Object.entries(SHOTS).filter(([n]) => !only.length || only.includes(n));
  await Promise.all(todo.filter(([n]) => n !== "social").map((x) => shot(...x)));
  for (const x of todo.filter(([n]) => n === "social")) await shot(...x);
} finally { server.close(); chrome.kill(); await wait(500); rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); }
process.exit(0);
