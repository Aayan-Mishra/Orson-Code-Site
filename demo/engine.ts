// Answers the interface and tells it what happens, the way the engine does. Nothing leaves this page.
import { setTab } from "../../ui/src/store.ts";
import type { Event, GitTree, Member, Message, Part, Push, Ref, Segment, Settings, Thread } from "../../ui/src/types.ts";
import { scene, SPEED, still } from "./before.ts";
import { ago, CART, cartDiffs, check, ev, filesOf, M, machine, NAMES, others, picks, projects, RETRY, retryDiff, seg, standings, thread, turn, WHOLE } from "./data.ts";

let tell: (p: Push) => void = () => {};
export const listen = (on: (p: Push) => void) => { tell = on; };
export const push = (p: Push) => tell(p);
const threads = new Map<string, Thread>(), events = new Map<string, Event[]>(), diffs = new Map<string, string>();
const read = (k: string) => JSON.parse(localStorage.getItem(`orson.${k}`) ?? "null");
let settings: Settings = { theme: read("theme"), look: read("look"), wrap: false, agent: null, auto: {}, access: "write", atOnce: null, tellDone: true, tellStuck: true, apps: false, appRules: {}, pace: "even" };

export const send = (t: Thread) => { t.updatedAt = Date.now(); threads.set(t.id, t); push({ type: "thread", thread: t }); };
const say = (e: Event) => { events.set(e.threadId, [...(events.get(e.threadId) ?? []), e]); push({ type: "event", event: e }); };
/** The page in the browser panel looks at this. */
const keepCart = () => { document.documentElement.dataset.cart = "kept"; };
let running = 0;
/** The finished thread is there at once. What comes after it takes its time again. */
let hurry = still || scene === "window" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise<void>((r) => hurry ? r() : void setTimeout(r, ms));
/** Text arrives a few words at a time. */
async function write(id: string, text: string, run: number, ms = 26) {
  if (!hurry) for (const w of text.match(/\S+\s*/g) ?? []) { if (run !== running) return; push({ type: "delta", threadId: id, text: w }); await wait(ms); }
  if (run === running) say(ev(id, "text", null, text));
}
class Over extends Error {}
/** Runs a job until it's done or somebody stops it. */
function play(job: (go: (ms: number) => Promise<void>, run: number) => Promise<void>) {
  const run = ++running;
  void job(async (ms) => { await wait(ms); if (run !== running) throw new Over(); }, run).catch((e) => { if (!(e instanceof Over)) throw e; });
}
const done = (t: Thread, x: Partial<Thread["turns"][number]> = {}) => { const now = Date.now(); Object.assign(t.turns[0]!, { endedAt: now, outcome: "done", passed: true, after: "b", files: t.files, segments: close(t.turns[0]!.segments), ...x }); t.status = "idle"; t.commit ??= "c0"; t.seenAt = now + 1e6; send(t); };
const close = (l: Segment[], ok: boolean | null = null) => { const s = l.at(-1); if (s && s.end === null) { s.end = Date.now(); s.ok = ok; } return l; };
const next = (t: Thread, phase: Segment["phase"], ok: boolean | null = null, attempt = 1) => { const l = t.turns[0]!.segments; close(l, ok); l.push(seg(phase, Date.now(), null, null, attempt)); t.turns[0]!.attempts = attempt; };

