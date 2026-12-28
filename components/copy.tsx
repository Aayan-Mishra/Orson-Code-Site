"use client";
import { useRef, useState } from "react";
import { INSTALL } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Copies the one line that installs Orson, and says where it goes. */
export function Copy({ children, className, center = false }: { children?: React.ReactNode; className?: string; center?: boolean }) {
  const [state, setState] = useState<"" | "copied" | "failed">(""), timer = useRef(0), line = useRef<HTMLElement>(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(INSTALL); setState("copied"); } catch {
      // Not every browser lets a page copy. Then selecting it is the next best thing.
      if (line.current) getSelection()?.selectAllChildren(line.current);
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState(""), 7000);
  };
  return <div className={cn("flex flex-col gap-5", center && "items-center text-center", className)}>
    <div className={cn("flex flex-wrap items-center gap-3", center && "justify-center")}>
      <button type="button" onClick={() => void copy()} className="pill bg-white text-black hover:bg-white/88">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{state === "copied" ? <path d="M20 6 9 17l-5-5" /> : <><rect x="8" y="8" width="13" height="13" rx="2.5" /><path d="M4.5 16A1.5 1.5 0 0 1 3 14.5V5a2 2 0 0 1 2-2h9.500A1.500 1.500 0 0 1 16 4.500" /></>}</svg>
        {state === "copied" ? "Copied" : "Copy install command"}</button>
      {children}
    </div>
    <div className="lift text-[14px] leading-relaxed text-white/85"><code ref={line} className="font-mono text-[11.5px] text-white sm:text-[13px]">{INSTALL}</code>
      <p role="status">{state === "copied" ? "Now paste it into Terminal and press return." : state === "failed" ? "Press command-C to copy it, then paste it into Terminal." : "For Macs with Apple silicon, macOS 12 or newer."}</p></div>
  </div>;
}
