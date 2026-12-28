// Plays a scene, and does what the page around it asks for.
import { flushSync } from "react-dom";
import { change, drafts, get, go, recolor, set, setPanel, setTab } from "../../ui/src/store.ts";
import type { Look, Settings } from "../../ui/src/types.ts";
import { only, scene, still, touched } from "./before.ts";
import { CART, RETRY } from "./data.ts";
import { send, start } from "./engine.ts";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const until = async (ok: () => unknown) => { for (let n = 0; n < 200 && !ok(); n++) await wait(30); };
const page = document.documentElement, slow = matchMedia("(prefers-reduced-motion: reduce)").matches;

async function run() {
  await until(() => get().loaded && document.querySelector("textarea"));
  if (scene === "start") return;
  if (scene === "auto") { await wait(500); document.querySelector<HTMLElement>("[data-chip]")?.click(); return; }
  const text = scene === "retry" ? RETRY : CART;
  if (still || scene === "window" || slow || only) {
    const t = start(scene === "retry" ? "retry" : "team"); send(t);
    flushSync(() => go({ kind: "thread", id: t.id }));
    if (scene === "window") { setTab(t.id, { url: "http://localhost:3000/cart" }); setPanel({ open: true, tab: "changes" }); }
    return;
  }
  // Somebody writes the message and sends it.
  await wait(900);
  for (let n = 1; n <= text.length; n += 2) { if (touched()) return; drafts.put("new:p1", text.slice(0, n)); await wait(34); }
  drafts.put("new:p1", text);
  await wait(650);
  if (!touched()) document.querySelector<HTMLElement>(".go")?.click();
}
addEventListener("message", (e: MessageEvent<{ do?: string; tab?: "changes" | "terminal" | "browser"; look?: Look; theme?: Settings["theme"] }>) => {
  if (e.origin !== location.origin || e.source !== parent) return;
  const m = e.data;
  if (m.do === "tab" && m.tab) setPanel({ open: true, tab: m.tab, part: null });
  if (m.do === "look") { const s = { look: m.look, theme: m.theme } as Partial<Settings>; if (slow) void change(s); else recolor(s); }
});
page.classList.toggle("alone", parent === window);
set({});
void run();
