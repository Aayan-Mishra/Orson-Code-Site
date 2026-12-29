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

/** Work from earlier today and before, with what was asked, what was done and what came of it. */
interface Past { t: Thread; events: Event[]; diff: string }
function past(id: string, projectId: string, title: string, m: Member, at: number, took: number, tokens: number, ask: string, steps: string[], tests: string | null, answer: string, diff = "", x: Partial<Thread> = {}): Past {
  const from = at - took * 60_000, files = filesOf(diff), name = NAMES[m.agent]!, work = at - (tests ? 40_000 : 0), when = (k: number) => from + ((work - from) * (k + 1)) / (steps.length + 1);
  const segments = [seg("work", from, work, true), ...(tests ? [seg("check", work, at, true)] : [])];
  const t = thread(id, projectId, title, m, name, at, { files, commit: files.length ? "b" : null, createdAt: from, ...(tests ? {} : { check: { ...check, cmd: "" } }), ...x });
  t.turns = [turn(ask, m, name, from, at, { files, segments, tokens, passed: tests ? true : null })];
  return { t, diff, events: [ev(id, "user", null, ask, null, from), ...steps.map((s, k) => ev(id, "tool", s, "", null, when(k))), ...(tests ? [ev(id, "check", "npm test", tests, true, at)] : []), ev(id, "text", null, answer, null, at)] };
}
export const others = (): Past[] => [
  past("t-1", "p1", "Speed up the orders page", M.codex, ago(52), 6.4, 48_900, "The orders page takes four seconds to open. Make it quick.", ["Read · src/orders/list.ts", "Search · orderItems", "Read · app/orders/page.tsx", "Edit · src/orders/list.ts", "Write · test/orders.test.ts"], "47 passed",
    "The page asked the database for each order’s items one at a time, so 50 orders took 51 trips. It now gets them all in one go, 20 orders at a time.\n\nI added a test that counts the trips, so this can’t creep back in.",
    hunk("src/orders/list.ts", 4, "", ` export async function listOrders(user: string, page = 0) {
-  const orders = await db.orders.findAll({ user });
-  for (const order of orders) {
-    order.items = await db.orderItems.findAll({ order: order.id });
-  }
-  return orders;
+  return db.orders.findAll({
+    where: { user },
+    with: { items: true },
+    orderBy: "createdAt desc",
+    limit: 20,
+    offset: page * 20,
+  });
 }`) + added("test/orders.test.ts", `test("opens the orders page in one trip to the database", async () => {
  await makeOrders(50);
  const trips = await countQueries(() => listOrders("ada"));
  expect(trips).toBe(1);
});`), { seenAt: 0 }),
  past("t-2", "p1", "How does sign-in work?", M.antigravity, ago(130), 1.2, 12_400, "How does sign-in work here?", ["Read · src/session/sign-in.ts", "Read · src/session/cookie.ts", "Search · signedIn"], null,
    "1. `signIn` in `src/session/sign-in.ts` checks the password and puts the person’s id in the session.\n2. The session is a signed cookie that lasts two weeks, set in `src/session/cookie.ts`.\n3. Routes that need an account use `signedIn`, which sends everyone else to the sign-in page.\n\nThere’s no limit on wrong passwords yet. That would be the first thing I’d add."),
  past("t-3", "p1", "Tidy up the invoice emails", M.opencode, ago(300), 4.1, 26_700, "The invoice emails look broken in Gmail. Tidy them up and put the total first.", ["Read · src/emails/invoice.tsx", "Edit · src/emails/invoice.tsx"], "41 passed",
    "Gmail drops the kind of layout these used, so everything ran together. They’re built from a plain table now, with the total at the top and the items under it.",
    hunk("src/emails/invoice.tsx", 9, "export function Invoice({ order }: Props) {", `   return (
-    <div style={{ display: "grid", gap: 16 }}>
-      {order.items.map((i) => <Line key={i.id} item={i} />)}
-      <p>Total: {money(order.total)}</p>
-    </div>
+    <table width="100%" cellPadding={0}>
+      <tbody>
+        <tr><td style={total}>{money(order.total)}</td></tr>
+        {order.items.map((i) => <Line key={i.id} item={i} />)}
+      </tbody>
+    </table>
   );
 }`)),
  past("t-4", "p2", "Dark colors for the map", M.claude, ago(410), 5.3, 31_200, "Give the map dark colors at night.", ["Read · src/map/style.ts", "Edit · src/map/style.ts", "Edit · src/map/view.tsx"], "26 passed",
    "The map now follows the phone’s dark mode. Trails got a brighter orange, because the old one was hard to see on a dark hillside.",
    hunk("src/map/style.ts", 1, "", ` export const day = { land: "#eef0e6", water: "#a9cbe0", trail: "#c2521c" };
+export const night = { land: "#161a17", water: "#1d3542", trail: "#ff9a5c" };`) + hunk("src/map/view.tsx", 12, "export function MapView({ trail }: Props) {", `-  return <Map colors={day} trail={trail} />;
+  const dark = useColorScheme() === "dark";
+  return <Map colors={dark ? night : day} trail={trail} />;
 }`)),
  past("t-5", "p2", "Import tracks from a watch", M.grok, ago(1500), 9.6, 64_100, "Let people import GPX files from their watch.", ["Read · src/tracks/save.ts", "Write · src/tracks/gpx.ts", "Write · test/gpx.test.ts"], "24 passed",
    "You can import GPX files now. Points without a time are kept, and a file with no track in it gets a clear message instead of an empty hike.",
    added("src/tracks/gpx.ts", `import { parse } from "../xml";
import type { Point } from "./types";

/** The points of a track, the way a watch saves them. */
export function readGpx(text: string): Point[] {
  const points = parse(text).all("trkpt").map((p) => ({
    lat: Number(p.get("lat")),
    lon: Number(p.get("lon")),
    at: p.text("time") ? new Date(p.text("time")) : null,
  }));
  if (!points.length) throw new Error("There's no track in this file.");
  return points;
}`) + added("test/gpx.test.ts", `test("keeps points without a time", () => {
  expect(readGpx(sample("no-times.gpx"))).toHaveLength(212);
});`)),
  past("t-6", "p2", "Name every trail marker", M.local, ago(1700), 2.7, 9_800, "Screen readers call every trail marker “image”. Give them names.", ["Read · src/map/marker.tsx", "Edit · src/map/marker.tsx"], "22 passed",
    "Every marker now says what it is and how far along the trail it stands, like “Viewpoint, 3.2 km”.",
    hunk("src/map/marker.tsx", 6, "export function Marker({ stop }: Props) {", `-  return <img src={icon(stop.kind)} />;
+  const name = \`\${label(stop.kind)}, \${km(stop.at)}\`;
+  return <img src={icon(stop.kind)} alt={name} />;
 }`)),
];
