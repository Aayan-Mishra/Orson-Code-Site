"use client";
import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSystem } from "@/components/copy";
import type { GROUPS } from "@/lib/docs";
import { cn } from "@/lib/utils";

/** Every topic, with the one you're reading marked. Beside the text on a big screen, folded away above it on a small one. */
export function Contents({ groups }: { groups: typeof GROUPS }) {
  const [here, setHere] = useState(""), side = useRef<HTMLElement>(null), fold = useRef<HTMLDetailsElement>(null), topics = groups.flatMap((g) => g.topics);
  useEffect(() => {
    const ids = groups.flatMap((g) => g.topics.map((t) => t.id)); let frame = 0;
    const see = () => {
      frame = 0;
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      setHere(end ? ids.at(-1)! : ids.findLast((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < Math.max(270, innerHeight * 0.3)) ?? "");
    };
    const later = () => { frame ||= requestAnimationFrame(see); };
    see(); addEventListener("scroll", later, { passive: true }); addEventListener("resize", later);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", later); removeEventListener("resize", later); };
  }, [groups]);
  // Keeps the marked one in sight when the list is taller than the screen.
  useEffect(() => {
    const box = side.current, on = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !on) return;
    const a = box.getBoundingClientRect(), b = on.getBoundingClientRect();
    if (b.top < a.top + 40) box.scrollBy({ top: b.top - a.top - 40 }); else if (b.bottom > a.bottom - 40) box.scrollBy({ top: b.bottom - a.bottom + 40 });
  }, [here]);
  // A list that's open covers the text, so it closes the way menus do.
  useEffect(() => {
    const f = fold.current!, away = (e: PointerEvent) => { if (!f.contains(e.target as Node)) f.open = false; }, esc = (e: KeyboardEvent) => { if (e.key === "Escape" && f.open) { f.open = false; f.querySelector("summary")!.focus(); } };
    addEventListener("pointerdown", away); addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", esc); };
  }, []);
  const list = (small: boolean) => groups.map((g) => <div key={g.title} className="mb-7 last:mb-0"><p className="mb-2 text-[13px] text-faint">{g.title}</p>
    <ul className={cn(!small && "border-l border-line")}>{g.topics.map((t) => <li key={t.id}><a href={`#${t.id}`} aria-current={here === t.id ? "true" : undefined} onClick={() => { if (small) fold.current!.open = false; }}
      className={cn("relative block text-dim transition-colors hover:text-ink aria-[current]:text-ink", small ? "py-2.5" : "py-[5px] pl-4")}>{t.title}
      {!small && here === t.id && <motion.span layoutId="topic" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 40 }} className="absolute inset-y-[3px] -left-px w-px bg-white" />}</a></li>)}</ul></div>);
  return <>
    <nav ref={side} aria-label="Docs" className="sticky top-[68px] hidden max-h-[calc(100svh-68px)] self-start overflow-y-auto overscroll-contain py-10 text-[15px] [scrollbar-width:none] lg:block">{list(false)}</nav>
    <details ref={fold} className="group sticky top-[68px] z-30 -mx-[clamp(20px,2.6vw,32px)] border-y border-line bg-black/90 text-[16px] backdrop-blur-xl lg:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2.5 px-[clamp(20px,2.6vw,32px)] py-3.5 -outline-offset-4! [&::-webkit-details-marker]:hidden"><span className="sr-only">Topics, now at </span><span className="truncate">{topics.find((t) => t.id === here)?.title ?? "All topics"}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-auto size-[18px] flex-none text-faint transition-transform duration-200 group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg></summary>
      <nav aria-label="Docs" className="max-h-[min(70svh,560px)] overflow-y-auto overscroll-contain border-t border-line px-[clamp(20px,2.6vw,32px)] py-6">{list(true)}</nav>
    </details>
  </>;
}

/** Something to type or paste, with a button that copies it. */
export function Code({ children, where }: { children: string; /** Which program it's for, if that isn't clear. */ where?: string }) {
  const [state, setState] = useState<"" | "copied" | "failed">(""), timer = useRef(0), text = useRef<HTMLElement>(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(children); setState("copied"); } catch { if (text.current) getSelection()?.selectAllChildren(text.current); setState("failed"); }
    clearTimeout(timer.current); timer.current = window.setTimeout(() => setState(""), 2500);
  };
  const says = state === "copied" ? "Copied" : state === "failed" ? "Selected" : "Copy";
  return <div className="my-5 flex items-start rounded-[12px] bg-[#111113] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]">
    <div className="min-w-0 flex-1 py-3.5 pl-4">{where && <span className="mb-1.5 block text-[13px] text-faint">{where}</span>}
      <pre tabIndex={0} aria-label={where ? `Command for ${where}` : "Command"} className="overflow-x-auto pr-4 font-mono text-[13px] leading-[1.8] text-ink -outline-offset-2! [scrollbar-width:thin]"><code ref={text}>{children}</code></pre></div>
    <button type="button" onClick={() => void copy()} className="m-2 h-8 min-w-[74px] flex-none rounded-[8px] px-3 text-[13px] text-dim transition-colors hover:bg-white/8 hover:text-ink"><span aria-live="polite">{says}</span></button>
  </div>;
}

/** Keys to press together. The first one depends on the computer you're on. */
export function Keys({ children, mod = false }: { children: string; mod?: boolean }) {
  const mac = useSystem() === "mac";
  return <span className="inline-flex gap-1 align-baseline whitespace-nowrap">{mod && <Key>{mac ? <><span aria-hidden="true">⌘</span><span className="sr-only">Command</span></> : "Ctrl"}</Key>}<Key>{children}</Key></span>;
}
const Key = ({ children }: { children: ReactNode }) => <kbd className="inline-flex h-[1.55em] min-w-[1.55em] items-center justify-center rounded-[5px] bg-white/10 px-[0.4em] font-sans text-[0.86em] leading-none text-ink">{children}</kbd>;

/** A piece of the real app, and a narrower one for phones. Both come from shots/take.mjs. */
export function Shot({ name, size, small, alt, children, look, wide = false }: { name: string; size: [number, number]; small: [number, number]; alt: string; children?: ReactNode; /** Which sky it lies on. */ look: string; wide?: boolean }) {
  return <figure className={cn("my-8", wide && "xl:-mr-[clamp(0px,8vw,130px)]")}>
    <div className="relative isolate flex justify-center overflow-hidden rounded-[clamp(14px,1.6vw,20px)] px-[clamp(16px,5.5%,48px)] py-[clamp(22px,6.5%,52px)]"><Image src={`/sky/${look}.webp`} alt="" fill sizes="860px" className="-z-10 object-cover" />
      <Image src={`/app/docs-${name}.webp`} alt={alt} width={size[0]} height={size[1]} className={cn("hidden h-auto w-full drop-shadow-[0_24px_40px_rgb(0_0_0/0.45)] sm:block", wide && "rounded-[10px]")} style={{ maxWidth: size[0] }} />
      <Image src={`/app/docs-${name}-small.webp`} alt={alt} width={small[0]} height={small[1]} className="h-auto w-full max-w-[384px] drop-shadow-[0_18px_30px_rgb(0_0_0/0.45)] sm:hidden" /></div>
    {children && <figcaption className="mt-3 text-[14px] text-faint">{children}</figcaption>}
  </figure>;
}
