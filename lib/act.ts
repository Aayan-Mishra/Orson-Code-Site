export interface Spot { x: number; y: number }
export interface Box { x: number; y: number; width: number; height: number }
export interface Actor { el: HTMLElement; arrow: HTMLElement; box: HTMLElement; says: HTMLElement; who: HTMLElement }
export const part = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
export const out = (x: number) => 1 - (1 - x) ** 4;
export const both = (x: number) => x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
export const mix = (a: Spot, b: Spot, k: number): Spot => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

export const actor = (el: Element): Actor => {
  const find = (q: string) => el.querySelector<HTMLElement>(q)!;
  return { el: el as HTMLElement, arrow: find("[data-arrow]"), box: find("[data-box]"), says: find("[data-says]"), who: find(".who") };
};
/** Puts an agent somewhere, with a box around what it has in hand. Its name goes to the other side where it would run off the page. */
export function show(a: Actor, at: Spot, seen: number, box: Box | null, says: string) {
  a.arrow.style.transform = `translate(${at.x}px, ${at.y}px)`; a.el.style.opacity = `${seen}`;
  a.box.style.opacity = box ? "1" : "0"; a.says.style.opacity = says ? "1" : "0";
  if (says && a.says.textContent !== says) a.says.textContent = says;
  a.who.toggleAttribute("data-left", at.x > innerWidth - 190);
  if (box) { a.box.style.transform = `translate(${box.x - 7}px, ${box.y - 5}px)`; a.box.style.width = `${box.width + 14}px`; a.box.style.height = `${box.height + 10}px`; }
}
