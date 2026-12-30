import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Footer, Nav } from "@/components/bits";
import { Copy } from "@/components/copy";
import { Code, Contents, Keys, Shot } from "@/components/docs";
import { Sky } from "@/components/sky";
import { GROUPS, out, shown } from "@/lib/docs";
import { REPO, SYSTEMS } from "@/lib/site";
import { cn } from "@/lib/utils";

const title = "Docs", description = "Set up Orson Code, write requests that work, use a team of coding agents well, and check their work before it reaches your project.";
export const metadata: Metadata = { title, description, alternates: { canonical: "/docs" }, openGraph: { type: "article", url: "/docs", siteName: "Orson Code", title: "Orson Code docs", description } };

// ---- Pieces

const A = ({ href, children }: { href: string; children: ReactNode }) => {
  const look = "text-ink underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white";
  return href.startsWith("http") ? <a href={href} rel="noopener" className={look}>{children}</a> : <Link href={href} className={look}>{children}</Link>;
};
const B = ({ children }: { children: ReactNode }) => <b className="font-medium text-ink">{children}</b>;
const C = ({ children }: { children: ReactNode }) => <code className="rounded-[5px] bg-white/10 px-[0.36em] py-[0.12em] font-mono text-[0.86em] break-words text-ink">{children}</code>;
const P = ({ children }: { children: ReactNode }) => <p className="my-4 text-pretty">{children}</p>;
const Sub = ({ children }: { children: ReactNode }) => <h4 className="mt-9 mb-2 text-[17px] font-semibold tracking-[-0.01em] text-ink">{children}</h4>;
const Ul = ({ children }: { children: ReactNode }) => <ul className="my-4 list-disc space-y-2.5 pl-5 marker:text-white/35">{children}</ul>;
/** Something to know before you rely on it. */
const Mind = ({ children }: { children: ReactNode }) => <div className="my-6 rounded-[12px] bg-white/6 px-5 py-4 text-pretty">{children}</div>;
const Steps = ({ children }: { children: ReactNode[] }) => <ol className="my-6">{children.map((c, i) => <li key={i} className="flex gap-4 border-t border-line py-4 last:border-b"><span aria-hidden="true" className="w-4 flex-none text-faint tabular-nums">{i + 1}</span><div className="min-w-0 text-pretty">{c}</div></li>)}</ol>;
/** Names on the left, what they mean on the right. */
const Terms = ({ rows, code = false }: { rows: [ReactNode, ReactNode][]; code?: boolean }) => <dl className="my-6">{rows.map(([k, v], i) => <div key={i} className={cn("grid gap-x-8 gap-y-1 border-t border-line py-3.5 last:border-b", code ? "sm:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]" : "sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]")}>
  <dt className={cn("text-ink", code ? "font-mono text-[14px] leading-[1.7] break-words" : "font-medium")}>{k}</dt><dd className="text-pretty">{v}</dd></div>)}</dl>;

