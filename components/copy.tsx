"use client";
import { useRef, useState, useSyncExternalStore } from "react";
import { SYSTEMS, type System } from "@/lib/site";
import { cn } from "@/lib/utils";

// Both places on the page that show the command show the same one.
let picked: System | null = null;
const listeners = new Set<() => void>();
const pick = (s: System) => { picked = s; listeners.forEach((f) => f()); };
/** What this visitor most likely has. Phones get the first one. */
const guess = (): System => /Windows/.test(navigator.userAgent) ? "windows" : /Linux|CrOS/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent) ? "linux" : "mac";
export const useSystem = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => picked ??= guess(), () => "mac" as System);

/** Copies the one line that installs Orson, and says where it goes. */
export function Copy({ children, className, center = false, narrow = false, made }: { children?: React.ReactNode; className?: string; center?: boolean; /** Keeps everything under each other, for where there's less room. */ narrow?: boolean; /** Which agent makes it, see `by`. */ made?: object }) {
  const [state, setState] = useState<"" | "copied" | "failed">(""), timer = useRef(0), line = useRef<HTMLElement>(null), system = useSystem(), { command, needs, paste } = SYSTEMS[system];
  const copy = async () => {
    try { await navigator.clipboard.writeText(command); setState("copied"); } catch {
      // Not every browser lets a page copy. Then selecting it is the next best thing.
      if (line.current) getSelection()?.selectAllChildren(line.current);
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState(""), 7000);
  };
  return <div {...made} className={cn("flex flex-col gap-4", center && "items-center text-center", className)}>
    <div data-part="buttons" className={cn("flex flex-wrap items-center gap-3", center && "justify-center")}>
      <button type="button" onClick={() => void copy()} className="pill bg-white text-black hover:bg-white/88">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{state === "copied" ? <path d="M20 6 9 17l-5-5" /> : <><rect x="8" y="8" width="13" height="13" rx="2.5" /><path d="M4.5 16A1.5 1.5 0 0 1 3 14.5V5a2 2 0 0 1 2-2h9.500A1.500 1.500 0 0 1 16 4.500" /></>}</svg>
        {state === "copied" ? "Copied" : "Copy install command"}</button>
      {children}
    </div>
    <div data-part="install" className={cn("glass w-fit max-w-full px-5 pt-2 pb-3.5 text-[14px] leading-relaxed text-white/92 sm:px-6", !narrow && "lg:grid lg:grid-cols-[auto_1fr] lg:items-center lg:gap-x-7 lg:gap-y-1.5 lg:pt-3")}>
      <div role="group" aria-label="Your system" className={cn("mb-3 flex gap-5 border-b border-white/12", !narrow && "lg:mb-0 lg:border-0", center && "justify-center")}>{(Object.keys(SYSTEMS) as System[]).map((s) => <button key={s} type="button" aria-pressed={s === system} onClick={() => { pick(s); setState(""); }}
        className={cn("-mb-px border-b border-transparent py-2 text-white/75 transition-colors duration-200 hover:text-white aria-pressed:border-white aria-pressed:text-white", !narrow && "lg:mb-0 lg:py-0.5")}>{SYSTEMS[s].name}</button>)}</div>
      {/* All three are there, one on top of the other, so the panel keeps its size. */}
      <div className="grid">{(Object.keys(SYSTEMS) as System[]).map((s) => <span key={s} aria-hidden={s !== system} data-shown={s === system || undefined} className={cn("flex flex-col items-start gap-x-3 transition-[opacity,visibility,translate] duration-300 [grid-area:1/1] sm:flex-row sm:items-center", center && "max-sm:items-center", s !== system && "invisible translate-y-1 opacity-0")}>
        <span className="text-[12px] whitespace-nowrap text-white/70">{SYSTEMS[s].where}</span><code ref={s === system ? line : undefined} className="font-mono text-[11.5px] [overflow-wrap:anywhere] text-white sm:text-[13px]">{SYSTEMS[s].command}</code></span>)}</div>
      <p key={`${system}${state}`} role="status" className="settle mt-1 text-white/80 lg:col-span-2 lg:mt-0">{state === "copied" ? paste : state === "failed" ? `Copy the selected line. ${paste.replace("Now", "Then")}` : needs}</p></div>
  </div>;
}
export function ReadInstaller({ className }: { className?: string }) { return <a href={SYSTEMS[useSystem()].script} className={className}>Read the installer</a>; }
