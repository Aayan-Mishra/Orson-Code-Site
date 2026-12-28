// A made-up shop and the work done on it. Nobody's real project or results.
import models from "./models.json" with { type: "json" };
import type { AgentInfo, Event, FileStat, Machine, Member, Picked, Project, Segment, Standing, Thread, Turn } from "../../ui/src/types.ts";

const MIN = 60_000;
export const ago = (m: number) => Date.now() - m * MIN;
const project = (id: string, name: string): Project => ({ id, name, path: `/Users/sam/${name}`, checkCmd: "npm test", setupCmd: "", vmImage: "docker.io/library/node:24-slim", vmSetup: "", checkIn: "vm", tries: 3, serveCmd: null, reads: [], createdAt: ago(20_000) });
export const projects = [project("p1", "harbor-shop"), project("p2", "trail-notes")];
export const check = { cmd: "npm test", runIn: "vm" as const, tries: 3 };
export const turn = (prompt: string, m: Member, name: string, start: number, end: number | null, x: Partial<Turn> = {}): Turn => ({ n: 1, prompt, agent: m.agent, agentName: name, model: m.model, access: "write", startedAt: start, endedAt: end, outcome: end ? "done" : null, error: null, attempts: 1, passed: end ? true : null, before: "a", after: end ? "b" : null, files: [], segments: [], undone: false, tokens: 21_300, cost: 0, from: null, parts: [], auto: null, ...x });
export const thread = (id: string, projectId: string, title: string, m: Member, name: string, at: number, x: Partial<Thread> = {}): Thread => ({ id, projectId, title, agent: m.agent, agentName: name, model: m.model, access: "write", place: "worktree", check, base: "a", baseBranch: "main", ready: true, status: "idle", turns: [turn(title, m, name, at - 3 * MIN, at)], queue: [], files: [], flags: [], commit: null, applied: null, branch: null, branched: null, pushed: false, prUrl: null, team: [], auto: false, partOf: null, joins: [], createdAt: at - 3 * MIN, updatedAt: at, seenAt: at + 1, archived: false, ...x });

export const M = { claude: { agent: "claude", model: "claude-opus-5-6" }, codex: { agent: "codex", model: "gpt-6.2-sol" }, antigravity: { agent: "antigravity", model: "gemini-helium-high" }, opencode: { agent: "opencode", model: "opencode/big-pickle" }, grok: { agent: "grok", model: "grok-4.7" }, local: { agent: "local", model: "ollama/bonsai-2:9b" } } satisfies Record<string, Member>;
export const NAMES: Record<string, string> = { claude: "Claude Code", codex: "Codex", antigravity: "Antigravity", opencode: "OpenCode", grok: "Grok Build", local: "Local", muse: "Muse Code", devin: "Devin", hermes: "Hermes Agent" };
/** What the engine really says about these agents' models. */
const agent = (id: keyof typeof models, version: string | null): AgentInfo => ({ id, name: NAMES[id]!, ready: true, reason: null, version, models: models[id].models, about: models[id].about as unknown as AgentInfo["about"], fix: null });
export const machine: Machine = {
  agents: [agent("claude", "2.1.358"), agent("codex", "0.180.0"), agent("antigravity", "1.6.4"), agent("grok", "1.0.116"), agent("muse", "1.5.5"), agent("opencode", "2.6.7"), agent("devin", "3000.18.13"), agent("hermes", "1.1.2"), agent("local", null)],
  vm: { ready: true, isVm: true, name: "Apple container", reason: null, fix: null }, sandbox: { ready: true, reason: null, limits: null },
  local: { ollama: "running", memory: 32e9, models: [{ id: "bonsai-2:9b", server: "ollama", bytes: 3.2e9, fits: true }], catalog: [] },
};
const pick = (task: Picked["task"], m: Member, why: string): Picked => ({ task, agent: m.agent, agentName: NAMES[m.agent]!, model: m.model, why, rule: false });
export const picks = [pick("fix", M.claude, "passed 9 of 12 first try on bug fixes here"), pick("tests", M.codex, "passed 7 of 8 first try on tests here"), pick("interface", M.opencode, "passed 5 of 6 first try on interface work here"), pick("feature", M.claude, "did well for you before"), pick("refactor", M.codex, "did well for you before"), pick("docs", M.antigravity, "did well for you before"), pick("question", M.antigravity, "did well for you before")];
const result = (m: Member, checked: number, firstTry: number, passed: number, s: number): Standing => ({ ...m, agentName: NAMES[m.agent]!, checked, passed, firstTry, medianMs: s * 1000 });
export const standings = [result(M.claude, 12, 9, 12, 196), result(M.codex, 8, 7, 8, 164), result(M.opencode, 6, 5, 6, 131)];

let eid = 0;
export const ev = (threadId: string, kind: Event["kind"], title: string | null, body = "", ok: boolean | null = null, at = Date.now()): Event => ({ id: ++eid, threadId, turn: 1, at, kind, title, body, ok });
export const seg = (phase: Segment["phase"], start: number, end: number | null = null, ok: boolean | null = null, attempt = 1): Segment => ({ phase, attempt, start, end, ok });