/** Four agents on one job. */
function team(id: string, prompt: string) {
  const now = Date.now(), t = thread(id, "p1", "Keep carts between visits", M.claude, NAMES.claude!, now, { status: "planning", team: [M.codex, M.antigravity, M.opencode], createdAt: now });
  t.turns = [turn(prompt, M.claude, NAMES.claude!, now, null, { segments: [seg("plan", now)] })];
  threads.set(id, t); events.set(id, [ev(id, "user", null, prompt)]); diffs.set(id, "");
  const x = t.turns[0]!;
  play(async (go, run) => {
    await go(700); say(ev(id, "tool", "Search · session.cart")); await go(500); say(ev(id, "tool", "Read · src/carts/routes.ts")); await go(500); say(ev(id, "tool", "Read · app/cart/page.tsx")); await go(400);
    await write(id, "Three parts that can happen at the same time. Codex saves carts on the server, Antigravity brings them back on sign-in, and OpenCode shows the saved cart on the page.", run);
    await go(350);
    const kids = (["a", "b", "c"] as const).map((k, i) => {
      const m = [M.codex, M.antigravity, M.opencode][i]!, at = Date.now(), p = thread(`${id}-${k}`, "p1", WHOLE[k], m, NAMES[m.agent]!, at, { partOf: id, status: "working", createdAt: at });
      p.turns = [turn(WHOLE[k], m, NAMES[m.agent]!, at, null, { segments: [seg("work", at)] })]; diffs.set(p.id, cartDiffs[k]); events.set(p.id, [ev(p.id, "tool", ["Read · src/db.ts", "Read · src/session/sign-in.ts", "Read · app/cart/page.tsx"][i]!)]);
      return p;
    }) as [Thread, Thread, Thread], [a, b, c] = kids;
    next(t, "team"); t.status = "team"; kids.forEach(send);
    // The shop runs from the start, and its cart changes when the part that shows it is in.
    setTab(id, { url: "http://localhost:3000/cart" });
    x.parts = kids.map((p): Part => ({ id: p.id, job: p.title, needs: [], state: "working", error: null, handled: 0, clashes: 0, clashing: [] })); send(t);
    const peer = (from: Thread | null, to: Thread, text: string) => say(ev(id, "peer", `${from?.agentName ?? NAMES.claude} to ${to.agentName}`, text));
    const test = (p: Thread, attempt = 1) => { p.files = filesOf(diffs.get(p.id)!); next(p, "check", null, attempt); p.status = "checking"; send(p); };
    const back = (p: Thread) => { say(ev(p.id, "check", "npm test", "1 failed", false)); next(p, "work", false, 2); p.status = "working"; send(p); };
    const land = (p: Thread, n: number) => {
      say(ev(p.id, "check", "npm test", "41 passed", true)); close(p.turns[0]!.segments, true); done(p);
      x.parts[n]!.state = "joined"; t.joins = [...t.joins, [p.id, "c"]]; diffs.set(id, diffs.get(id)! + diffs.get(p.id)!); t.files = filesOf(diffs.get(id)!); t.commit = `c${n + 1}`;
      say(ev(id, "join", p.title, "", true)); send(t);
    };
    await go(1700); say(ev(a.id, "tool", "Edit · src/carts/store.ts")); say(ev(c.id, "tool", "Edit · app/cart/page.tsx"));
    await go(900); peer(a, b, "Carts belong to a person now, not a browser. Call `openCart(user)` once somebody has signed in.");
    await go(1500); test(a); say(ev(b.id, "tool", "Edit · src/session/sign-in.ts"));
    await go(1300); land(a, 0);
    await go(900); peer(c, a, "What does `openCart` give me when a cart is too old?");
    await go(1100); peer(a, c, "An empty list, so your empty page covers it.");
    await go(700); test(b); say(ev(c.id, "tool", "Write · app/cart/empty.tsx"));
    await go(900); test(c); await go(700); land(b, 1); await go(500); back(c); await go(1500); say(ev(c.id, "tool", "Edit · app/cart/empty.tsx")); test(c, 2); await go(1200); land(c, 2); keepCart();
    await go(500); next(t, "check"); t.status = "checking"; send(t);
    await go(1700); say(ev(id, "check", "npm test", "58 passed", true)); close(x.segments, true);
    t.status = "working"; await write(id, "Carts now last 30 days and follow people to every device they sign in to.\n\n- **Server:** a cart belongs to an account, not a browser\n- **Sign-in:** what someone picked before signing in is kept too\n- **Page:** it shows the saved cart, or a friendly empty page", run, 34);
    await go(200); x.tokens = 38_400; done(t); hurry = false; parent.postMessage({ orson: "done" }, location.origin);
  });
  return t;
}

/** One agent whose first try doesn't pass. */
function retry(id: string, prompt: string) {
  const now = Date.now(), t = thread(id, "p1", "Stop double charges on retry", M.claude, NAMES.claude!, now, { status: "working", auto: true, createdAt: now });
  t.turns = [turn(prompt, M.claude, NAMES.claude!, now, null, { auto: { task: "fix", why: picks[0]!.why }, segments: [seg("work", now)] })];
  threads.set(id, t); events.set(id, [ev(id, "user", null, prompt)]); diffs.set(id, "");
  play(async (go, run) => {
    // Shows what it's doing, step by step.
    void wait(1500).then(() => document.querySelector<HTMLElement>(".how button")?.click());
    for (const s of ["Read · src/payments/retry.ts", "Search · idempotencyKey", "Read · src/payments/create.ts", "Edit · src/payments/create.ts", "Edit · src/payments/retry.ts"]) { await go(620); say(ev(id, "tool", s)); }
    await go(900); next(t, "check"); t.status = "checking"; send(t);
    await go(2000); say(ev(id, "check", "npm test", "1 failed", false)); say(ev(id, "retry", null, "Sent the failure back to Claude Code. Try 2 of 3.")); next(t, "work", false, 2); t.status = "working"; send(t);
    await go(1000); say(ev(id, "tool", "Read · test/retry.test.ts")); await go(1100); say(ev(id, "tool", "Edit · test/retry.test.ts"));
    await go(900); next(t, "check", null, 2); t.status = "checking"; send(t);
    await go(2000); say(ev(id, "check", "npm test", "42 passed", true)); close(t.turns[0]!.segments, true);
    await write(id, "Each retry made up a new `idempotencyKey`, so the bank saw every attempt as a separate payment. The key is now created once, saved with the payment and reused.\n\nI added a test that fails the bank twice and expects a single charge.", run, 30);
    diffs.set(id, retryDiff); t.files = filesOf(retryDiff); await go(150); done(t); 
    await go(500); document.querySelector<HTMLElement>(".how button")?.click(); parent.postMessage({ orson: "done" }, location.origin);
  });
  return t;
}

