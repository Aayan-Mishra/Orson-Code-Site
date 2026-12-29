// Text Reveal by Dillion Verma (Magic UI). MIT License, Copyright (c) Magic UI.
// https://21st.dev/@dillionverma/components/text-reveal
// Changed here: the size of the text, how much room it takes, and screen readers hear each word once.
"use client"

import {
  useRef,
  type ComponentPropsWithoutRef,
  type FC,
  type ReactNode,
} from "react"
import { motion, MotionValue, useScroll, useTransform } from "motion/react"

import { cn } from "@/lib/utils"

export interface TextRevealProps extends ComponentPropsWithoutRef<"div"> {
  /** Text to reveal as the user scrolls. */
  children: string
}

export const TextReveal: FC<TextRevealProps> = ({ children, className }) => {
  const sectionRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.62", "end 0.94"],
  })

  if (typeof children !== "string") {
    throw new Error("TextReveal: children must be a string")
  }

  const words = children.split(" ")

  return (
    <div ref={sectionRef} className={cn("relative z-0 h-[150svh]", className)}>
      <div
        className={
          "sticky top-[18svh] mx-auto flex h-[64svh] w-full max-w-[1180px] items-center px-6"
        }
      >
        <span
          className={
            "flex flex-wrap text-[clamp(1.75rem,4.6vw,3.9rem)] leading-[1.14] font-medium tracking-[-0.04em] text-white/20"
          }
        >
          {words.map((word, i) => {
            const start = i / words.length
            const end = start + 1 / words.length
            return (
              <Word key={i} progress={scrollYProgress} range={[start, end]}>
                {word}
              </Word>
            )
          })}
        </span>
      </div>
    </div>
  )
}

interface WordProps {
  children: ReactNode
  progress: MotionValue<number>
  range: [number, number]
}

const Word: FC<WordProps> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0, 1])
  return (
    <span className="relative mr-[0.24em]">
      <span aria-hidden="true" className="absolute">{children}</span>
      <motion.span
        style={{ opacity: opacity }}
        className={"text-[#ededed]"}
      >
        {children}
      </motion.span>
    </span>
  )
}
