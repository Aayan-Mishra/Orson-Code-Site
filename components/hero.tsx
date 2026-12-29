"use client";
import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { Lights } from "@/components/bits";
import { Live } from "@/components/live";

/** The app, given a job to do as soon as the page opens. */
export function Demo() {
  const [run, setRun] = useState(0), [over, setOver] = useState(false), done = useCallback(() => setOver(true), []), frame = useRef<HTMLDivElement>(null);
  const again = () => {
    setOver(false); setRun((n) => n + 1);
    // All of it, right under the bar.
    frame.current!.scrollIntoView();
  };
  return <div className="rise">
    <div ref={frame} data-part="window" className="frame relative -scroll-mt-[36px]">
      <Live scene="team" width={1280} small={430} seen={0.45} again={run} onDone={done} label="Orson Code, with four agents working on one job together" className="aspect-[2/3] rounded-[inherit] sm:aspect-[1280/800]"
        still={<><Image src="/app/start.webp" alt="" width={2560} height={1600} preload className="hidden size-full sm:block" /><Image src="/app/start-small.webp" alt="" width={860} height={1290} className="size-full sm:hidden" /></>} />
      <Lights />
    </div>
    <div data-part="note" className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-center text-[15px] text-dim">
      <p>This is the real interface with a sample job, sped up. Go ahead, try it.</p>
      <button type="button" onClick={again} className={`pill h-10! px-4.5! text-[15px]! ${over ? "bg-white text-black hover:bg-white/88" : "bg-white/12 text-ink hover:bg-white/20"}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[15px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.700L3 8" /><path d="M3 3v5h5" /></svg>Play again</button>
    </div>
  </div>;
}
