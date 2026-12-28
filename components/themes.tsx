"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Lights } from "@/components/bits";
import { Live, type Say } from "@/components/live";
import { cn } from "@/lib/utils";

// The background, the page on it and the button, in dark and in light. Written by scripts/themes.py.
const LOOKS = [
  ["graphite", "Graphite", "#0b0b0b", "#212122", "#ededed"],
  ["midnight", "Midnight", "#070b12", "#1c222c", "#bed5ff"],
  ["pine", "Pine", "#050d09", "#18251f", "#a8e4c5"],
  ["ember", "Ember", "#0f0905", "#292016", "#fbc99e"],
  ["dusk", "Dusk", "#0c0910", "#241f2a", "#e3c7fd"],
  ["contrast", "Contrast", "#000000", "#0c0c0c", "#ffffff"],
] as const;
const TABS = [
  ["changes", "Changes", "Read every line an agent wrote before any of it reaches your folder."],
  ["terminal", "Terminal", "A real one, in the agent’s copy of the project, so your own work isn’t disturbed."],
  ["browser", "Browser", "Start what the agent built and look at it right there, as wide as a phone or a desktop."],
  ["tree", "Git tree", "Every branch, merge and tag. Click a commit to see what it changed."],
] as const;

/** One window that shows its four panels and its six themes when asked. */
export function Themes() {
  const [tab, setTab] = useState("changes"), [look, setLook] = useState("graphite"), [theme, setTheme] = useState("dark"), frame = useRef<HTMLIFrameElement>(null);
  const say = (m: Say) => frame.current?.contentWindow?.postMessage(m, location.origin);
  const recolor = (l: string, t: string) => { setLook(l); setTheme(t); say({ do: "look", look: l, theme: t }); };
  return <div>
    <div className="mx-auto mb-8 max-w-[600px] text-center">
      <div role="group" aria-label="What’s beside the conversation" className="inline-flex rounded-full bg-white/[0.08] p-1">{TABS.map(([id, name]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); say({ do: "tab", tab: id }); }}
        className={cn("h-10 rounded-full px-3 text-[14px] max-[375px]:px-2 font-medium whitespace-nowrap transition-colors sm:px-6 sm:text-[15px]", tab === id ? "bg-white text-black" : "text-dim hover:text-ink")}>{name}</button>)}</div>
      <p className="mt-4 min-h-[3em] text-dim">{TABS.find((t) => t[0] === tab)![2]}</p>
    </div>
    <div className="frame relative"><Live scene="window" width={1280} small={430} frame={frame} label="A finished thread in Orson Code, with its changes, terminal, browser and Git tree beside it" className="aspect-[2/3] rounded-[inherit] sm:aspect-[1280/800]"
      still={<><Image src="/app/window.webp" alt="" width={2560} height={1600} className="hidden size-full sm:block" /><Image src="/app/window-small.webp" alt="" width={860} height={1290} className="size-full sm:hidden" /></>} /><Lights /></div>
    <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
      <div role="group" aria-label="Theme" className="flex flex-wrap justify-center gap-1">{LOOKS.map(([id, label, win, pop, inv]) => <button key={id} type="button" aria-pressed={look === id} onClick={() => recolor(id, theme)}
        className={cn("flex h-11 items-center gap-2.5 rounded-full pr-4 pl-2 text-[15px] transition-colors", look === id ? "bg-white/12 text-ink" : "text-dim hover:text-ink")}>
        <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]" style={{ background: `linear-gradient(135deg, ${win} 50%, ${pop} 50%)` }}><span className="size-2.5 rounded-full" style={{ background: inv }} /></span>{label}</button>)}</div>
      <div role="group" aria-label="Dark or light" className="flex rounded-full bg-white/[0.08] p-1">{["dark", "light"].map((t) => <button key={t} type="button" aria-pressed={theme === t} onClick={() => recolor(look, t)}
        className={cn("h-9 rounded-full px-4 text-[14px] capitalize transition-colors", theme === t ? "bg-white text-black" : "text-dim hover:text-ink")}>{t}</button>)}</div>
    </div>
  </div>;
}
