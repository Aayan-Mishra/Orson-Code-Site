"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";

// In the order they come on the page. Install has its own button, so there's nothing to mark once you're there.
const PARTS = [["teams", "Teamwork"], ["apps", "Computer use"], ["window", "The window"], ["terminal", "Terminal"], ["safety", "Safety"], ["install", ""]] as const;

/** Where to go on the page, with a line under where you are. */
export function Links() {
  const [here, setHere] = useState("");
  useEffect(() => {
    let frame = 0;
    const see = () => { frame = 0; setHere(PARTS.findLast(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.45)?.[0] ?? ""); };
    const later = () => { frame ||= requestAnimationFrame(see); };
    see(); addEventListener("scroll", later, { passive: true }); addEventListener("resize", later);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", later); removeEventListener("resize", later); };
  }, []);
  return PARTS.filter(([, name]) => name).map(([id, name]) => <Link key={id} href={`/#${id}`} aria-current={here === id || undefined} className="relative hidden py-1.5 transition-colors hover:text-white aria-[current]:text-white md:block">{name}
    {here === id && <motion.span layoutId="here" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 38 }} className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-white" />}</Link>);
}