/** What `git diff` prints, from lines that start with a space, + or -. */
const hunk = (path: string, from: number, about: string, text: string) => { const l = text.split("\n"), n = (c: string) => l.filter((x) => x[0] !== c).length; return `diff --git a/${path} b/${path}\n--- a/${path}\n+++ b/${path}\n@@ -${from},${n("+")} +${from},${n("-")} @@ ${about}\n${text}\n`; };
const added = (path: string, text: string) => { const l = text.split("\n"); return `diff --git a/${path} b/${path}\nnew file mode 100644\n--- /dev/null\n+++ b/${path}\n@@ -0,0 +1,${l.length} @@\n${l.map((x) => `+${x}`).join("\n")}\n`; };
/** What a diff adds up to. */
export const filesOf = (diff: string): FileStat[] => diff.split(/^diff --git a\//m).slice(1).map((d) => { const l = d.split("\n").slice(4), n = (c: string) => l.filter((x) => x[0] === c && !x.startsWith("+++") && !x.startsWith("---")).length; return { path: d.split(" ")[0]!, status: d.includes("new file") ? "A" : "M", added: n("+"), removed: n("-") }; });

export const RETRY = "Retrying a failed payment sometimes charges the customer twice. Find out why and fix it.";
export const retryDiff = hunk("src/payments/create.ts", 8, "export async function createPayment(order: Order) {", `   const payment = await db.payments.insert({
     orderId: order.id,
     amount: order.total,
-    status: "new",
+    status: "waiting",
+    key: crypto.randomUUID(),
   });
-  return charge(payment);
+  return retry(payment);
 }
 
+/** For payments from before they had a key. */
+export async function savePaymentKey(id: string) {
+  const key = crypto.randomUUID();
+  await db.payments.update(id, { key });
+  return key;
+}`) + hunk("src/payments/retry.ts", 1, "", ` import { bank } from "../bank";
+import { savePaymentKey } from "./create";
 import { wait } from "../time";
 
 export async function retry(payment: Payment) {
+  const key = payment.key ?? await savePaymentKey(payment.id);
   for (let n = 0; n < 3; n++) {
-    const idempotencyKey = crypto.randomUUID();
-    const result = await bank.charge(payment, { idempotencyKey });
+    const result = await bank.charge(payment, { idempotencyKey: key });
     if (result.ok) return settle(payment, result);
-    await wait(1000);
+    await wait(1000 * 2 ** n);
   }
   throw new Error("The bank didn't answer");
 }`) + hunk("test/retry.test.ts", 20, "describe(\"retry\", () => {", `   });
 
+  test("charges once when the bank fails twice", async () => {
+    bank.failNext(2);
+    await retry(payment);
+    expect(bank.charges).toHaveLength(1);
+    expect(new Set(bank.keys).size).toBe(1);
+  });
 });`);

export const CART = "People lose their cart when they come back the next day. Keep it for 30 days, on every device they sign in to.";
/** What each part of the team's work changes. */
export const cartDiffs = {
  a: hunk("src/carts/store.ts", 1, "", ` import { db } from "../db";
 
+const KEEP_DAYS = 30;
+
+/** Carts belong to a person, not a browser. */
+export async function saveCart(user: string, items: Item[]) {
+  const until = addDays(new Date(), KEEP_DAYS);
+  await db.carts.upsert({ user, items, until });
+}
+
+export async function openCart(user: string) {
+  const cart = await db.carts.find({ user });
+  if (!cart || cart.until < new Date()) return [];
+  return cart.items;
+}`) + hunk("src/carts/routes.ts", 6, "", ` routes.get("/cart", signedIn, async (req) => {
-  return req.session.cart ?? [];
+  return openCart(req.user.id);
 });
 
 routes.put("/cart", signedIn, async (req) => {
-  req.session.cart = req.body.items;
+  await saveCart(req.user.id, req.body.items);
 });`),
  b: hunk("src/session/sign-in.ts", 14, "export async function signIn(req: Request) {", `   const user = await checkPassword(req.body);
   req.session.user = user.id;
-  req.session.cart = [];
+
+  // Keep what they picked before signing in, too.
+  const before = req.session.cart ?? [];
+  const saved = await openCart(user.id);
+  await saveCart(user.id, merge(saved, before));
+  delete req.session.cart;
   return user;
 }`),
  c: hunk("app/cart/page.tsx", 5, "export default async function CartPage() {", `-  const items = getSessionCart();
-  return <CartList items={items} />;
+  const items = await openCart(await currentUser());
+  if (!items.length) return <EmptyCart />;
+  return (
+    <main>
+      <h1>Your cart</h1>
+      <p>Saved for 30 days, wherever you sign in.</p>
+      <CartList items={items} />
+    </main>
+  );
 }`) + added("app/cart/empty.tsx", `export function EmptyCart() {
  return (
    <main>
      <h1>Your cart is empty</h1>
      <a href="/shop">Find something you like</a>
    </main>
  );
}`),
};
export const WHOLE = { a: "Save carts on the server", b: "Bring the cart back on sign-in", c: "Show the saved cart on the page" };

export const others = () => [
  thread("t-1", "p1", "Speed up the orders page", M.codex, NAMES.codex!, ago(52), { seenAt: 0 }),
  thread("t-2", "p1", "How does sign-in work?", M.antigravity, NAMES.antigravity!, ago(130)),
  thread("t-3", "p1", "Tidy up the invoice emails", M.opencode, NAMES.opencode!, ago(300)),
  thread("t-4", "p2", "Dark colors for the map", M.claude, NAMES.claude!, ago(410)),
  thread("t-5", "p2", "Import tracks from a watch", M.grok, NAMES.grok!, ago(1500)),
  thread("t-6", "p2", "Name every trail marker", M.local, NAMES.local!, ago(1700)),
];
