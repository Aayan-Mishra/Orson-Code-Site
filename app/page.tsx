import { Copy, ReadInstaller } from "@/components/copy";
import { Feature, Footer, Logo, Nav } from "@/components/bits";
import { Demo } from "@/components/hero";
import { Live } from "@/components/live";
import { Locked } from "@/components/locked";
import { TextReveal } from "@/components/magicui/text-reveal";
import { Shell } from "@/components/shell";
import { Sky } from "@/components/sky";
import { Themes } from "@/components/themes";

const AGENTS = [["claude", "Claude Code"], ["codex", "Codex"], ["antigravity", "Antigravity"], ["grok", "Grok Build"], ["muse", "Muse Code"], ["opencode", "OpenCode"], ["devin", "Devin"], ["hermes", "Hermes Agent"], ["ollama", "Local models"]] as const;
const FACTS = [
  ["Your own accounts", "Orson runs the real programs. You sign in with their makers, and Orson never asks for a password."],
  ["Or no account at all", "With Ollama, one click downloads a model that fits your computer, and it runs right there. Orson finds LM Studio too."],
  ["Anything else, too", "If a program takes a request and changes files, you can add it with its command."],
] as const;
const CAN = ["Change its own copy of your project", "Run your tests in a throwaway Linux VM", "Use the internet"];
const CANT = ["Change your project folder", "Read your saved passwords and keys", "See your browser data, documents or other projects"];
const COMMANDS = [["orson", "Start a conversation in any project"], ["orson -a claude,codex", "Put a team on it"], ["orson -p \"why does this fail?\"", "Get one answer, for scripts"]] as const;

const Head = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => <div className="reveal mx-auto mb-14 max-w-[1000px] text-center md:mb-20"><h2 id={id} className="big">{title}</h2><p className="lead mx-auto mt-6">{children}</p></div>;
const Close = ({ children }: { children: React.ReactNode }) => <div className="card absolute inset-x-[9%] inset-y-[8%]">{children}</div>;

