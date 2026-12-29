import type { CSSProperties } from "react";
import { Logo } from "@/components/bits";
import { CREW, type Agent } from "@/lib/crew";

const ARROW = "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z";
export const Arrow = ({ agent, size = 26 }: { agent: Agent; size?: number | string }) => <svg style={{ width: size, height: size }} className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d={ARROW} fill={CREW[agent].body} stroke={CREW[agent].edge} strokeWidth="1.7" strokeLinejoin="round" /></svg>;
export function Tag({ agent, logo = 13 }: { agent: Agent; logo?: number | string }) {
  const p = CREW[agent];
  // OpenCode's brand rules want its logo bigger than fits here.
  return <span className="tag" style={{ background: p.tag, color: p.ink, boxShadow: p.line && `inset 0 0 0 1px ${p.line}`, paddingLeft: agent === "opencode" ? "0.7em" : "0.54em" }}>
    {agent !== "opencode" && <span className="inline-flex" style={{ color: p.logo }}><Logo of={agent} size={logo} /></span>}{p.name}</span>;
}
/** One agent at work on this page: its arrow and name, and the box around what it's making. */
export const Cursor = ({ agent, does = "" }: { agent: Agent; does?: string }) => <div data-agent={agent} className="agent" style={{ "--glow": CREW[agent].glow, opacity: 0 } as CSSProperties}>
  <span data-box /><span data-arrow><Arrow agent={agent} /><span className="who"><Tag agent={agent} /><span data-says className="says">{does}</span></span></span></div>;
