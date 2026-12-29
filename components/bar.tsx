"use client";
import { useEffect, useState, type ReactNode } from "react";

/** Lies on the sky, and turns solid once the page moves under it. */
export function Bar({ children }: { children: ReactNode }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => { const see = () => setSolid(scrollY > 24); see(); addEventListener("scroll", see, { passive: true }); return () => removeEventListener("scroll", see); }, []);
  return <header data-part="nav" className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-300 ${solid ? "bg-black/80 backdrop-blur-xl" : "bg-transparent"}`}>{children}</header>;
}
