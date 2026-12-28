import type { Metadata } from "next";
import { Footer, Nav } from "@/components/bits";

export const metadata: Metadata = { title: "Credits", description: "The open source work this site is built with." };

const PARTS = [["Text Reveal", "text-reveal"], ["Terminal", "terminal"]];
const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
const link = "text-ink underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white";

export default function Credits() {
  return <><Nav /><main className="wrap band max-w-[860px] pt-40!">
    <h1 className="big">Credits</h1>
    <p className="lead mt-7">This site stands on work other people share for free. Thank you.</p>
    <h2 className="mt-16 text-[22px] font-semibold tracking-[-0.02em]">Components from 21st.dev</h2>
    <p className="mt-3 text-dim">By Dillion Verma, from Magic UI. MIT License, Copyright (c) Magic UI.</p>
    <ul className="mt-4 space-y-2">{PARTS.map(([name, id]) => <li key={id}><a className={link} href={`https://21st.dev/@dillionverma/components/${id}`} rel="noopener">{name}</a></li>)}</ul>
    <h2 className="mt-14 text-[22px] font-semibold tracking-[-0.02em]">Agent logos</h2>
    <p className="mt-3 text-dim">Drawn by <a className={link} href="https://github.com/lobehub/lobe-icons" rel="noopener">Lobe Icons</a>. MIT License, Copyright (c) 2023 LobeHub. The logos themselves belong to the companies behind the agents.</p>
    <h2 className="mt-14 text-[22px] font-semibold tracking-[-0.02em]">Model scores</h2>
    <p className="mt-3 text-dim">Intelligence is based on the <a className={link} href="https://epoch.ai/benchmarks/eci" rel="noopener">Epoch Capabilities Index</a> by Epoch AI, used under <a className={link} href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. Orson turns the index into a score out of 5.</p>
    <h2 className="mt-14 text-[22px] font-semibold tracking-[-0.02em]">Icons and type</h2>
    <p className="mt-3 text-dim">Icons from <a className={link} href="https://lucide.dev" rel="noopener">Lucide</a>, ISC License. <a className={link} href="https://rsms.me/inter/" rel="noopener">Inter</a>, SIL Open Font License, on computers that aren’t Apple’s.</p>
    <h2 className="mt-14 text-[22px] font-semibold tracking-[-0.02em]">The MIT License</h2>
    <div className="mt-3 space-y-4 text-[14px] text-faint">{MIT.split("\n\n").map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
  </main><Footer /></>;
}