/** One topic. Its heading is a link to itself, so people can share it. */
function Topic({ id, children }: { id: string; children: ReactNode }) {
  const t = GROUPS.flatMap((g) => g.topics).find((x) => x.id === id);
  if (!t) return null;
  return <section aria-labelledby={id} className="group/topic mt-16 first-of-type:mt-10 sm:mt-20">
    <h3 id={id} className="scroll-mt-10 text-[clamp(1.45rem,2vw,1.7rem)] group-first-of-type/topic:scroll-mt-[calc(2.5rem+96px)] lg:scroll-mt-0 lg:group-first-of-type/topic:scroll-mt-[96px] leading-[1.2] font-medium tracking-[-0.025em] text-ink"><a href={`#${id}`} className="group">{t.title}<span aria-hidden="true" className="ml-2.5 text-white/35 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">#</span></a></h3>
    {!out(t.since) && <Mind>This is in {t.since}, which isn’t out yet. The live site leaves this part out until <C>VERSION</C> in <C>lib/site.ts</C> says {t.since}.</Mind>}
    <div className="mt-4">{children}</div>
  </section>;
}
function Group({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mt-28 border-t border-line pt-10 first:mt-16 sm:mt-36"><h2 className="text-[clamp(2rem,3.4vw,2.85rem)] leading-[1.06] font-medium tracking-[-0.04em] text-ink">{title}</h2>{children}</section>;
}

/** What matters most, for people who won't read the rest. */
const SHORT: [string, string, string][] = [
  ["tests", "Give the project a test command.", "Agents then find and fix their own mistakes before you see them."],
  ["asking", "Say how you’ll know it’s done.", "A test, a command or something you can see on the page is enough."],
  ["plan", "On big changes, ask before you build.", "Agree on a plan with an agent that can only look."],
  ["teams", "Use a team when the job splits into parts.", "For everything else, one agent is quicker and costs less."],
  ["review", "Read the changes before you apply them.", "Agents work in a copy, so your own folder waits for your yes."],
];
/** What works on macOS, Linux and Windows. */
const WHERE: [string, string, string, string][] = [
  ["Agents, teams and Auto", "Yes", "Yes", "Yes, but not Hermes Agent"],
  ["The orson command", "Yes", "Yes", "Yes"],
  ["Local models", "Yes", "Yes", "Yes"],
  ["Sandbox", "Yes", "Yes", "Stops changes, not reading"],
  ["Tests in a clean Linux", "Yes", "Yes", "Yes"],
  ["Browser beside a thread", "Yes", "Not yet", "Not yet"],
  ["Agents using your apps", "Yes", "Not yet", "Not yet"],
];

export default function Docs() {
  const [start, better, use, further, look] = GROUPS.map((g) => g.title);
  return <><Nav /><main>
    <header className="relative overflow-hidden"><div className="absolute inset-0 fade-out"><Sky look="hero" first /><div className="absolute inset-0 bg-linear-to-b from-[rgb(8_12_48/0.5)] to-[rgb(8_12_48/0.28)]" /></div>
      <div className="wrap relative pt-[clamp(150px,19vw,230px)] pb-[clamp(56px,8vw,104px)]">
        <h1 className="big max-w-[14ch]">Get more out of Orson</h1>
        <p className="mt-6 max-w-[34em] text-[clamp(1.08rem,1.5vw,1.3rem)] leading-[1.45] text-white/92 text-balance">Set it up in a few minutes. Then learn what to write, when a team helps, and how to check the work before it reaches your project.</p>
      </div></header>

    <div className="wrap grid gap-x-[clamp(40px,6vw,96px)] lg:grid-cols-[230px_minmax(0,1fr)]">
      <Contents groups={GROUPS} />
      <article className="min-w-0 max-w-[760px] pb-40 text-dim">

        <section aria-labelledby="short" className="pt-12 lg:pt-10">
          <h2 id="short" className="text-[clamp(1.45rem,2vw,1.7rem)] leading-[1.2] font-medium tracking-[-0.025em] text-ink">The five habits that matter most</h2>
          <ol className="mt-6">{SHORT.map(([id, what, why], i) => <li key={id} className="border-t border-line last:border-b"><a href={`#${id}`} className="group flex gap-4 py-4 text-pretty"><span aria-hidden="true" className="w-4 flex-none text-faint tabular-nums">{i + 1}</span>
            <span><span className="text-ink underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-white/60">{what}</span> {why}</span></a></li>)}</ol>
        </section>

        <Group title={start!}>
          <Topic id="install">
            <P>One line installs the app and the <C>orson</C> command for your terminal.</P>
            <Copy narrow className="my-7" />
            <P>The installer checks your computer and finds the agents you already have. It offers to install, update or sign in to the rest, and only runs what you pick. Orson tells you when a new version is out. To update, run the same line again. Your threads and settings stay.</P>
            <P>You can also have a look first. This changes nothing:</P>
            <Code where="macOS and Linux">{`${SYSTEMS.mac.command} -s -- --check`}</Code>
            <Code where="Windows">{`& ([scriptblock]::Create((irm https://orson.aayanmishra.com/install.ps1))) -Check`}</Code>
          </Topic>

          <Topic id="agents">
            <P>Orson runs the coding agents you already use, with your own accounts and plans. Open <B>Agents</B> in the sidebar to see them. Next to each one is a button for what it needs: <B>Install</B>, <B>Sign in</B> or <B>Update</B>. It runs the maker’s own command in a terminal you can watch. You type your password there or on the maker’s page, never into Orson.</P>
            <P>From a terminal, it’s:</P>
            <Code>{`orson agents\norson setup codex`}</Code>
            <P>One agent is enough to start. With two or more you can also use <A href="#models">Auto</A> and <A href="#teams">teams</A>. No account anywhere? <A href="#local">Run a model on your own computer</A> instead.</P>
          </Topic>

          <Topic id="first">
            <Steps>
              <><B>Open your project.</B> Press <Keys mod>O</Keys> and pick its folder. If it doesn’t use Git yet, Orson offers to set that up, because Git is how it keeps your files apart from the agents’.</>
              <><B>Check the tests.</B> The flask in the message box shows the test command Orson found, like <C>npm test</C>. Click it to change it.</>
              <><B>Write what you want</B> and press <Keys>Enter</Keys>. The agent gets its own copy of the project, made from your last commit. If it needs changes you haven’t committed, commit them first.</>
              <><B>Look at the result.</B> Press <B>Review</B> to see every change. If you like it, press <B>Apply</B>, and it lands in your folder. If your project is on a server like GitHub, the button says <B>Create PR</B>, and Apply is behind the arrow next to it.</>
            </Steps>
            <P>A thread is one conversation about one job. Start a new one for the next job, with <Keys mod>N</Keys>. Short threads keep agents on the subject and use less of your plan.</P>
          </Topic>
        </Group>

        <Group title={better!}>
          <Topic id="asking">
            <P>An agent can read your whole project. What it doesn’t know is what you saw, what you want instead, and when to stop. Tell it those three things.</P>
            <div className="my-7 grid gap-3 sm:grid-cols-2">{([["Leaves it guessing", <>Fix the checkout.</>], ["Gives it what it needs", <>When the bank is slow, people get charged twice. A retry should reuse the first payment. Start in <span className="text-[#8ab8ff]">@src/payments/retry.ts</span>. Add a test where the bank fails twice, and expect one charge.</>]] as const).map(([what, text]) =>
              <figure key={what} className="flex flex-col rounded-[14px] bg-[#111113] p-5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1)]"><figcaption className="mb-3 text-[14px] text-faint">{what}</figcaption><blockquote className="text-[16px] text-ink text-pretty">{text}</blockquote></figure>)}</div>
            <Ul>
              <li><B>What happens, and what should happen.</B> If there’s an error, paste it.</li>
              <li><B>Where to look.</B> Type <Keys>@</Keys> to mention a file.</li>
              <li><B>How to check it.</B> Without that, “done” means whatever the agent thinks it means.</li>
              <li><B>What to leave alone,</B> if something nearby mustn’t change.</li>
            </Ul>
            <h4 id="plan" className="scroll-mt-10 lg:scroll-mt-0 mt-9 mb-2 text-[17px] font-semibold tracking-[-0.01em] text-ink">Big change? Ask first, then build</h4>
            <P>Click the shield in the message box and choose <B>Look only</B>. The agent can read and answer, but can’t change anything. Ask how it would do the job and correct the plan. Then switch to <B>Can edit</B> in the same thread and tell it to go ahead.</P>
            <Sub>Write down what’s always true</Sub>
            <P>Rules for every job, like “we use pnpm”, belong in the file your agents read by themselves, usually <C>AGENTS.md</C> or <C>CLAUDE.md</C>. Commit it, because agents work from your last commit.</P>
          </Topic>

          <Topic id="tests">
            <P>No setting helps more than this one. Orson runs your test command after every change. If it fails, the agent gets the output and tries again. You hear back when it passes, or when the tries are used up.</P>
            <Shot name="tests" look="one" size={[652, 177]} small={[336, 329]} alt="The test settings of a project: the command npm test, a choice between a Linux VM and this Mac, and how many tries an agent gets, set to 3.">Click a project’s name in the sidebar to find this. The flask in the message box changes it for one thread.</Shot>
            <Ul>
              <li><B>Pick something quick.</B> It runs every time, so <C>npm run typecheck && npm test</C> is good, and an hour of browser tests isn’t.</li>
              <li><B>No tests yet?</B> Use anything that fails when the code is broken: a build, a type check, a linter. Or make your first thread “add tests for the parts that matter most”.</li>
              <li><B>Look at edited tests first.</B> If an agent changes or deletes a test you already had, Orson says so on the result. That can be right, but make sure it wasn’t just the easy way to pass.</li>
              <li><B>Still failing?</B> Orson offers to hand the thread to another agent. A fresh pair of eyes often finds it.</li>
            </Ul>
            <Sub>Where the tests run</Sub>
            <P>A <B>Linux VM</B>, or a container on Linux and Windows, is a clean machine that’s deleted afterwards. Nothing in it can hurt your computer, but it only gets the files that Git keeps. If your tests need an <C>.env</C> file or something else that’s only on your computer, run them on your computer instead.</P>
          </Topic>

          <Topic id="models">
            <P>Click the agent in the message box to choose who does the job. Every model has a line about what it’s good at, and scores for price, intelligence and speed. Fuller is better, so a full row for price means it’s cheap.</P>
            <Shot name="models" look="two" size={[690, 434]} small={[336, 434]} alt="The model picker. Agents are listed on the left, and Claude Code’s models on the right with a short description and scores for price, intelligence and speed." />
            <P>Start with the agent’s default. Go for a stronger model when a job is hard or has failed twice, and a faster one for small, clear jobs.</P>
            <Sub>Let Auto choose</Sub>
            <P><B>Auto</B> goes by results. It picks the agent that most often passed your tests on the first try, for this kind of job, in this project, and tells you why. So it gets better with a test command and a few finished threads. If an agent hits its usage limit, Auto gives the job to another one.</P>
            <Shot name="results" look="three" size={[652, 174]} small={[336, 174]} alt="How agents do in a project. Codex passed 7 of 8 jobs on the first try, OpenCode 5 of 6, and Claude Code 9 of 12.">A project’s page shows how each agent does there.</Shot>
            <P>To decide yourself who gets the bug fixes or the interface work, set your own rules in <B>Settings</B>, under <B>Auto</B>. They come before anything it has learned.</P>
          </Topic>

          <Topic id="teams">
            <P>Add a second agent in the message box and you have a team. The first one leads. It splits the job, the others work on their parts at the same time, each in their own copy, and they ask each other questions. Then the lead puts the parts together and your tests run on the whole.</P>
            <Shot name="team" look="four" size={[692, 358]} small={[336, 358]} alt="A team of four in the message box: Claude Code leads, with Codex, Antigravity and OpenCode." />
            <div className="my-7 grid gap-x-10 gap-y-7 sm:grid-cols-2">{([["Good for a team", ["A feature with a server part, a page and tests", "The same change in many separate places", "Parts that don’t have to wait for each other"]], ["Better alone", ["A small fix, or one file", "A bug nobody understands yet", "Steps that each need the one before"]]] as const).map(([what, list]) =>
              <div key={what}><h4 className="mb-3 text-[15px] text-faint">{what}</h4><ul>{list.map((x) => <li key={x} className="border-t border-line py-3 text-ink last:border-b">{x}</li>)}</ul></div>)}</div>
            <Ul>
              <li><B>Let your strongest model lead.</B> The rest depends on how well it splits the job.</li>
              <li><B>Start with two or three.</B> Up to eight can work together, but every agent uses its own plan, so a big team costs more.</li>
              <li><B>Say how you’d split it,</B> if you already know. The lead will follow that.</li>
            </Ul>
          </Topic>

          <Topic id="working">
            <Ul>
              <li><B>Keep writing.</B> A message you send while an agent works waits its turn. You can take it back until then.</li>
              <li><B>Stop it early</B> with <Keys>Esc</Keys> if it’s going the wrong way. Then say what to do instead, or press <B>Undo</B> to put its files back to how they were before your message.</li>
              <li><B>Start something else.</B> Threads don’t get in each other’s way, because each has its own copy. By default, Orson runs as many agents at once as your computer’s memory can take. You can change that in <B>Settings</B>.</li>
            </Ul>
          </Topic>
        </Group>

        <Group title={use!}>
          <Topic id="review">
            <P>Press <B>Review</B> under the result, or <Keys mod>D</Keys>. You see every line that changed, for the whole thread or for one message.</P>
            <Shot name="review" look="one" wide size={[1012, 764]} small={[384, 624]} alt="A finished thread. On the left is the team’s answer and the five files it changed, on the right every changed line. The menu next to Apply offers Apply to my folder and Commit to a branch." />
            <P>The panel beside the thread has more ways to check:</P>
            <Terms rows={[
              ["Terminal", <>Opens in the thread’s copy, so you can run what the agents made before it’s in your folder. It’s your own terminal, without the sandbox. <Keys mod>J</Keys> shows and hides it.</>],
              ["Browser", <>Starts your project and shows it next to the thread, at the size of a phone, a tablet or a desktop. On a Mac only, for now.</>],
              ["Git tree", <>Your project’s commits, branches and merges, drawn as a graph.</>],
            ]} />
            <P>Something off? Say so in the same thread. The agent still knows what it did and why.</P>
          </Topic>

          <Topic id="finish">
            <P>The button at the top of a thread does what makes most sense for your project. The arrow next to it has the rest.</P>
            <Terms rows={[
              ["Apply to my folder", "Puts the changes in your own folder, ready to commit. If they clash with something you changed in the meantime, your files stay as they are. Then use Commit to a branch, and merge that branch."],
              ["Commit to a branch", "Saves the changes on a new branch. Your folder stays as it is."],
              ["Create PR", <>Commits, pushes the branch and opens a pull request. With <A href="https://cli.github.com">GitHub’s command line tool</A> it’s done in one go. Without it, Orson opens the page where you finish it.</>],
            ]} />
            <Sub>Work right in your folder</Sub>
            <P>To let an agent carry on with something you’re in the middle of, choose <B>In your folder</B> under the message box before you start. It edits the files you have open, including work you haven’t committed. That’s for one agent at a time. Teams always work in copies.</P>
          </Topic>
        </Group>

        <Group title={further!}>
          <Topic id="apps">
            <P>On a Mac, agents can click and type in your other apps, each with a cursor of its own. An island at the top of your screen shows what they’re thinking. It’s off until you turn it on.</P>
            <Steps>
              <>In <B>Settings</B>, turn on <B>Let agents use your apps</B>.</>
              <>Allow <B>Accessibility</B> when macOS asks. Orson is listed there as Orson Hands. <B>Screen Recording</B> is optional. It lets agents see pictures of the window they’re in.</>
              <>Ask for something that needs an app, and name it: “Open the shop in Chrome, put two things in the cart and check that the total is right.”</>
            </Steps>
            <Ul>
              <li><B>You say which apps.</B> Orson asks the first time an agent wants to use one in a thread.</li>
              <li><B>Click in the app to take over.</B> The agent lets go at once. <B>Carry on</B> gives it back.</li>
              <li><B>Press <Keys>Esc</Keys> twice</B> to stop every agent in your apps.</li>
            </Ul>
            <Mind>Orson asks before an agent sends, buys, posts, deletes or signs in. It goes by the words on the button, which catches most of it but not everything, so stay close when it matters. Agents never get into System Settings, password managers or Orson itself, and they don’t type passwords.</Mind>
          </Topic>

          {shown("0.4.0") && <Topic id="memory">
            <P>When an agent learns something about your project that the next one should know, it can suggest a note. You keep it, change it or drop it, right in the thread. Every agent that works on that project starts with the notes you kept.</P>
            <Ul>
              <li><B>Keep what isn’t in the code:</B> why something is odd, what was tried before, what to run first.</li>
              <li><B>Drop what will be wrong next week.</B> An outdated note misleads every agent after it.</li>
              <li><B>Look twice if Orson warns you</B> that the agent had been on a website or in a message. Make sure it’s true before you keep it.</li>
            </Ul>
            <P><B>Memory</B> in the sidebar has all of a project’s notes. You can write your own there, or open them as a plain file. In the terminal it’s <C>/memory</C>. Notes go to the agents that work on the project, and so to their makers. Don’t put passwords in them.</P>
          </Topic>}

          <Topic id="local">
            <P>Local models need no account and cost nothing to run, and your code stays on your computer. They’re best at small, clear jobs. Open <B>Agents</B> and look under <B>Local models</B>. Orson runs them with Ollama, helps you install it, and shows which models fit your computer.</P>
            <Terms rows={[
              ["8 GB of memory", <><C>bonsai-2:9b</C>, or <C>lfm3:1.7b</C> for simple edits</>],
              ["16 GB", <C>qwen3.5:9b</C>],
              ["32 GB", <C>muse-glimmer-1.5:30b</C>],
            ]} />
            <P>Do you already use LM Studio, llama.cpp or Jan? Start its server, and Orson finds the models by itself. Local models work one at a time.</P>
          </Topic>

          <Topic id="terminal">
            <P>The <C>orson</C> command does the same as the app, with the same threads. Start in one and go on in the other. Run it in your project’s folder.</P>
            <Code>{`orson "fix the login bug"\norson -a claude,codex "add search to the orders page"\ngit diff | orson -p --look "what could this break?"`}</Code>
            <Terms code rows={[
              ["orson", "Start a conversation"], ["orson -c", "Go on with the last thread"], ["orson -t 7f2c", "Go on with that thread"],
              ["orson -p \"why …?\"", "Answer, then exit. Also reads what you pipe in"],
              ["orson threads", "This project’s threads"], ["orson diff", "What the latest thread changed"], ["orson apply", "Put its changes in your folder"], ["orson undo", "Take back its last message’s changes"], ["orson stop", "Stop it"],
            ]} />
            <P>The last four also take a thread, like <C>orson diff 7f2c</C>. These choose how it works:</P>
            <Terms code rows={[
              ["-a claude/opus-5.6", "Who works on it. Several with commas make a team"], ["--look", "Read and answer only"], ["--here", "Work in this folder instead of a copy"], ["--no-test", "Skip the project’s tests"], ["--full", "No sandbox. The agent can do anything you can"],
            ]} />
            <Sub>In a conversation</Sub>
            <P>Type <Keys>/</Keys> for commands, like <C>/agent</C>, <C>/diff</C>, <C>/apply</C> and <C>/pr</C>, and <Keys>@</Keys> to mention a file. Shift and Tab switch between editing and only looking. Leave whenever you like: agents finish what they’re doing, and it’s all there when you come back.</P>
            <Sub>In a script</Sub>
            <P>With <C>-p</C>, the answer goes to standard output and everything else to standard error. It ends with 0 if the agent finished and your tests passed, and with 1 if not.</P>
          </Topic>

          <Topic id="custom">
            <P>Any agent that runs in a terminal can join. On the <B>Agents</B> page, choose <B>Custom agent</B> and give the command that starts it, with <C>{"{prompt}"}</C> where your message goes:</P>
            <Code>{"my-agent --print {prompt}"}</Code>
            <P>If it speaks the <A href="https://agentclientprotocol.com">Agent Client Protocol</A>, turn that on and leave out the message. Orson then shows each step as it happens. Also fill in the folder where the agent keeps its settings, or the sandbox won’t let it read them.</P>
          </Topic>
        </Group>

        <Group title={look!}>
          <Topic id="safety">
            <P>Agents run in a sandbox, so you don’t have to approve every step.</P>
            <Terms rows={[
              ["They can change", "Their own copy of the project, and temporary files."],
              ["They can’t change", "Your folder, your Git settings, or their own settings and hooks."],
              ["They can’t read", "Your saved passwords and keys, browser data, documents, other projects, or other agents’ sign-ins."],
              ["They can use", "The internet. So whatever they can read, they could also send."],
            ]} />
            <Mind>Everything inside the project is open to them. Keep real passwords and keys out of it, even in files that Git ignores.</Mind>
            <Ul>
              <li><B>On Windows</B> the sandbox stops agents from changing your files, but not from reading them. Agents that work at the same time can change each other’s copies.</li>
              <li><B>Full access</B> turns the sandbox off. Then an agent can do anything on your computer that you can.</li>
            </Ul>
          </Topic>

          <Topic id="project">
            <P>Click a project’s name in the sidebar. Apart from the <A href="#tests">tests</A>, you’ll find:</P>
            <Terms rows={[
              ["Setup", "A command that runs once in each new copy, like npm install."],
              ["VM image, VM setup", "Which Linux your tests run in, and what to install there first."],
              ["Start command", "What starts your website for the browser beside a thread. Empty means Orson works it out."],
              ["Folders agents may also read", "Something your project needs from outside its own folder, like a shared library."],
            ]} />
            <Sub>Files that Git ignores</Sub>
            <P>New copies come from your last commit, so an <C>.env</C> file isn’t in them. Orson does bring <C>node_modules</C> along. If your project won’t run without another ignored file, fetch it in <B>Setup</B>:</P>
            <Code where="macOS and Linux">{`cp "$ORSON_PROJECT/.env" .`}</Code>
            <Code where="Windows">{`copy "%ORSON_PROJECT%\\.env" .`}</Code>
            <P>Agents can read what you copy, so use test keys.</P>
          </Topic>

          <Topic id="keys">
            <Terms rows={([["N", "New thread"], ["K", "Search"], ["O", "Open a project"], ["B", "Show or hide the sidebar"], ["D", "Show or hide the changes"], ["J", "Show or hide the terminal"]] as const).map(([k, what]): [ReactNode, ReactNode] => [<Keys key={k} mod>{k}</Keys>, what]).concat([[<Keys key="esc">Esc</Keys>, "Stop the agent"], [<span key="esc2" className="inline-flex gap-1"><Keys>Esc</Keys><Keys>Esc</Keys></span>, "Stop every agent that’s using your apps"]])} />
          </Topic>

          <Topic id="systems">
            <table className="my-6 w-full table-fixed border-collapse text-left text-[14px] leading-[1.45] sm:text-[17px] sm:leading-normal"><thead><tr className="text-[14px] text-faint">{["", "macOS", "Linux", "Windows"].map((h) => <th key={h} scope="col" className="pr-3 pb-3 font-normal first:w-[34%] last:pr-0 sm:pr-6">{h || <span className="sr-only">What</span>}</th>)}</tr></thead>
              <tbody>{WHERE.map(([what, ...on]) => <tr key={what} className="border-t border-line align-top last:border-b"><th scope="row" className="py-3.5 pr-3 font-medium text-ink sm:pr-6">{what}</th>{on.map((x, i) => <td key={i} className="py-3.5 pr-3 last:pr-0 sm:pr-6">{x}</td>)}</tr>)}</tbody></table>
            <P>The clean Linux for tests needs Docker. On Linux, Podman works too. On a Mac with macOS 26, Apple’s container tool does as well.</P>
            <P>Orson runs on {(["mac", "linux", "windows"] as const).map((s, i) => <span key={s}>{SYSTEMS[s].needs.replace(/^For /, "").replace(/\.$/, "")}{["; on ", "; and on ", "."][i]}</span>)}</P>
          </Topic>

          <Topic id="fixes">
            <Terms rows={[
              ["An agent won’t start", <>Open <B>Agents</B>. If it needs a sign-in or an update, the button is right there.</>],
              ["Tests pass here, but fail in the VM", <>The VM only has what Git keeps and what <B>VM setup</B> installs. Add what’s missing, or run the tests on your own computer.</>],
              ["Something is missing in the copy", <>It’s probably a file that Git ignores, or a change you haven’t committed. See <A href="#project">Project settings</A>.</>],
              ["The setup failed", <>Run the project’s <B>Setup</B> command yourself, in a fresh clone. It has to work without any questions.</>],
              ["An agent reached its limit", <>Choose another one in the message box and go on in the same thread. <A href="#models">Auto</A> does that by itself.</>],
              ["Your terminal doesn’t know orson", <>Open a new window. On macOS and Linux, make sure <C>~/.local/bin</C> is in your <C>PATH</C>.</>],
              ["Windows warns you about Orson", <>Orson isn’t signed with a paid certificate, so Windows doesn’t know who made it.</>],
            ]} />
            <P>Still stuck? <A href={`${REPO}/issues`}>Tell us on GitHub</A> what you did, what happened, and which system you’re on. It’s public, so leave out anything private.</P>
          </Topic>

          <Topic id="files">
            <Terms rows={[
              ["macOS", <>The app is in <C>Applications</C>. Threads, settings and copies are in <C>~/Library/Application Support/Orson Code</C>.</>],
              ["Linux", <>The app is in <C>~/.local/share/orson-code</C>. The rest is in <C>~/.local/share/Orson Code</C>.</>],
              ["Windows", <>The app is in <C>%LOCALAPPDATA%\Programs\Orson Code</C>. The rest is in <C>%APPDATA%\Orson Code</C>.</>],
            ]} />
            <P>To remove Orson, quit it and delete the app. On macOS and Linux, also delete <C>~/.local/bin/orson</C>. Your threads stay in the second folder until you delete that too. Before you do, apply or commit the changes you want to keep.</P>
          </Topic>
        </Group>
      </article>
    </div>
  </main><Footer /></>;
}
