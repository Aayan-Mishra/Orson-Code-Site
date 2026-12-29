"use client";
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/utils";

export interface Say { do: "tab" | "look"; tab?: string; look?: string; theme?: string }
/** The real interface of the app, playing a scene. It starts when somebody gets there, and lets the page scroll past until they click it. */
export function Live({ scene, only, width, small = width, label, still, className, frame, again = 0, seen = 0.25, onDone, use = true }: {
  scene: string; /** Shows just this part of the window. */ only?: string; /** How wide the app thinks it is, and that on a phone. */ width: number; small?: number; label: string; still?: ReactNode;
  className?: string; frame?: Ref<HTMLIFrameElement>; /** Another number plays it again. */ again?: number; /** How much of it has to be on screen before it starts. */ seen?: number; onDone?: () => void; use?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null), own = useRef<HTMLIFrameElement>(null);
  const [near_, setNear] = useState(false), [ready, setReady] = useState(-1), [using, setUsing] = useState(false), [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const b = box.current!, see = new ResizeObserver(() => setSize({ w: b.clientWidth, h: b.clientHeight })), watch = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); watch.disconnect(); } }, { threshold: seen });
    const begin = () => watch.observe(b);
    // Not while the agents are still putting it in its place.
    if (document.documentElement.dataset.build === "on") addEventListener("orson:built", begin, { once: true }); else begin();
    see.observe(b);
    return () => { see.disconnect(); watch.disconnect(); removeEventListener("orson:built", begin); };
  }, [seen]);
  useEffect(() => {
    const hear = (e: MessageEvent<{ orson?: string }>) => {
      if (e.origin !== location.origin || !own.current || e.source !== own.current.contentWindow) return;
      if (e.data.orson === "ready") setReady(again);
      if (e.data.orson === "done") onDone?.();
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, [again, onDone]);
  const app = size.w < 640 ? small : width, scale = size.w / app;
  return <div ref={box} role="group" aria-label={label} className={cn("relative overflow-hidden", className)}>
    {still}
    {near_ && size.w > 0 && <iframe key={again} ref={(el) => { own.current = el; if (typeof frame === "function") frame(el); else if (frame) frame.current = el; }} title={label} tabIndex={using ? 0 : -1}
      src={`/demo/index.html?scene=${scene}${only ? `&only=${only}` : ""}`} className={cn("absolute top-0 left-0 origin-top-left border-0 transition-opacity duration-500", ready === again ? "opacity-100" : "opacity-0", !using && "pointer-events-none")}
      style={{ width: app, height: size.h / scale, transform: `scale(${scale})`, colorScheme: "normal" }} />}
    {use && !using && <button type="button" aria-label="Use this sample of Orson Code" onClick={() => { setUsing(true); own.current?.focus({ preventScroll: true }); }} className="absolute inset-0 size-full cursor-pointer" />}
  </div>;
}
