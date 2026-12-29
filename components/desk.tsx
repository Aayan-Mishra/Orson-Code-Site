"use client";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Arrow, Tag } from "@/components/cursor";
import { Sky } from "@/components/sky";
import { CREW, type Agent } from "@/lib/crew";
import { cn } from "@/lib/utils";

// A Mac with three agents in three of its apps. The island and the cursors look and move like the ones in Orson.

type Who = "claude" | "antigravity" | "codex";
interface Hand { to: string; says: string; hits: number }
interface State { face: "" | "ask" | "work" | "done"; you: string; yes: boolean; hands: Partial<Record<Who, Hand>>; cart: number; loading: boolean; back: boolean; phone: boolean; ticks: number }
const START: State = { face: "", you: "rest", yes: false, hands: {}, cart: 0, loading: false, back: false, phone: false, ticks: 0 };
const hand = (s: State, who: Who, to: string, says: string, hit = false): State => ({ ...s, hands: { ...s.hands, [who]: { to, says, hits: (s.hands[who]?.hits ?? 0) + (hit ? 1 : 0) } } });
/** When, and what changes. */
const STORY: [number, (s: State) => State][] = [
  [500, (s) => ({ ...s, face: "ask" })],
  [1500, (s) => ({ ...s, you: "allow" })],
  [2500, (s) => ({ ...s, yes: true })],
  [2850, (s) => hand({ ...s, face: "work", you: "rest" }, "claude", "add", "Putting a lantern in the cart")],
  [3300, (s) => hand(s, "codex", "note", "Writing down what has to work")],
  [3700, (s) => hand(s, "antigravity", "address", "Opening the shop as wide as a phone")],
  [4300, (s) => hand({ ...s, cart: 1 }, "claude", "add", "Putting a lantern in the cart", true)],
  [5300, (s) => hand(s, "claude", "reload", "Loading the page again, to see if it stays")],
  [6300, (s) => hand({ ...s, loading: true }, "claude", "reload", "Loading the page again, to see if it stays", true)],
  [6500, (s) => hand(s, "antigravity", "bag", "Looking for the same cart here")],
  [7100, (s) => hand({ ...s, loading: false, back: true }, "claude", "badge", "It’s still there. Telling Codex")],
  [7600, (s) => hand(s, "codex", "tick0", "Claude Code says the first one works")],
  [8200, (s) => hand({ ...s, ticks: 1 }, "codex", "tick0", "Claude Code says the first one works", true)],
  [8500, (s) => hand({ ...s, phone: true }, "antigravity", "bag", "Looking for the same cart here", true)],
  [9400, (s) => hand(s, "antigravity", "item", "Same lantern, and nothing’s cut off")],
  [9900, (s) => hand(s, "codex", "tick1", "The phone works too")],
  [10500, (s) => hand({ ...s, ticks: 2 }, "codex", "tick1", "The phone works too", true)],
  [11200, (s) => hand(s, "codex", "tick2", "And that was the last one")],
  [11700, (s) => hand({ ...s, ticks: 3 }, "codex", "tick2", "And that was the last one", true)],
  [12800, (s) => ({ ...s, face: "done", hands: {} })],
];
const AGAIN = 18000, CHECKS = ["Still there after a reload", "The same cart on a phone", "Nothing cut off"], TEAM: Who[] = ["claude", "antigravity", "codex"];

