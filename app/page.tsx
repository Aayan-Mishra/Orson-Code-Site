import { Build } from "@/components/build";
import { Copy, ReadInstaller } from "@/components/copy";
import { Feature, Footer, Logo, Nav } from "@/components/bits";
import { Grow } from "@/components/grow";
import { Demo } from "@/components/hero";
import { Desk } from "@/components/desk";
import { Live } from "@/components/live";
import { Locked } from "@/components/locked";
import { TextReveal } from "@/components/magicui/text-reveal";
import { Shell } from "@/components/shell";
import { Sky } from "@/components/sky";
import { Themes } from "@/components/themes";
import { BEFORE, by, type Agent } from "@/lib/crew";

const AGENTS = [["claude", "Claude Code"], ["codex", "Codex"], ["antigravity", "Antigravity"], ["grok", "Grok Build"], ["muse", "Muse Code"], ["opencode", "OpenCode"], ["devin", "Devin"], ["hermes", "Hermes Agent"], ["ollama", "Local models"]] as const;
const FACTS = [
  ["codex", "Your own accounts", "Orson runs the real programs. You sign in with their makers, and Orson never asks for a password."],
  ["ollama", "Or no account at all", "With Ollama, one click downloads a model that fits your computer, and it runs right there. Orson finds LM Studio too."],
  ["hermes", "Anything else, too", "If a program takes a request and changes files, you can add it with its command."],
] as const;
const HANDS = [
  ["antigravity", "Your mouse stays yours", "Every agent has a cursor of its own, in its own color. You can keep working in another app while they click around in theirs."],
  ["codex", "You see what they’re thinking", "An island at the top of your screen says what each one is doing, and why. Press Esc twice and they all stop."],
  ["claude", "It’s your Mac", "This is off until you turn it on, and Orson asks before an agent uses an app. Click in that app yourself, and the agent lets go."],
] as const;
const CAN = ["Change its own copy of your project", "Run your tests in a throwaway Linux VM", "Use the internet"];
const CANT = ["Change your project folder", "Read your saved passwords and keys", "See your browser data, documents or other projects"];
const COMMANDS = [["devin", "orson", "Start a conversation in any project"], ["muse", "orson -a claude,codex", "Put a team on it"], ["grok", "orson -p \"why does this fail?\"", "Get one answer, for scripts"]] as const;

const Head = ({ id, title, who, and, children }: { id: string; title: string; who: Agent; and: Agent; children: React.ReactNode }) => <div className="reveal mx-auto mb-12 max-w-[1000px] text-center md:mb-16"><h2 id={id} className="big" {...by(who, "text", "Setting the headline")}>{title}</h2><p className="lead mx-auto mt-6" {...by(and, "text", "Writing what it does")}>{children}</p></div>;
const Close = ({ children }: { children: React.ReactNode }) => <div className="card absolute inset-x-[9%] inset-y-[8%]">{children}</div>;

