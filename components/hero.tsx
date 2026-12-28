"use client";
import Image from "next/image";
import { useCallback, useState } from "react";
import { Lights } from "@/components/bits";
import { Live } from "@/components/live";

/** The app, given a job to do as soon as the page opens. */
export function Demo() {
  const [run, setRun] = useState(0), [over, setOver] = useState(false), done = useCallback(() => setOver(true), []);
  return <div className="rise">
    <div className="frame relative">
      <Live scene="team" width={1280} small={430} near="100px" again={run} onDone={done} label="Orson Code, with four agents working on one job together" className="aspect-[2/3] rounded-[inherit] sm:aspect-[1280/800]"
        still={<><Image src="/app/start.webp" alt="" width={2560} height={1600} preload className="hidden size-full sm:block" /><Image src="/app/start-small.webp" alt="" width={860} height={1290} className="size-full sm:hidden" /></>} />
      <Lights />
    </div>
    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-center text-[14px] text-faint">
      <p>This is the real interface with a sample job, sped up. Go ahead, try it.</p>
      <button type="button" onClick={() => { setOver(false); setRun((n) => n + 1); }} className={`underline decoration-white/25 underline-offset-4 transition-[color,opacity] hover:text-ink ${over ? "" : "opacity-60"}`}>Play again</button>
    </div>
  </div>;
}
