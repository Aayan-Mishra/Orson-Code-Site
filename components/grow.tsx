"use client";
import { useEffect, useRef } from "react";
import { Cursor } from "@/components/cursor";
import { actor, both, out, part, show, type Actor, type Box, type Spot } from "@/lib/act";
import { CREW, type Agent, type How } from "@/lib/crew";

// Everything under the first screen gets built while somebody scrolls to it. Scrolling moves the work along, and
// what's been started gets finished when they stop, so nothing stays half made. What's made stays made.

interface Part extends Box { el: HTMLElement; how: How; agent: Agent; does: string; wait: number; raw: HTMLElement | null; /** Where the plain words start, and how big they are next to the real ones. */ left: number; head: number; small: number; from: number; to: number; goal: number; now: number; done: boolean }
interface Worker extends Actor { at: Spot; off: Spot; seen: number; rest: number; on: Part | null }
/** How far up the screen something is when it's finished. It starts at the bottom. */
const READY: Record<How, number> = { text: 0.64, type: 0.66, drop: 0.62, draw: 0.38, pull: 0.3 };
const size = (e: Element) => parseFloat(getComputedStyle(e).fontSize);

function work(main: HTMLElement, plain: HTMLElement, stage: HTMLElement, over: () => void) {
  const parts = [...main.querySelectorAll<HTMLElement>("[data-by]")].map((el): Part => {
    const d = el.dataset, how = d.how as How;
    let raw: HTMLElement | null = null;
    if (how === "text" || how === "type") {
      raw = document.createElement(/^H\d$/.test(el.tagName) ? "b" : "span"); raw.textContent = el.innerText; plain.append(raw);
    }
    return { el, how, agent: d.by as Agent, does: d.does ?? "", wait: Number(d.wait), raw, x: 0, y: 0, width: 0, height: 0, left: 0, head: 0, small: 1, from: 0, to: 1, goal: 0, now: 0, done: false };
  });
  const crew = new Map([...stage.children].map((el): [Agent, Worker] => [(el as HTMLElement).dataset.agent as Agent, { ...actor(el), at: { x: 0, y: 0 }, off: { x: 0, y: 0 }, seen: 0, rest: 0, on: null }]));
  let top = 0, frame = 0, last = 0, moved = 0, first = true;

  const finish = (p: Part) => { p.done = true; p.el.dataset.made = ""; for (const k of ["opacity", "transform", "transform-origin", "clip-path"]) p.el.style.removeProperty(k); p.raw?.remove(); };
  const measure = () => {
    const live = parts.filter((p) => !p.done), high = innerHeight, room = document.documentElement.scrollHeight - high;
    for (const p of live) p.el.style.transform = "none";
    const base = main.getBoundingClientRect(); top = base.top + scrollY;
    for (const p of live) {
      const all = p.el.getBoundingClientRect(); let r = all;
      if (p.how === "text" || p.how === "type") { const words = document.createRange(); words.selectNodeContents(p.el); r = words.getBoundingClientRect(); }
      p.head = r.top - all.top; if (p.how === "type") r = all;
      Object.assign(p, { x: r.left - base.left, y: r.top - base.top, width: r.width, height: r.height });
      p.left = p.how === "text" && getComputedStyle(p.el).textAlign === "center" ? Math.max(20, (base.width - 1264) / 2) : p.x;
      p.el.style.transformOrigin = `${r.left - all.left + r.width / 2}px ${r.top - all.top + r.height / 2}px`;
      p.from = p.y + top - high * 0.94 + p.wait; p.to = p.y + top - high * READY[p.how] + p.wait;
      // The end of the page can't be scrolled any higher.
      if (p.to > room - 4) { const long = p.to - p.from; p.to = room - 4; p.from = Math.min(p.from, p.to - long * 0.6); }
    }
    for (const p of live) if (p.raw) { const s = p.raw.style; s.left = `${p.left}px`; s.top = `${p.y + (p.how === "type" ? p.head : 0)}px`; s.maxWidth = `${p.how === "text" ? Math.min(760, base.width - p.left - 20) : p.width}px`; }
    for (const p of live) if (p.raw) p.small = size(p.raw) / size(p.el);
    for (const p of live) if (p.now > 0) put(p);
    // Somebody who comes back to the middle of the page finds it as they left it.
    if (first) { first = false; if (scrollY > 40) for (const p of live) if (p.y + top < scrollY + high * 0.8) finish(p); }
  };

  /** Shows a part as far as it's been made. Returns where the hand is, and what it has a box around. */
  const put = (p: Part): [Spot, Box | null] => {
    const s = p.el.style, n = p.now;
    if (p.how === "text") {
      const seen = part(n, 0.04, 0.18), k = both(part(n, 0.12, 0.92)), z = p.small ** (1 - k), w = p.width * z, h = p.height * z;
      const from = { x: p.left + p.width * p.small / 2, y: p.y + p.height * p.small / 2 }, mid = { x: p.x + p.width / 2, y: p.y + p.height / 2 };
      const x = from.x + (mid.x - from.x) * k, y = from.y + (mid.y - from.y) * k;
      s.opacity = `${seen}`; s.transform = `translate(${x - mid.x}px, ${y - mid.y}px) scale(${z})`; p.raw!.style.opacity = `${1 - seen}`;
      return [{ x: x + w / 2 + 8, y: y + h / 2 + 2 }, { x: x - w / 2, y: y - h / 2, width: w, height: h }];
    }
    if (p.how === "type") {
      const k = part(n, 0.06, 0.94);
      s.opacity = "1"; s.clipPath = `inset(-6px ${(1 - k) * 100}% -6px 0)`; p.raw!.style.clipPath = `inset(0 0 0 ${k * 100}%)`;
      return [{ x: p.x + p.width * k, y: p.y + Math.min(p.height * 0.72, p.height - 10) }, null];
    }
    if (p.how === "drop") {
      const k = out(part(n, 0.04, 0.96)), x = (p.x + p.width / 2 < innerWidth / 2 ? -1 : 1) * 70 * (1 - k), y = 130 * (1 - k);
      s.opacity = `${part(n, 0, 0.14)}`; s.transform = `translate(${x}px, ${y}px) scale(${1 + 0.4 * (1 - k)})`;
      return [{ x: p.x + p.width / 2 + x + 12, y: p.y + 26 + y }, null];
    }
    const k = both(part(n, 0.04, 0.96));
    s.opacity = "1";
    if (p.how === "pull") { s.clipPath = `inset(${(1 - k) * 100}% 0 0 0)`; return [{ x: p.x + p.width * 0.76, y: p.y + p.height * (1 - k) }, null]; }
    s.clipPath = `inset(0 ${(1 - k) * 100}% ${(1 - k) * 100}% 0 round 18px)`;
    return [{ x: p.x + p.width * k, y: p.y + p.height * k }, { x: p.x, y: p.y, width: p.width * k, height: p.height * k }];
  };

  const step = (now: number) => {
    const dt = Math.min(50, now - last), up = scrollY - top, high = innerHeight, still = now - moved > 260; last = now;
    let busy = now - moved < 400, left = 0;
    const hands = new Map<Agent, Part>(), more = new Map<Agent, number>();
    for (const p of parts) {
      if (p.done) continue;
      left++;
      if (p.y + p.height < up - 20) { finish(p); continue; }
      p.goal = Math.max(p.goal, part(scrollY, p.from, p.to));
      // Whoever scrolls back up leaves it for later.
      if (p.goal <= 0 || p.y > up + high) continue;
      if (still) p.goal = Math.min(1, p.goal + dt / 1000);
      busy = true;
      // An agent does one thing at a time.
      if (hands.has(p.agent)) more.set(p.agent, (more.get(p.agent) ?? 0) + 1); else hands.set(p.agent, p);
    }
    for (const [name, a] of crew) {
      const p = hands.get(name);
      if (p) {
        // It has to get there first.
        if (a.on === p && Math.hypot(a.off.x, a.off.y) < 50) p.now += Math.min((p.goal - p.now) * (1 - Math.exp(-dt / 90)), dt / 480 * (1 + (more.get(name) ?? 0)));
        const [hand, box] = put(p), to = { x: Math.min(innerWidth - 26, Math.max(6, hand.x)), y: Math.min(up + high - 74, Math.max(up + 84, hand.y)) };
        if (a.on !== p) { a.off = a.seen > 0.05 ? { x: a.at.x - to.x, y: a.at.y - to.y } : { x: to.x > innerWidth / 2 ? 190 : -190, y: 70 }; a.on = p; }
        const fade = Math.exp(-dt / 85); a.off.x *= fade; a.off.y *= fade; a.at = { x: to.x + a.off.x, y: to.y + a.off.y };
        a.seen = Math.min(1, a.seen + dt / 140); a.rest = 0;
        show(a, a.at, a.seen, p.now > 0.02 && p.now < 0.97 ? box : null, p.now < 0.93 ? p.does : "");
        if (p.goal >= 1 && p.now > 0.996) finish(p);
      } else if (a.seen > 0) {
        a.rest += dt; if (a.rest > 520) { a.seen = Math.max(0, a.seen - dt / 260); a.at.y -= dt * 0.05; }
        show(a, a.at, a.seen, null, ""); busy = true;
      }
    }
    if (!left && !busy) return over();
    frame = busy ? requestAnimationFrame(step) : 0;
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } };
  const scrolled = () => { moved = performance.now(); wake(); };
  // Somebody who gets here by keyboard shouldn't have to wait for it.
  const focus = (e: FocusEvent) => { for (const p of parts) if (!p.done && p.el.contains(e.target as Node)) finish(p); };
  const watch = new ResizeObserver(() => { measure(); wake(); });
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", measure); main.addEventListener("focusin", focus);
  measure(); watch.observe(main); scrolled();
  return () => {
    cancelAnimationFrame(frame); watch.disconnect(); removeEventListener("scroll", scrolled); removeEventListener("resize", measure); main.removeEventListener("focusin", focus);
    for (const p of parts) if (!p.done) finish(p);
    for (const a of crew.values()) a.el.style.opacity = "0";
  };
}

/** The agents that build the rest of the page. Goes last in the page's main part. */
export function Grow() {
  const plain = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const d = document.documentElement.dataset, main = plain.current!.closest("main")!; let stop = () => {}, off = false;
    const go = () => { if (off || d.grow !== "on") return; d.growing = "yes"; stop = work(main, plain.current!, stage.current!, () => { d.grow = "done"; }); };
    const again = () => { stop(); for (const el of main.querySelectorAll<HTMLElement>("[data-made]")) delete el.dataset.made; d.grow = "on"; requestAnimationFrame(go); };
    addEventListener("orson:build", again);
    void document.fonts.ready.then(go);
    return () => { off = true; removeEventListener("orson:build", again); stop(); };
  }, []);
  return <div className="grow" aria-hidden="true" data-nosnippet><div ref={plain} className="plain" /><div ref={stage}>{(Object.keys(CREW) as Agent[]).map((a) => <Cursor key={a} agent={a} />)}</div></div>;
}