/** For anything a visitor asks themself. */
function visitor(t: Thread, text: string) {
  const id = t.id, x = t.turns.at(-1)!;
  play(async (go, run) => {
    await go(1400); await write(id, `This is only a sample in your browser, so nobody is really working on “${text.length > 80 ? `${text.slice(0, 80)}…` : text}”.\n\nInstall Orson Code and your own agents will.`, run, 40);
    Object.assign(x, { endedAt: Date.now(), outcome: "done", segments: close(x.segments), passed: null }); t.status = "idle"; t.seenAt = Date.now() + 1e6; send(t);
  });
}
const begin = (a: { message: Message; project: string }) => {
  const { text } = a.message;
  if (text === CART && a.message.team?.length) return team("t-team", text);
  if (text === RETRY) return retry("t-retry", text);
  const now = Date.now(), m: Member = a.message.agent === "auto" ? M.claude : a.message, t = thread(`t-${now}`, a.project, text.slice(0, 48), m, NAMES[m.agent] ?? m.agent, now, { status: "working", createdAt: now });
  t.turns = [turn(text, m, NAMES[m.agent] ?? m.agent, now, null, { segments: [seg("work", now)], before: null })];
  threads.set(t.id, t); events.set(t.id, [ev(t.id, "user", null, text)]); visitor(t, text);
  return t;
};
const only = (what: string) => { throw new Error(`${what} That needs the real app.`); };
const get = (id: string) => threads.get(id)!;
type Args = { thread: string; commit: string; project: string; message: Message; turn: number | null; settings: Settings; archived: boolean; title: string; id: string; data: string };
/** What the shop's own history looks like: newest first, with who came before by how many rows down. */
const HISTORY: [subject: string, author: string, hours: number, before: number[], refs?: Ref[]][] = [
  ["Merge the new search page", "Ada Park", 3, [2, 3], [{ kind: "head", name: "main" }, { kind: "remote", name: "origin/main" }]], ["Keep the retry key with the payment", "Sam Rivera", 5, [1], [{ kind: "branch", name: "payments/one-charge" }]],
  ["Show prices with tax", "Ada Park", 8, [2]], ["Load search results as you type", "Sam Rivera", 20, [1], [{ kind: "remote", name: "origin/search" }]], ["Merge saved addresses", "Ada Park", 26, [2, 1], [{ kind: "tag", name: "v2.4" }]],
  ["Remember the last address", "Lena Osei", 30, [2]], ["Sort orders by date", "Ada Park", 46, [2]], ["Save more than one address", "Lena Osei", 50, [1]], ["Move sign-in to its own folder", "Ada Park", 71, [1]], ["Start with a shop that sells one thing", "Ada Park", 96, []],
];
const idOf = (i: number) => [...`${i}`].reduce((h, c) => h * 33 + c.charCodeAt(0), 7919 * (i + 3)).toString(16).padStart(7, "a").repeat(8).slice(0, 40);
const tree: GitTree = { head: idOf(0), more: false, commits: HISTORY.map(([subject, author, hours, before, refs = []], i) => ({ id: idOf(i), parents: before.map((n) => idOf(i + n)), at: Date.now() - hours * 3_600_000, author, subject, refs })) };
const answers: Record<string, (a: Args) => unknown> = {
  state: () => ({ projects, threads: [...threads.values()], machine, settings, room: { suits: 3, most: 8 }, setups: [] }),
  events: (a) => events.get(a.thread) ?? [], diff: (a) => diffs.get(a.thread) ?? "", standings: (a) => a.project === "p1" ? standings : [], picks: () => picks,
  files: () => ["src/carts/store.ts", "src/carts/routes.ts", "src/session/sign-in.ts", "src/payments/create.ts", "src/payments/retry.ts", "app/cart/page.tsx", "test/retry.test.ts", "package.json"],
  tree: () => tree, show: (a) => { const c = tree.commits.find((x) => x.id === a.commit), t = [...threads.values()].find((x) => x.commit && c?.refs.some((r) => r.name === x.branch)); return { message: c?.subject ?? "", diff: c?.id === tree.commits[1]!.id ? retryDiff : t ? diffs.get(t.id) ?? "" : "", big: false }; },
  desk: () => ({ able: { possible: true, press: true, see: true } }),
  checkout: () => ({ branch: "main", dirty: false, remote: false }), sites: () => ({ running: [{ port: 3000, program: "node", folder: "harbor-shop", own: true }], start: "npm run dev", on: true }),
  newThread: (a) => begin(a), send: (a) => {
    const t = get(a.thread), m = a.message, now = Date.now(), n = t.turns.length + 1;
    if (t.status !== "idle") { t.queue = [...t.queue, m]; send(t); return; }
    t.turns = [...t.turns, { ...turn(m.text, t, t.agentName, now, null, { segments: [seg("work", now)], before: null }), n }]; t.status = "working"; send(t); visitor(t, m.text);
  },
  stop: (a) => { running++; for (const t of threads.values()) if (t.status !== "idle" && (t.id === a.thread || t.partOf === a.thread)) { const x = t.turns.at(-1)!; x.parts.forEach((p) => { if (p.state === "working") p.state = "stopped"; }); Object.assign(x, { endedAt: Date.now(), outcome: "stopped", segments: close(x.segments) }); t.status = "idle"; send(t); } return []; },
  apply: (a) => { const t = get(a.thread); t.applied = t.commit; send(t); }, undo: (a) => { const t = get(a.thread), x = t.turns.at(-1); if (x) x.undone = true; t.files = []; diffs.set(t.id, ""); t.commit = "undone"; send(t); },
  seen: (a) => { const t = get(a.thread); t.seenAt = Date.now(); push({ type: "thread", thread: t }); },
  rename: (a) => { const t = get(a.thread); t.title = a.title; send(t); }, archive: (a) => { const t = get(a.thread); t.archived = a.archived; send(t); }, delete: (a) => { threads.delete(a.thread); push({ type: "threadDeleted", id: a.thread }); },
  changeSettings: (a) => { settings = a.settings; push({ type: "settings", settings }); }, unqueue: (a) => { const t = get(a.thread); t.queue = []; send(t); },
  commit: () => only("There’s no Git here."), push: () => only("There’s no Git here."), setUp: () => only("A web page can’t install anything."), pullModel: () => only("A web page can’t download models."), saveAgent: () => only("A web page can’t run agents."), addProject: () => only("A web page can’t open your folders."), serve: () => only("There’s no project here."),
  termOpen: (a) => { void shell(a.id, threads.get(a.thread)); }, termWrite: () => null,
};
export async function answer(method: string, args: Args) { return (await answers[method]?.(args)) ?? null; }

