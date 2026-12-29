"use client";
import { useEffect, useRef, useState } from "react";
import { Cursor } from "@/components/cursor";
import { actor, both, mix, out, part, show, type Actor, type Box, type Spot } from "@/lib/act";
import { SYSTEMS } from "@/lib/site";

// The page opens the way a browser shows it without any styling, and four agents make it what it is.
// The real page is there from the start, only not to be seen yet. A click or a key ends this at once, and scrolling hurries it.

type Name = "title" | "words" | "buttons" | "install" | "window";
/** The same team as in the sample job further down. */
const TEAM = [["antigravity", "Painting the sky"], ["claude", "Setting the headline"], ["codex", "Typing the command"], ["opencode", "Placing the app"]] as const;
const END = 5300, OVER = "Keep scrolling, there’s more.";
const root = () => document.documentElement;

/** One thing on the page, and how to get it from where plain HTML has it to where it belongs. */
function piece(hero: HTMLElement, name: Name) {
  const el = hero.querySelector<HTMLElement>(`[data-part="${name}"]`)!, raw = hero.querySelector<HTMLElement>(`[data-raw="${name}"]`)!;
  el.style.transform = "none";
  const range = document.createRange(); range.selectNodeContents(el);
  const all = el.getBoundingClientRect(), box = name === "title" || name === "words" ? range.getBoundingClientRect() : all, was = raw.getBoundingClientRect();
  const size = (e: HTMLElement) => parseFloat(getComputedStyle(e).fontSize);
  const small = name === "title" || name === "words" ? size(raw) / size(el) : was.width / box.width;
  const mid = { x: box.left + box.width / 2, y: box.top + box.height / 2 }, start = { x: was.left + box.width * small / 2, y: was.top + box.height * small / 2 };
  el.style.transformOrigin = `${mid.x - all.left}px ${mid.y - all.top}px`;
  return {
    /** `seen` is how far it has turned from plain into real, `k` how far along the way it is. Returns where it is. */
    put(seen: number, k: number) {
      const at = mix(start, mid, k), s = small ** (1 - k);
      raw.style.opacity = `${1 - seen}`; el.style.opacity = `${seen}`;
      el.style.transform = `translate(${at.x - mid.x}px, ${at.y - mid.y}px) scale(${s})`;
      return new DOMRect(at.x - box.width * s / 2, at.y - box.height * s / 2, box.width * s, box.height * s);
    },
    was, clear() { for (const e of [el, raw]) e.removeAttribute("style"); },
  };
}