export default function Home() {
  return <><Nav /><main>
    <section className="relative">
      <div className="absolute inset-x-0 top-0 h-[min(1240px,150svh)] fade-out"><Sky moving first /><div className="shade absolute inset-0" /></div>
      <div className="relative px-6 pt-[clamp(120px,17svh,190px)] text-center">
        <h1 className="huge enter">Your coding agents,<br /> working together.</h1>
        <p className="enter mx-auto mt-7 max-w-[33em] text-[clamp(1.08rem,1.5vw,1.32rem)] leading-[1.45] text-white/90 text-balance [animation-delay:90ms]">One app for the agents and subscriptions you already have. Give them a job, and get back one result that passes your tests.</p>
        <Copy center className="enter mt-9 [animation-delay:180ms]"><a href="#teams" className="pill bg-[rgb(11_11_26/0.42)] text-white backdrop-blur-md hover:bg-[rgb(11_11_26/0.6)]">See how it works</a></Copy>
      </div>
      <div className="relative mx-auto mt-[clamp(52px,8svh,88px)] w-full max-w-[1328px] px-4 sm:px-8"><Demo /></div>
    </section>

    <section aria-labelledby="agents" className="wrap band">
      <h2 id="agents" className="reveal text-center text-[clamp(1.35rem,2vw,1.7rem)] font-medium tracking-[-0.025em]">Works with the ones you use</h2>
      <ul className="reveal mt-14 grid grid-cols-3 gap-x-2 gap-y-12 whitespace-nowrap lg:grid-cols-9">{AGENTS.map(([id, name]) => <li key={id} className="flex flex-col items-center gap-4 text-center text-[15px] text-dim"><Logo of={id} size={38} className="text-ink" />{name}</li>)}</ul>
      <dl className="reveal mt-[clamp(72px,8vw,120px)] grid gap-x-14 gap-y-9 md:grid-cols-3">{FACTS.map(([name, what]) => <div key={name}><dt className="text-[18px] font-medium tracking-[-0.015em]">{name}</dt><dd className="mt-2 text-dim">{what}</dd></div>)}</dl>
    </section>

    <TextReveal>You already pay for good agents. Orson puts them on one team. They split the job up, tell each other what they find, test what they made, and hand you one result.</TextReveal>

    <div className="wrap space-y-[clamp(84px,11vw,168px)] py-[clamp(72px,9vw,140px)]">
      <Feature id="teams" sky="one" title="One job, and everyone’s on it" show={<Close><Live scene="team" only="talk" width={600} small={430} use={false} label="Three agents working on their parts and messaging each other" className="size-full" /></Close>}>
        <p>Pick who leads and who helps. The lead splits the job into parts, and everyone works at the same time. When one part depends on another, they message each other and sort it out.</p></Feature>
      <Feature id="tests" flip sky="two" title="Done means the tests pass" show={<Close><Live scene="retry" only="talk" width={600} small={430} use={false} label="An agent whose first try fails the tests, and whose second passes" className="size-full" /></Close>}>
        <p>Tell Orson how to test your project, and it does so after every change. When something fails, the agent sees what went wrong and tries again. You hear about it once it works, or if it still doesn’t.</p></Feature>
      <Feature id="copies" sky="three" title="Your files stay put" show={<Locked />}>
        <p>Every thread works on its own copy of the project, inside a sandbox. Nothing reaches your folder until you’ve looked at it and pressed Apply.</p></Feature>
      <Feature id="auto" flip sky="four" title="Not sure who to ask? Let Auto pick" show={<Close><Live scene="auto" only="new" width={640} small={430} use={false} label="Auto, showing which agent it would give each kind of task" className="size-full" /></Close>}>
        <p>It knows which agent got your tests to pass on this kind of work, in this project, and it tells you why it chose. If an agent hits its limit, another one takes over.</p></Feature>
    </div>

    <section aria-labelledby="window" className="band"><div className="wrap"><Head id="window" title="All of it in one window">The conversation is on the left. What changed, a terminal and the project’s Git tree are on the right, and on a Mac, a browser too. Try it, it’s live.</Head></div>
      <div className="reveal mx-auto w-full max-w-[1328px] px-4 sm:px-8"><Themes /></div></section>

    <section aria-labelledby="terminal" className="wrap band">
      <Head id="terminal" title="Or never leave the terminal">The orson command comes with the app. Both show the same threads, and agents keep going after you close the window.</Head>
      <div className="reveal panel relative aspect-auto! px-4 py-10 sm:px-[8%] sm:py-[6.5%]"><Sky look="one" /><div className="relative mx-auto max-w-[880px]"><Shell /></div></div>
      <dl className="reveal mt-12 grid gap-x-14 gap-y-7 md:grid-cols-3">{COMMANDS.map(([cmd, what]) => <div key={cmd}><dt className="font-mono text-[15px]">{cmd}</dt><dd className="mt-1.5 text-dim">{what}</dd></div>)}</dl>
    </section>

    <section aria-labelledby="safety" className="wrap band">
      <Head id="safety" title="Let them loose">They work without asking you about every step, because there’s little they can break.</Head>
      <div className="reveal mx-auto grid max-w-[1080px] gap-x-20 gap-y-14 md:grid-cols-2">{([["An agent can", CAN], ["An agent can’t", CANT]] as const).map(([title, list]) => <div key={title}><h3 className="pb-5 text-[17px] text-faint">{title}</h3>
        <ul>{list.map((x) => <li key={x} className="border-t border-line py-5 text-[clamp(1.12rem,1.6vw,1.35rem)] leading-snug tracking-[-0.02em]">{x}</li>)}</ul></div>)}</div>
      <p className="mx-auto mt-10 max-w-[1080px] text-[15px] text-faint text-pretty">That’s unless you give an agent full access. What’s inside the project itself is open to it, and it can use the internet, so keep passwords out of the project. VMs need Docker, or macOS 26 and Apple’s container tool.</p>
      <p className="mx-auto mt-4 max-w-[1080px] text-[15px] text-faint text-pretty">On Windows, agents can read your other files. They still can’t change them.</p>
    </section>

    <section aria-labelledby="install" className="relative overflow-hidden">
      <div className="absolute inset-0 fade-in"><Sky moving look="end" /><div className="shade absolute inset-0" /></div>
      <div className="relative flex min-h-[min(860px,100svh)] flex-col items-center justify-center px-6 pt-40 pb-24 text-center">
        <h2 id="install" className="huge">Put them to work.</h2>
        <p className="mt-7 max-w-[33em] text-[clamp(1.08rem,1.5vw,1.32rem)] leading-[1.45] text-white/90 text-balance">The installer checks your computer, finds the agents you have, and offers to install, update or sign in to the rest. It only runs what you pick.</p>
        <Copy center className="mt-10"><ReadInstaller className="pill bg-[rgb(11_11_26/0.42)] text-white backdrop-blur-md hover:bg-[rgb(11_11_26/0.6)]" /></Copy>
      </div>
    </section>
  </main><Footer /></>;
}
