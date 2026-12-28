// Makes the still pictures of the sky, for browsers that can't paint it and for behind the close-ups.
//   node shots/sky.mjs       (in site/)
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const here = import.meta.dirname, out = process.env.SKY ?? join(here, "../public/sky"), profile = mkdtempSync(join(tmpdir(), "orson-sky-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
try {
  mkdirSync(out, { recursive: true });
  const port = await new Promise((ok) => chrome.stderr.on("data", (d) => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(String(d)); if (m) ok(m[1]); }));
  const page = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json(), ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.onopen = r);
  const code = stripTypeScriptTypes(readFileSync(join(here, "../lib/sky.ts"), "utf8")).replaceAll("export ", "");
  const expression = `(() => { ${code}; return Object.entries(SKIES).map(([name, look]) => { const c = document.createElement("canvas"); c.width = name === "hero" || name === "end" ? 1680 : 1400; c.height = name === "hero" ? 1400 : name === "end" ? 1050 : 940; paint(c, look)?.(40); return [name, c.toDataURL("image/webp", 0.86)]; }); })()`;
  const made = await new Promise((ok) => { ws.onmessage = (m) => ok(JSON.parse(m.data).result); ws.send(JSON.stringify({ id: 1, method: "Runtime.evaluate", params: { expression, returnByValue: true } })); });
  if (made.exceptionDetails) throw new Error(made.exceptionDetails.exception?.description);
  for (const [name, url] of made.result.value) { const b = Buffer.from(url.split(",")[1], "base64"); writeFileSync(join(out, `${name}.webp`), b); console.log(name, b.length); }
  ws.close();
} finally { chrome.kill(); await new Promise((r) => setTimeout(r, 500)); rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); }
process.exit(0);