function play(hero: HTMLElement, stage: HTMLElement, over: () => void) {
  const w = innerWidth, h = innerHeight, sky = hero.querySelector<HTMLElement>('[data-part="sky"]')!, late = [...document.querySelectorAll<HTMLElement>('[data-part="nav"], [data-part="note"]')];
  const code = hero.querySelector<HTMLElement>('[data-part="install"] [data-shown] code');
  const p = { title: piece(hero, "title"), words: piece(hero, "words"), buttons: piece(hero, "buttons"), install: piece(hero, "install"), window: piece(hero, "window") };
  const [a, c, x, o] = [...stage.children].map(actor) as [Actor, Actor, Actor, Actor];
  const corner = (r: DOMRect, u: number, v: number): Spot => ({ x: r.left + r.width * u, y: r.top + r.height * v });
  const letters = code?.textContent?.length ?? 1;
  let frame = 0, ended = false, last = performance.now(), t = 0;
  const step = (now: number) => {
    t += (now - last) * (scrollY > 30 ? 3 : 1); last = now;
    const leave = both(part(t, END - 620, END - 80));
    // Antigravity pulls the sky across, from one edge to the other.
    { const k = both(part(t, 620, 2350)), edge = { x: w * k, y: h * (0.6 - 0.16 * Math.sin(k * Math.PI)) }, rest = { x: w * 0.84, y: h * 0.27 };
      sky.style.clipPath = `inset(0 ${(1 - k) * 100}% 0 0)`; sky.style.opacity = "1";
      const at = t < 620 ? mix({ x: -60, y: h * 0.86 }, edge, out(part(t, 60, 620))) : mix(edge, rest, both(part(t, 2380, 3150)));
      act(a, at, part(t, 60, 260), leave, { x: w + 80, y: h * 0.1 }, k > 0 && t < 2380 ? new DOMRect(-4, -4, w * k + 4, h + 8) : null, t < 3000 ? TEAM[0][1] : ""); }
    // Claude Code takes the headline, and makes it one.
    { const r = p.title.put(part(t, 1000, 1160), both(part(t, 1180, 2350))), hold = corner(r, 1, 1), first = corner(p.title.was, 0.5, 0.75);
      const at = t < 1000 ? mix({ x: w * 0.56, y: -60 }, first, out(part(t, 220, 900))) : mix(mix(first, hold, both(part(t, 1000, 1200))), { x: hold.x + 14, y: hold.y + 6 }, part(t, 2400, 2800));
      act(c, at, part(t, 220, 420), leave, { x: w * 0.7, y: -90 }, t > 900 && t < 2560 ? t < 1000 ? p.title.was : r : null, t < 2700 ? TEAM[1][1] : t > 3400 ? OVER : ""); }
    // Codex has everything under it, and types the command.
    { const seen = part(t, 1380, 1540), k = both(part(t, 1560, 2700));
      p.words.put(seen, k); p.buttons.put(seen, both(part(t, 1620, 2780)));
      const r = p.install.put(seen, both(part(t, 1680, 2860))), typed = Math.round(part(t, 2700, 3560) * letters) / letters;
      if (code) code.style.clipPath = `inset(-4px ${(1 - typed) * 100}% -4px 0)`;
      const first = corner(p.install.was, 0.6, 0.6), hold = corner(r, 0.97, 1);
      const at = t < 1380 ? mix({ x: -60, y: h * 0.3 }, first, out(part(t, 520, 1280))) : mix(first, hold, both(part(t, 1380, 1600)));
      act(x, at, part(t, 520, 720), leave, { x: -90, y: h * 0.66 }, t > 1280 && t < 3640 ? t < 1380 ? p.install.was : r : null, t < 3640 ? TEAM[2][1] : ""); }
    // OpenCode pulls the app up to its size.
    { const r = p.window.put(part(t, 1860, 2020), both(part(t, 2040, 3260))), first = corner(p.window.was, 0.8, 0.5), hold = corner(r, 0.8, 0);
      const at = t < 1860 ? mix({ x: w + 60, y: h * 0.7 }, first, out(part(t, 900, 1760))) : mix(mix(first, hold, both(part(t, 1860, 2060))), { x: hold.x, y: hold.y + 26 }, both(part(t, 3300, 3700)));
      act(o, at, part(t, 900, 1100), leave, { x: w + 90, y: h * 0.8 }, t > 1760 && t < 3360 ? t < 1860 ? p.window.was : r : null, t < 3500 ? TEAM[3][1] : ""); }
    for (const e of late) e.style.opacity = `${part(t, 2500, 3000)}`;
    if (t < END) frame = requestAnimationFrame(step); else stop();
  };
  const stop = () => {
    if (ended) return;
    ended = true; cancelAnimationFrame(frame);
    for (const k of Object.values(p)) k.clear();
    for (const e of [sky, ...late]) e.removeAttribute("style");
    code?.style.removeProperty("clip-path");
    for (const e of ENDS) removeEventListener(e, stop, true);
    document.removeEventListener("visibilitychange", stop);
    over();
  };
  for (const e of ENDS) addEventListener(e, stop, { capture: true, passive: true });
  document.addEventListener("visibilitychange", stop);
  step(last);
  return stop;
}
const ENDS = ["pointerdown", "keydown", "resize"] as const;

/** `leave` is how far it has gone towards `to`. */
const act = (a: Actor, at: Spot, came: number, leave: number, to: Spot, box: Box | null, says: string) => show(a, mix(at, to, leave), came * (1 - leave), box, says);

/** The bare page, and the cursors that work on it. Goes first in the part of the page they build. */
export function Build() {
  const raw = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), [run, setRun] = useState(0);
  useEffect(() => {
    const again = () => { scrollTo({ top: 0, behavior: "instant" }); root().dataset.build = "on"; delete root().dataset.at; requestAnimationFrame(() => requestAnimationFrame(() => setRun((n) => n + 1))); };
    addEventListener("orson:build", again);
    return () => removeEventListener("orson:build", again);
  }, []);
  useEffect(() => {
    const d = root();
    if (d.dataset.build !== "on") return;
    d.dataset.at = "work";
    const end = () => { d.dataset.build = "done"; dispatchEvent(new Event("orson:built")); };
    let stop = () => {}, off = false;
    const go = () => { if (off) return; if (scrollY > 4) return end(); stop = play(raw.current!.closest<HTMLElement>("[data-hero]")!, stage.current!, end); };
    // Nobody would see it in a tab at the back.
    const front = () => { if (!document.hidden) { document.removeEventListener("visibilitychange", front); void document.fonts.ready.then(() => setTimeout(go, 180)); } };
    document.addEventListener("visibilitychange", front); front();
    return () => { off = true; document.removeEventListener("visibilitychange", front); stop(); };
  }, [run]);
  return <div className="build" aria-hidden="true" data-nosnippet>
    <div ref={raw} className="raw">
      <b data-raw="title">Your coding agents, working together.</b>
      <span data-raw="words">One app for the agents and subscriptions you already have. Give them a job, and get back one result that passes your tests.</span>
      <span data-raw="buttons"><i>Copy install command</i> <u>See how it works</u></span>
      <code data-raw="install">{SYSTEMS.mac.command}</code>
      <span data-raw="window">The app</span>
    </div>
    <div key={run} ref={stage} className="stage">{TEAM.map(([id, does]) => <Cursor key={id} agent={id} does={does} />)}</div>
  </div>;
}

export const BuildAgain = ({ className }: { className?: string }) => <button type="button" onClick={() => dispatchEvent(new Event("orson:build"))} className={className}>Build this page again</button>;
