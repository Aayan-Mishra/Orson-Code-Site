"use client";
import { useReducedMotion } from "motion/react";
import { AnimatedSpan, Terminal, TypingAnimation } from "@/components/magicui/terminal";

const line = "text-[13px] leading-[1.75] tracking-normal md:text-[14px]";
const Say = ({ children }: { children: React.ReactNode }) => <AnimatedSpan className={`${line} block`}>{children}</AnimatedSpan>;
const Dim = ({ children }: { children: React.ReactNode }) => <span className="text-faint">{children}</span>;

/** What a conversation with the `orson` command looks like. */
export function Shell() {
  const still = useReducedMotion();
  const type = { duration: still ? 1 : 26, className: `${line} min-h-[1.75em] text-ink` };
  return <Terminal className="h-auto max-h-none w-full max-w-none rounded-2xl border-white/12 bg-[#0d0d0f]/95 font-mono [&_pre]:p-5 [&_pre]:whitespace-pre-wrap md:[&_pre]:p-7 shadow-[0_40px_120px_-30px_#000]">
    <TypingAnimation {...type}>{"~/code/harbor-shop $ orson \"Retries charge people twice. Fix it.\""}</TypingAnimation>
    <Say>&nbsp;</Say>
    <Say><b className="font-semibold">Claude Code</b> <Dim>Opus 5.6 · Auto: passed 9 of 12 first try on bug fixes here</Dim></Say>
    <Say><Dim>Read</Dim> src/payments/retry.ts</Say>
    <Say><Dim>Edit</Dim> src/payments/create.ts</Say>
    <Say><span className="text-no">✗</span> npm test in a VM <Dim>1 failed</Dim></Say>
    <Say><Dim>Edit</Dim> test/retry.test.ts</Say>
    <Say><span className="text-ok">✓</span> npm test in a VM <Dim>42 passed</Dim></Say>
    <Say>&nbsp;</Say>
    <Say>The key is now created once and reused on every retry.</Say>
    <Say>3 files changed <span className="text-ok">+19</span> <span className="text-no">−5</span>  <Dim>3m 43s</Dim></Say>
    <Say>&nbsp;</Say>
    <TypingAnimation {...type}>{"› /apply"}</TypingAnimation>
    <Say><span className="text-ok">✓</span> 3 files are in ~/code/harbor-shop, not committed yet</Say>
  </Terminal>;
}