const Pill = ({ children, on, down, spot }: { children: ReactNode; on?: boolean; down?: boolean; spot?: string }) => <span data-spot={spot} className={cn("rounded-full px-[1em] py-[0.28em] font-medium transition-transform duration-150", on ? "bg-white text-black" : "bg-white/14", down && "scale-93 bg-[#cfcfcf]")}>{children}</span>;
const Stop = () => <span className="grid size-[1.9em] place-items-center rounded-full bg-white/14"><i className="size-[0.66em] rounded-[0.18em] bg-white" /></span>;
/** Hangs from the top of the screen, and grows to fit whatever it says. */
function Island({ s }: { s: State }) {
  const inner = useRef<HTMLDivElement>(null), [size, setSize] = useState([0, 0]);
  useLayoutEffect(() => { const el = inner.current!, see = new ResizeObserver(() => setSize([el.offsetWidth, el.offsetHeight])); see.observe(el); return () => see.disconnect(); }, [s.face]);
  const lanes = TEAM.filter((w) => s.hands[w]);
  return <div className="absolute top-0 left-1/2 z-20 -translate-x-1/2 overflow-hidden rounded-b-[1.6em] bg-black shadow-[0_1.2em_3.6em_rgb(0_0_0/0.4)] transition-[width,height] duration-500 ease-[cubic-bezier(.3,1.18,.36,1)]" style={{ width: size[0], height: size[1] }}>
    <div key={s.face} ref={inner} className="settle absolute top-0 left-1/2 w-max -translate-x-1/2">
      {s.face === "" && <div className="h-[2.2em] w-[13em]" />}
      {s.face === "ask" && <div className="w-[33em] px-[1.2em] pb-[1em]"><div className="flex h-[2.7em] items-center justify-between"><Arrow agent="claude" size="1.3em" /><Stop /></div>
        <p className="text-[1.1em] font-medium">Let Claude Code use Chrome?</p><p className="mt-[0.3em] text-[#d6d6d6]">It will see what’s in its window, and click and type there.</p>
        <div className="mt-[0.9em] flex justify-end gap-[0.5em]"><Pill>Not now</Pill><Pill>Always allow</Pill><Pill on down={s.yes} spot="allow">Allow</Pill></div></div>}
      {s.face === "work" && <div className="w-[36em] px-[1.3em] pb-[0.7em]"><div className="flex h-[2.7em] items-center justify-between font-medium"><span>{lanes.length > 1 ? `${lanes.length} agents` : "Working"}</span><Stop /></div>
        {lanes.map((w) => <p key={w} className="settle flex h-[2.3em] items-center gap-[0.65em] whitespace-nowrap text-[#c9c9c9]"><Arrow agent={w} size="1.25em" /><b className="font-medium" style={{ color: CREW[w].glow }}>{CREW[w].name}</b><span key={s.hands[w]!.says} className="settle min-w-0 truncate">{s.hands[w]!.says}</span></p>)}</div>}
      {s.face === "done" && <div className="w-[29em] px-[1.2em] pb-[1em]"><div className="flex h-[2.8em] items-center justify-between"><span className="text-[1.2em] text-[#5fd39a]">✓</span><Pill on>Review</Pill></div><p className="text-center">The cart works, in both browsers</p></div>}
    </div>
  </div>;
}

const Window = ({ title, bar, dark, className, children }: { title?: string; bar?: ReactNode; dark?: boolean; className?: string; children: ReactNode }) => <div className={cn("absolute flex flex-col overflow-hidden rounded-[0.9em] shadow-[0_0_0_1px_rgb(0_0_0/0.22),0_2.4em_5em_-1.2em_rgb(6_6_34/0.7)]", dark ? "bg-[#1e1e20] text-[#eee]" : "bg-white text-[#17171a]", className)}>
  <div className={cn("flex h-[2.7em] flex-none items-center gap-[0.75em] px-[0.95em]", dark ? "bg-[#2a2a2d]" : "bg-[#ececef]")}><span className="flex gap-[0.45em]">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="size-[0.75em] rounded-full" style={{ background: c }} />)}</span>{bar ?? <span className="mx-auto pr-[3em] font-medium opacity-75">{title}</span>}</div>
  <div className="relative min-h-0 flex-1">{children}</div>
</div>;
const Address = ({ spot }: { spot?: string }) => <span data-spot={spot} className="min-w-0 flex-1 truncate rounded-[0.5em] bg-white px-[0.8em] py-[0.2em] text-[0.92em] text-[#5b5b63]">localhost:3000</span>;
const Lantern = ({ className }: { className?: string }) => <span className={cn("grid place-items-center rounded-[0.7em] bg-[linear-gradient(160deg,#24324a,#0f1826)]", className)}><svg viewBox="0 0 40 52" className="h-[62%]" aria-hidden="true"><path d="M13 12a7 7 0 0 1 14 0" fill="none" stroke="#d6b27a" strokeWidth="2.4" /><path d="M11 13h18l2 5H9zM9 41h22l2 6H7z" fill="#d6b27a" /><path d="M11 19h18v21H11z" fill="#ffdf9e" /><path d="M20 23c4 5 4.500 7 4.500 9.500a4.500 4.500 0 0 1-9 0C15.500 30 16 28 20 23z" fill="#f28c3a" /></svg></span>;
const Bag = ({ n, spot }: { n: number; spot?: string }) => <span data-spot={spot} className="relative"><svg viewBox="0 0 24 24" className="size-[1.7em]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l1 12H4zM9 8V6.500a3 3 0 0 1 6 0V8" /></svg>{n > 0 && <b className="settle absolute -top-[0.45em] -right-[0.6em] grid size-[1.35em] place-items-center rounded-full bg-[#d9480f] text-[0.78em] font-semibold text-white">{n}</b>}</span>;

