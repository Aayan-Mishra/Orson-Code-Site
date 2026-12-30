"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentProps } from "react";

// In the order they come on the page. Install has its own button, so there's nothing to mark once you're there.
const PARTS = [["teams", "Teamwork"], ["apps", "Computer use"], ["window", "The window"], ["terminal", "Terminal"], ["safety", "Safety"], ["install", ""]] as const;

const Line = () => <motion.span layoutId="here" aria-hidden="true" transition={{ type: "spring", stiffness: 420, damping: 38 }} className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-white" />;
const LINK = "relative py-1.5 transition-colors hover:text-white aria-[current]:text-white";

/** A link to a part of the home page. It also works when the address already says that part and you've scrolled away from it. */
export const To = ({ part, ...rest }: { part: string } & Omit<ComponentProps<typeof Link>, "href">) =>
  <Link href={`/#${part}`} onClick={() => { if (location.pathname === "/" && location.hash === `#${part}`) document.getElementById(part)?.scrollIntoView(); }} {...rest} />;

/** Where to go on the page, with a line under where you are. */
export function Links() {
  const [here, setHere] = useState(""), path = usePathname(), docs = path === "/docs";
  useEffect(() => {
    if (path !== "/") { setHere(""); return; }
    let frame = 0;
    const see = () => { frame = 0; setHere(PARTS.findLast(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.45)?.[0] ?? ""); };
    const later = () => { frame ||= requestAnimationFrame(see); };
    see(); addEventListener("scroll", later, { passive: true }); addEventListener("resize", later);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", later); removeEventListener("resize", later); };
  }, [path]);
  return <>{PARTS.filter(([, name]) => name).map(([id, name]) => <To key={id} part={id} aria-current={here === id || undefined} className={`${LINK} hidden min-[920px]:block`}>{name}{here === id && <Line />}</To>)}
    <Link href="/docs" onClick={() => { if (docs) scrollTo({ top: 0 }); }} aria-current={docs ? "page" : undefined} className={LINK}>Docs{docs && <Line />}</Link></>;
}