export default function Home() {
  return <><script dangerouslySetInnerHTML={{ __html: BEFORE }} /><Nav /><main className="relative overflow-x-clip">
    <section data-hero className="relative">
      <Build />
      <div data-part="sky" className="absolute inset-x-0 top-0 h-[min(1240px,150svh)] fade-out"><Sky moving first /><div className="shade absolute inset-0" /></div>
      <div className="relative px-6 pt-[clamp(108px,13svh,190px)] text-center">
        <h1 data-part="title" className="huge enter">Your coding agents,<br /> working together.</h1>
        <p data-part="words" className="enter mx-auto mt-6 max-w-[33em] text-[clamp(1.08rem,1.5vw,1.32rem)] leading-[1.45] text-white/90 text-balance [animation-delay:90ms]">One app for the agents and subscriptions you already have. Give them a job, and get back one result that passes your tests.</p>
        <Copy center className="enter mt-8 [animation-delay:180ms]"><a href="#teams" className="pill bg-[rgb(11_11_26/0.42)] text-white backdrop-blur-md hover:bg-[rgb(11_11_26/0.6)]">See how it works</a></Copy>
      </div>
      <div className="relative mx-auto mt-[clamp(36px,5svh,72px)] w-full max-w-[1328px] px-4 sm:px-8"><Demo /></div>
    </section>

    <section aria-labelledby="agents" className="wrap band">
      <h2 id="agents" {...by("claude", "text", "Calling everyone in")} className="reveal text-center text-[clamp(1.35rem,2vw,1.7rem)] font-medium tracking-[-0.025em]">Works with the ones you use</h2>
      <ul className="reveal mt-14 grid grid-cols-3 gap-x-2 gap-y-12 whitespace-nowrap lg:grid-cols-9">{AGENTS.map(([id, name], i) => <li key={id} {...by(id, "drop", "", 40 + i * 26)} className="flex flex-col items-center gap-4 text-center text-[15px] text-dim"><Logo of={id} size={38} className="text-ink" />{name}</li>)}</ul>
      <dl className="reveal mt-[clamp(52px,6vw,88px)] grid gap-x-14 gap-y-9 md:grid-cols-3">{FACTS.map(([who, name, what], i) => <div key={name} {...by(who, "type", "", 20 + i * 40)}><dt className="text-[18px] font-medium tracking-[-0.015em]">{name}</dt><dd className="mt-2 text-dim">{what}</dd></div>)}</dl>
    </section>

    <TextReveal>You already pay for good agents. Orson puts them on one team. They split the job up, tell each other what they find, test what they made, and hand you one result.</TextReveal>

    <div className="wrap band space-y-[var(--step)]">
      <Feature id="teams" who="claude" and="codex" sky="one" title="One job, and everyone’s on it" show={<Close><Live scene="team" only="talk" width={600} small={430} use={false} label="Three agents working on their parts and messaging each other" className="size-full" /></Close>}>
        <p>Pick who leads and who helps. The lead splits the job into parts, and everyone works at the same time. When one part depends on another, they message each other and sort it out.</p></Feature>
      <Feature id="tests" who="grok" and="devin" flip sky="two" title="Done means the tests pass" show={<Close><Live scene="retry" only="talk" width={600} small={430} use={false} label="An agent whose first try fails the tests, and whose second passes" className="size-full" /></Close>}>
        <p>Tell Orson how to test your project, and it does so after every change. When something fails, the agent sees what went wrong and tries again. You hear about it once it works, or if it still doesn’t.</p></Feature>
      <Feature id="copies" who="antigravity" and="muse" sky="three" title="Your files stay put" show={<Locked />}>
        <p>Every thread works on its own copy of the project, inside a sandbox. Nothing reaches your folder until you’ve looked at it and pressed Apply.</p></Feature>
      <Feature id="auto" who="hermes" and="opencode" flip sky="four" title="Not sure who to ask? Let Auto pick" show={<Close><Live scene="auto" only="new" width={640} small={430} use={false} label="Auto, showing which agent it would give each kind of task" className="size-full" /></Close>}>
        <p>It knows which agent got your tests to pass on this kind of work, in this project, and it tells you why it chose. If an agent hits its limit, another one takes over.</p></Feature>
    </div>

    <section aria-labelledby="apps" className="wrap band">
      <Head id="apps" title="A cursor for every agent" who="muse" and="grok">On a Mac, they can work in your other apps too. One tries the page in Chrome, another in Safari, and a third keeps track, all at the same time.</Head>
      <div {...by("devin", "draw", "Setting up a Mac")} className="reveal"><Desk /></div>
      <dl className="reveal mt-12 grid gap-x-14 gap-y-9 md:grid-cols-3">{HANDS.map(([who, name, what], i) => <div key={name} {...by(who, "type", "", i * 40)}><dt className="text-[18px] font-medium tracking-[-0.015em]">{name}</dt><dd className="mt-2 text-dim">{what}</dd></div>)}</dl>
    </section>

    <section aria-labelledby="window" className="band"><div className="wrap"><Head id="window" who="claude" and="ollama" title="All of it in one window">The conversation is on the left. What changed, a terminal and the project’s Git tree are on the right, and on a Mac, a browser too. Try it, it’s live.</Head></div>
      <div className="reveal mx-auto w-full max-w-[1328px] px-4 sm:px-8"><div {...by("antigravity", "draw", "Placing the window")}><Themes /></div></div></section>

    <section aria-labelledby="terminal" className="wrap band">
      <Head id="terminal" who="codex" and="hermes" title="Or never leave the terminal">The orson command comes with the app. Both show the same threads, and agents keep going after you close the window.</Head>
      <div {...by("opencode", "draw", "Opening a terminal")} className="reveal panel relative aspect-auto! px-4 py-10 sm:px-[8%] sm:py-[6.5%]"><Sky look="one" /><div className="relative mx-auto max-w-[880px]"><Shell /></div></div>
      <dl className="reveal mt-12 grid gap-x-14 gap-y-7 md:grid-cols-3">{COMMANDS.map(([who, cmd, what], i) => <div key={cmd} {...by(who, "type", "", i * 40)}><dt className="font-mono text-[15px]">{cmd}</dt><dd className="mt-1.5 text-dim">{what}</dd></div>)}</dl>
    </section>

    <section aria-labelledby="safety" className="wrap band">
      <Head id="safety" who="claude" and="devin" title="Let them loose">They work without asking you about every step, because there’s little they can break.</Head>
      <div className="reveal mx-auto grid max-w-[1080px] gap-x-20 gap-y-14 md:grid-cols-2">{([["codex", "An agent can", CAN], ["antigravity", "An agent can’t", CANT]] as const).map(([who, title, list], i) => <div key={title}><h3 className="pb-5 text-[17px] text-faint">{title}</h3>
        <ul>{list.map((x) => <li key={x} {...by(who, "type", "", i * 50)} className="border-t border-line py-5 text-[clamp(1.12rem,1.6vw,1.35rem)] leading-snug tracking-[-0.02em]">{x}</li>)}</ul></div>)}</div>
      <p className="mx-auto mt-10 max-w-[1080px] text-dim text-pretty">That’s unless you give an agent full access, or let it use an app. Then it sees what’s in that app’s window. What’s inside the project itself is open to it, and it can use the internet, so keep passwords out of the project. VMs need Docker, or macOS 26 and Apple’s container tool.</p>
      <p className="mx-auto mt-4 max-w-[1080px] text-dim text-pretty">On Windows, agents can read your other files. They still can’t change them.</p>
    </section>

    <section aria-labelledby="install" className="relative overflow-hidden">
      <div {...by("antigravity", "pull", "Bringing the sky back")} className="absolute inset-0 fade-in"><Sky moving look="end" /><div className="shade absolute inset-0" /></div>
      <div className="relative flex min-h-[min(860px,100svh)] flex-col items-center justify-center px-6 pt-40 pb-24 text-center">
        <h2 id="install" {...by("claude", "text", "One last headline")} className="huge">Put them to work.</h2>
        <p {...by("codex", "text", "Writing it down")} className="mt-7 max-w-[33em] text-[clamp(1.08rem,1.5vw,1.32rem)] leading-[1.45] text-white/90 text-balance">The installer checks your computer, finds the agents you have, and offers to install, update or sign in to the rest. It only runs what you pick.</p>
        <Copy center className="mt-10" made={by("opencode", "draw", "Over to you")}><ReadInstaller className="pill bg-[rgb(11_11_26/0.42)] text-white backdrop-blur-md hover:bg-[rgb(11_11_26/0.6)]" /></Copy>
      </div>
    </section>
    <Grow />
  </main><Footer built /></>;
}