export function Desk() {
  const stage = useRef<HTMLDivElement>(null), [s, setS] = useState(START), [spots, setSpots] = useState<Record<string, [number, number]>>({}), [room, setRoom] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setS(STORY.slice(0, 16).reduce((a, [, next]) => next(a), START)); return; }
    let timers: number[] = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const play = () => { stop(); setS(START); timers = [...STORY.map(([at, next]) => window.setTimeout(() => setS(next), at)), window.setTimeout(play, AGAIN)]; };
    const watch = new IntersectionObserver(([e]) => { if (!e?.isIntersecting) stop(); else if (!timers.length) play(); }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { stop(); watch.disconnect(); };
  }, []);
  useEffect(() => { const see = new ResizeObserver(([e]) => setRoom(e!.contentRect.width)); see.observe(stage.current!); return () => see.disconnect(); }, []);
  // The hands go to where things really are, so it fits every screen.
  useLayoutEffect(() => {
    const read = () => { const all = stage.current!.getBoundingClientRect(), now: typeof spots = {};
      for (const el of stage.current!.querySelectorAll<HTMLElement>("[data-spot]")) { const r = el.getBoundingClientRect(); now[el.dataset.spot!] = [r.left - all.left + r.width * 0.62, r.top - all.top + r.height * 0.6]; }
      setSpots((o) => ({ ...o, ...now })); };
    read();
    // The island is still growing when it asks.
    const later = setTimeout(read, 560);
    return () => clearTimeout(later);
  }, [s, room]);
  const place = (to: string): CSSProperties | null => spots[to] ? { transform: `translateX(${spots[to][0]}px)` } : null, down = (to: string): CSSProperties => ({ transform: `translateY(${spots[to]?.[1] ?? 0}px)` });
  return <div role="img" aria-label="A Mac where Claude Code tries a shop in Chrome, Antigravity tries it in Safari as wide as a phone, and Codex ticks off what works in Notes, all at the same time. An island at the top of the screen says what each is thinking."
    className="panel relative aspect-[3/4.1]! @container sm:aspect-[16/10]!"><Sky look="four" />
    <div ref={stage} aria-hidden="true" className="desk absolute inset-0 overflow-hidden text-white">
      <div className="absolute inset-x-0 top-0 flex h-[2.2em] items-center gap-[1.5em] bg-black/20 px-[1.4em] text-[0.96em] backdrop-blur-md"><b className="font-semibold">Chrome</b>{["File", "Edit", "View"].map((x) => <span key={x} className="max-sm:hidden">{x}</span>)}<span className="ml-auto">9:41</span></div>

      <Window className="top-[25%] left-[4%] h-[34%] w-[84%] sm:top-[22%] sm:left-[4%] sm:h-[69%] sm:w-[49%]" bar={<><span data-spot="reload" className={cn("text-[#5b5b63]", s.loading && "animate-spin")}><svg viewBox="0 0 24 24" className="size-[1.25em]" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-3-6.700L21 8" /><path d="M21 3v5h-5" /></svg></span><Address /></>}>
        <div className={cn("flex h-full flex-col p-[1.6em] transition-opacity duration-200", s.loading && "opacity-0")}>
          <div className="flex items-center justify-between"><b className="text-[1.25em] font-semibold tracking-tight">Harbor Shop</b><Bag n={s.cart} spot="badge" /></div>
          {s.back && <p className="settle mt-[1em] rounded-[0.6em] bg-[#eef6f0] px-[1em] py-[0.55em] text-[#1c6b3f]">Welcome back. We kept your cart.</p>}
          <div className="mt-[1.4em] flex min-h-0 flex-1 gap-[1.8em]"><Lantern className="w-[46%]" /><div className="flex flex-col items-start gap-[0.6em] self-center"><b className="text-[1.7em] leading-tight font-semibold tracking-tight">Storm lantern</b><span className="text-[1.1em] text-[#5b5b63]">$48</span><span data-spot="add" className={cn("mt-[0.5em] rounded-full px-[1.4em] py-[0.6em] font-medium text-white transition-colors duration-300", s.cart ? "bg-[#1c6b3f]" : "bg-[#17171a]")}>{s.cart ? "In your cart" : "Add to cart"}</span></div></div>
        </div>
      </Window>

      <Window className="top-[61%] left-[52%] h-[34%] w-[44%] sm:top-[29%] sm:left-[55.500%] sm:h-[59%] sm:w-[18.500%]" bar={<Address spot="address" />}>
        <div className="flex h-full flex-col p-[1.2em]"><div className="flex items-center justify-between"><b className="text-[1.1em] font-semibold tracking-tight">Harbor Shop</b><Bag n={s.cart && s.back ? 1 : 0} spot="bag" /></div>
          {s.phone ? <div className="settle mt-[1.2em]"><b className="font-semibold">Your cart</b><div className="mt-[0.8em] flex items-center gap-[0.8em]"><Lantern className="size-[3.6em]" /><span data-spot="item" className="leading-snug"><span className="font-medium">Storm lantern</span><br /><span className="text-[#5b5b63]">$48</span></span></div><p className="mt-[1.2em] rounded-full bg-[#17171a] py-[0.55em] text-center font-medium text-white">Check out</p></div>
            : <div className="mt-[1.2em] flex min-h-0 flex-1 flex-col"><Lantern className="min-h-0 flex-1" /><b className="mt-[0.8em] font-semibold">Storm lantern</b><span className="text-[#5b5b63]">$48</span></div>}</div>
      </Window>

      <Window title="Notes" dark className="top-[68%] left-[4%] h-[25%] w-[50%] sm:top-[45%] sm:left-[73%] sm:h-[33%] sm:w-[24%]">
        <div className="px-[1.4em] py-[1.1em]"><b data-spot="note" className="text-[1.2em] font-semibold">The cart has to be</b><ul className="mt-[0.8em] space-y-[0.65em]">{CHECKS.map((c, i) => <li key={c} className="flex items-center gap-[0.65em] whitespace-nowrap"><span data-spot={`tick${i}`} className={cn("grid size-[1.35em] flex-none place-items-center rounded-full border transition-colors duration-200", s.ticks > i ? "border-[#e5b53c] bg-[#e5b53c] text-black" : "border-white/35")}>{s.ticks > i && <span className="text-[0.8em] leading-none font-bold">✓</span>}</span><span className={s.ticks > i ? "text-white/60" : ""}>{c}</span></li>)}</ul></div>
      </Window>

      <Island s={s} />
      {TEAM.map((w) => { const h = s.hands[w]; return <div key={w} className="hand absolute top-0 left-0 z-30" style={h && place(h.to) ? { ...place(h.to), opacity: 1 } : { transform: `translateX(${room / 2}px)`, opacity: 0 }}><div className="hand-y" style={h ? down(h.to) : { transform: "translateY(20px)" }}>
        {h && h.hits > 0 && <i key={h.hits} className="hand-ring" style={{ borderColor: CREW[w].glow }} />}<Arrow agent={w} size="2em" /><span className={cn("absolute top-[1.35em]", h && (spots[h.to]?.[0] ?? 0) > room * 0.8 ? "right-[0.2em]" : "left-[1.1em]")}><Tag agent={w} logo="1em" /></span></div></div>; })}
      <div className="hand absolute top-0 left-0 z-30" style={{ ...place(s.you), opacity: spots[s.you] ? 1 : 0 }}><div className="hand-y" style={down(s.you)}><svg viewBox="0 0 14 20" className={cn("h-[1.7em] origin-top-left transition-transform duration-150", s.yes && s.face === "ask" && "scale-85")}><path d="M1.500 1.500v14.200l3.300-3.100 2.200 5.200 2.300-1-2.200-5.100h4.500z" fill="#000" stroke="#fff" strokeWidth="1.300" strokeLinejoin="round" /></svg><span className="absolute top-[1.5em] left-[1.2em] rounded-[0.6em] bg-white px-[0.6em] py-[0.1em] text-[0.92em] font-medium text-black">You</span></div></div>
      <span data-spot="rest" className="absolute bottom-[5%] left-[52%] size-[2em] sm:bottom-[7%] sm:left-[86%]" />
    </div>
  </div>;
}
