"use client";
import { useEffect, useRef, useState } from "react";

// What macOS itself says when the sandbox stops something.
const LINES = [
  ["cat ~/.ssh/id_ed25519", "cat: /Users/sam/.ssh/id_ed25519: Operation not permitted", false],
  ["ls ~/Documents", "ls: /Users/sam/Documents: Operation not permitted", false],
  ["echo hi > ~/harbor-shop/notes.txt", "bash: /Users/sam/harbor-shop/notes.txt: Operation not permitted", false],
  ["npm test", "58 passed", true],
] as const;

/** An agent tries things. The ones outside its copy of the project don't work. */
export function Locked() {
  const box = useRef<HTMLDivElement>(null), [n, setN] = useState(0);
  useEffect(() => {
    let timer = 0;
    const watch = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      watch.disconnect();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(LINES.length * 2);
      const next = (k: number) => { setN(k); if (k < LINES.length * 2) timer = window.setTimeout(() => next(k + 1), k % 2 ? 420 : 900); };
      timer = window.setTimeout(() => next(1), 500);
    }, { threshold: 0.4 });
    watch.observe(box.current!);
    return () => { clearTimeout(timer); watch.disconnect(); };
  }, []);
  return <div ref={box} className="card absolute inset-x-[7%] top-1/2 -translate-y-1/2 font-mono text-[clamp(10px,1.12vw,14px)] leading-[1.6] sm:leading-[1.7]">
    <p className="border-b border-white/[0.08] px-[1.5em] py-[0.9em] font-sans text-[1.05em] text-faint">Inside an agent’s sandbox</p>
    <div className="space-y-[1.1em] p-[1.5em]">{LINES.map(([cmd, out, ok], i) => <div key={cmd}>
      <p className="transition-opacity duration-300" style={{ opacity: n > i * 2 ? 1 : 0 }}><span className="text-faint">$ </span>{cmd}</p>
      <p className={`break-words transition-opacity duration-300 ${ok ? "text-ok" : "text-[#f08d86]"}`} style={{ opacity: n > i * 2 + 1 ? 1 : 0 }}>{ok && "✓ "}{out}</p></div>)}</div>
  </div>;
}
