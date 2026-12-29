/** The agents that build the page. The same cursors as in the app: one arrow, and colors from each maker's own branding. */
export interface Paint { name: string; tag: string; body: string; edge: string; ink: string; /** For lines on black, where some tags are too dark. */ glow: string; line?: string; logo?: string }
const paint = (name: string, tag: string, more: Partial<Paint> = {}): Paint => ({ name, tag, body: tag, edge: "rgb(0 0 0 / 0.55)", ink: "#101010", glow: tag, ...more });
export const CREW = {
  claude: paint("Claude Code", "#ff8e6e"), codex: paint("Codex", "#74adff"), antigravity: paint("Antigravity", "#4fd6b4"),
  grok: paint("Grok Build", "#050505", { edge: "#fff", ink: "#fff", glow: "#fff", line: "rgb(255 255 255 / 0.3)" }),
  muse: paint("Muse Code", "#fff", { edge: "#0064e8", line: "rgb(0 100 232 / 0.35)", logo: "#0064e8" }),
  opencode: paint("OpenCode", "#c9ccd1"), devin: paint("Devin", "#317cff", { body: "#101116", edge: "#317cff", glow: "#7faeff" }),
  hermes: paint("Hermes", "#0000f2", { edge: "#fff", ink: "#fff", glow: "#9a9aff", line: "rgb(255 255 255 / 0.3)" }),
  ollama: paint("Local model", "#f2c04c"),
} as const satisfies Record<string, Paint>;
export type Agent = keyof typeof CREW;

/** How an agent makes something: sets words in their place, types a line, draws a box around it, carries it there, or pulls it up. */
export type How = "text" | "type" | "draw" | "drop" | "pull";
/** Who makes this part of the page as somebody scrolls to it, see components/grow.tsx. `wait` is how many pixels of scrolling later it starts. */
export const by = (agent: Agent, how: How, does = "", wait = 0) => ({ "data-by": agent, "data-how": how, "data-does": does, "data-wait": wait });

/** Runs before the page is drawn, so nobody sees the finished page first. If the rest takes too long to load, the page just shows. */
export const BEFORE = `(function(){try{var d=document.documentElement.dataset,n=performance.getEntriesByType("navigation")[0];if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.grow="on";if(!location.hash&&!(n&&n.type==="back_forward"))d.build="on";setTimeout(function(){if(d.grow==="on"&&!d.growing)d.grow="done";if(d.build==="on"&&!d.at)d.build="done"},2600)}catch(e){}})()`;
