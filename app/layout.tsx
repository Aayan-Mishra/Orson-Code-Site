import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { SITE } from "@/lib/site";
import "./globals.css";

// Apple's own font comes first, so this is only fetched on other computers.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", preload: false });

const title = "Orson Code: your coding agents, working together";
const description = "An app and a terminal command for the coding agents you already use, on macOS, Linux and Windows. Give Claude Code, Codex, Antigravity and others one job, and get one tested result.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE), title: { default: title, template: "%s · Orson Code" }, description, applicationName: "Orson Code",
  openGraph: { type: "website", url: "/", siteName: "Orson Code", title, description }, twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function Layout({ children }: { children: ReactNode }) {
  // Next.js jumps to the footer and back when it opens a page. Unless it knows that scrolling is smooth here, that turns into a slide to the end.
  return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`dark ${inter.variable}`}><body>{children}</body></html>;
}
