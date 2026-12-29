import { VERSION } from "@/lib/site";

export interface Topic { id: string; title: string; /** The first version that has it. */ since?: string }
/** What the docs cover, in order. The words for each are in app/docs/page.tsx. */
const ALL: { title: string; topics: Topic[] }[] = [
  { title: "Get started", topics: [{ id: "install", title: "Install Orson" }, { id: "agents", title: "Set up your agents" }, { id: "first", title: "Start your first thread" }] },
  { title: "Get better results", topics: [{ id: "asking", title: "Write a request that works" }, { id: "tests", title: "Let your tests do the checking" }, { id: "models", title: "Choose an agent and a model" }, { id: "teams", title: "Use a team" }, { id: "working", title: "While they work" }] },
  { title: "Use the result", topics: [{ id: "review", title: "Check the changes" }, { id: "finish", title: "Put them in your project" }] },
  { title: "Go further", topics: [{ id: "apps", title: "Let agents use your apps" }, { id: "memory", title: "Let agents remember", since: "0.4.0" }, { id: "local", title: "Run models on your computer" }, { id: "terminal", title: "Work from the terminal" }, { id: "custom", title: "Add your own agent" }] },
  { title: "Look it up", topics: [{ id: "safety", title: "What agents can reach" }, { id: "project", title: "Project settings" }, { id: "keys", title: "Shortcuts" }, { id: "systems", title: "What works where" }, { id: "fixes", title: "When something goes wrong" }, { id: "files", title: "Where things are" }] },
];
const older = (a: string, b: string) => { const [x, y] = [a, b].map((v) => v.split(".").map(Number)); for (let i = 0; i < 3; i++) if (x![i] !== y![i]) return x![i]! < y![i]!; return false; };
/** Whether people can get this yet. */
export const out = (since?: string) => !since || !older(VERSION, since);
/** What to show. While working on the site that includes what isn't out yet, with a note. */
export const shown = (since?: string) => out(since) || process.env.NODE_ENV === "development";
export const GROUPS = ALL.map((g) => ({ ...g, topics: g.topics.filter((t) => shown(t.since)) }));
