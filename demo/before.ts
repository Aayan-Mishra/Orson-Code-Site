// Runs before the interface does.

/** How much faster than real life the sample job goes. Its clocks go just as fast. */
export const SPEED = 12;
const real = Date.now.bind(Date), start = real();
Date.now = () => start + (real() - start) * SPEED;
const every = window.setInterval.bind(window);
window.setInterval = ((f: TimerHandler, ms = 0, ...a: unknown[]) => every(f, ms === 1000 ? 90 : ms, ...a)) as typeof window.setInterval;

// Nothing a visitor does here is kept.
const kept = new Map<string, string>();
Object.defineProperty(window, "localStorage", { value: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, String(v)), removeItem: (k: string) => void kept.delete(k), clear: () => kept.clear() } });

// The page around this one would jump to whatever gets focus, so nothing does until somebody clicks in here.
let used = false;
addEventListener("pointerdown", () => { used = true; }, true);
const focus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function () { if (used) focus.call(this, { preventScroll: true }); };
const into = Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView = function (o) { if (used) into.call(this, o); };
document.hasFocus = () => true;
export const touched = () => used;

const want = new URLSearchParams(location.search);
export const scene = want.get("scene") ?? "team", still = want.has("still"), only = want.get("only");
kept.set("orson.look", JSON.stringify(want.get("look") ?? "graphite"));
kept.set("orson.theme", JSON.stringify(want.get("theme") ?? "dark"));
if (only) document.documentElement.dataset.only = only;
if (only) { kept.set("orson.side", "false"); kept.set("orson.panel", "false"); }
if (scene === "retry" || scene === "auto") kept.set("orson.team", JSON.stringify([{ agent: "auto", model: "default" }]));
else kept.set("orson.team", JSON.stringify([{ agent: "claude", model: "claude-opus-5-6" }, { agent: "codex", model: "gpt-6.2-sol" }, { agent: "antigravity", model: "gemini-helium-high" }, { agent: "opencode", model: "opencode/big-pickle" }]));
kept.set("orson.welcomed", "true");
