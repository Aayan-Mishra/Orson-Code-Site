"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { paint, SKIES } from "@/lib/sky";
import { cn } from "@/lib/utils";

/** A dawn sky that slowly moves. The picture is there first, and stays if this browser can't paint or its user wants less motion. */
export function Sky({ look = "hero", moving = false, className, first = false }: { look?: keyof typeof SKIES; moving?: boolean; className?: string; first?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (!c || !moving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let draw: ((s: number) => void) | null = null, frame = 0, last = 0, seen = false, shown = 0;
    // It's soft all over, so half the size looks the same and costs a quarter.
    const fit = () => { const w = Math.min(1100, Math.round(c.clientWidth * 0.62)); c.width = w; c.height = Math.max(1, Math.round(w * c.clientHeight / Math.max(1, c.clientWidth))); if (draw) draw(shown + 40); };
    const go = (now: number) => {
      if (!seen) return;
      frame = requestAnimationFrame(go);
      if (now - last < 40) return;
      shown += Math.min(0.1, (now - last) / 1000); last = now; draw!(shown + 40);
      c.style.opacity = "1";
    };
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame); seen = !!e?.isIntersecting && !document.hidden;
      if (seen && !draw) { draw = paint(c, SKIES[look]); fit(); }
      if (seen && draw) { last = performance.now(); frame = requestAnimationFrame(go); }
    });
    const size = new ResizeObserver(fit), lost = () => { seen = false; draw = null; c.style.opacity = "0"; watch.disconnect(); };
    watch.observe(c); size.observe(c); c.addEventListener("webglcontextlost", lost);
    return () => { seen = false; cancelAnimationFrame(frame); watch.disconnect(); size.disconnect(); c.removeEventListener("webglcontextlost", lost); };
  }, [look, moving]);
  return <div aria-hidden="true" className={cn("absolute inset-0 overflow-hidden bg-[#0d1b4e]", className)}>
    <Image src={`/sky/${look}.webp`} alt="" fill preload={first} className="object-cover" />
    {moving && <canvas ref={canvas} className="absolute inset-0 size-full opacity-0 transition-opacity duration-1000" />}
    <div className="grain absolute inset-0" />
  </div>;
}
