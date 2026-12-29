import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Bar } from "@/components/bar";
import { BuildAgain } from "@/components/build";
import { ReadInstaller } from "@/components/copy";
import { Links } from "@/components/links";
import { Sky } from "@/components/sky";
import { by, type Agent } from "@/lib/crew";
import type { SKIES } from "@/lib/sky";
import { cn } from "@/lib/utils";

export const Logo = ({ of, size = 20, className }: { of: string; size?: number | string; className?: string }) =>
  <span aria-hidden="true" className={cn("logo", className)} style={{ width: size, height: size, "--src": `url(/logos/${of}.svg)` } as CSSProperties} />;

/** Orson's mark: a ring that's still open, and the dot that closes it. */
export const Mark = ({ className }: { className?: string }) => <svg viewBox="242 242 540 540" aria-hidden="true" className={className}>
  <defs><linearGradient id="mark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#b9b9bd" /></linearGradient></defs>
  <path d="M 667.6 356.4 A 220 220 0 1 0 732 512" fill="none" stroke="url(#mark)" strokeWidth="92" strokeLinecap="round" /><circle cx="732" cy="512" r="46" fill="#e3a857" />
</svg>;

export const Name = ({ className }: { className?: string }) => <span className={cn("tracking-[-0.02em] text-ink", className)}><b className="font-semibold">Orson</b> <span className="text-white/70">Code</span></span>;

/** The three buttons macOS draws on a window. */
export const Lights = () => ([["0 0 1280 800", "hidden sm:block"], ["0 0 430 645", "sm:hidden"]] as const).map(([box, when]) => <svg key={box} viewBox={box} aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 w-full", when)}>{["#ff5f57", "#febc2e", "#28c840"].map((c, i) => <circle key={c} cx={25 + i * 20} cy={30} r={6} fill={c} />)}</svg>);

/** A close-up on a piece of sky, with a few words beside it. */
export function Feature({ id, title, children, sky, show, who, and, flip = false }: { id?: string; /** Who writes the words, and who makes the picture. */ who: Agent; and: Agent; title: ReactNode; children: ReactNode; sky: keyof typeof SKIES; show: ReactNode; flip?: boolean }) {
  return <section id={id} aria-labelledby={id && `${id}-title`} className={cn("reveal grid items-center gap-x-[clamp(32px,4.5vw,72px)] gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)]", flip && "lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]")}>
    <div className={cn(flip && "lg:order-2")}><h3 id={id && `${id}-title`} {...by(who, "text", "Setting the headline")} className="text-[clamp(1.6rem,2.4vw,2.15rem)] leading-[1.14] font-medium tracking-[-0.03em] text-balance">{title}</h3><div {...by(who, "type", "Writing what it does")} className="mt-4 max-w-[30em] text-dim">{children}</div></div>
    <div {...by(and, "draw", "Making the picture")} className="panel relative"><Sky look={sky} /><div className="absolute inset-0">{show}</div></div>
  </section>;
}

export function Nav() {
  return <Bar><nav aria-label="Main" className="wrap flex h-[68px] items-center gap-5 text-[15px] text-white/80 sm:gap-8">
    <Link href="/" aria-label="Orson Code, home" className="mr-auto flex items-center gap-2.5 text-[17px]"><Mark className="size-[20px]" /><Name /></Link>
    <Links />
    <Link href="/#install" className="pill h-9! bg-white px-4! text-[14px]! text-black hover:bg-white/88">Install</Link>
  </nav></Bar>;
}

export function Footer({ built = false }: { built?: boolean }) {
  return <footer className="bg-black py-14"><div className="wrap flex flex-col gap-x-16 gap-y-8 text-[14px] text-faint md:flex-row md:items-start">
    <span className="flex items-center gap-2.5 text-[16px]"><Mark className="size-[18px]" /><Name /></span>
    <p className="max-w-[58ch] md:mr-auto">Claude Code, Codex, Antigravity, Grok Build, Muse Code, OpenCode, Devin, Hermes Agent and Ollama are names and logos of their owners, who have nothing to do with Orson Code.</p>
    <div className="flex flex-wrap gap-x-7 gap-y-3 whitespace-nowrap">{built && <BuildAgain className="hover:text-ink motion-reduce:hidden" />}<ReadInstaller className="hover:text-ink" /><Link href="/docs" className="hover:text-ink">Docs</Link><Link href="/credits" className="hover:text-ink">Credits</Link></div>
  </div></footer>;
}