/** What the terminal beside a thread shows. */
async function shell(id: string, t?: Thread) {
  const out = (data: string) => push({ type: "term", id, data }), at = "\x1b[90mharbor-shop\x1b[0m $ ";
  await wait(250); out(at);
  const type = async (s: string) => { await wait(500); for (const c of s) { out(c); await wait(34); } await wait(250); out("\r\n"); };
  const files = [...(t?.files ?? [])].sort((a, b) => a.path < b.path ? -1 : 1);
  await type("git status --short"); out(files.map((f) => `\x1b[32m${f.status}\x1b[0m  ${f.path}\r\n`).join("") + at);
  // The rest is what the shop's tests print.
  if (id && t && !t.id.startsWith("t-team")) return;
  await type("npm test"); await wait(700);
  for (const [f, n] of [["carts/store", 14], ["carts/routes", 9], ["session/sign-in", 17], ["cart/page", 18]]) { out(` \x1b[32m✓\x1b[0m test/${f}.test.ts \x1b[90m(${n} tests)\x1b[0m\r\n`); await wait(220); }
  out(`\r\n \x1b[90mTests\x1b[0m  \x1b[32m58 passed\x1b[0m\r\n\r\n${at}`);
}

for (const { t, events: e, diff } of others()) { threads.set(t.id, t); events.set(t.id, e); diffs.set(t.id, diff); }
/** Puts a thread there with all of its work already done. */
export const start = (what: "team" | "retry") => what === "team" ? team("t-team", CART) : retry("t-retry", RETRY);
export const stopAll = () => { running++; };
export { ago, check, scene, SPEED };
