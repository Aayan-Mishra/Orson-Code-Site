// Stands in for ui/src/api.ts. Whatever the interface asks, engine.ts answers.
import type { Push } from "../../ui/src/types.ts";
import { answer, listen } from "./engine.ts";

export const inApp = false, mac = true, hasPages = false;
export const call = async <T = void>(method: string, args: object = {}): Promise<T> => structuredClone(await answer(method, args as never)) as T;
export function inTurn() { return <T = void>(method: string, args: object = {}) => call<T>(method, args); }
export interface PagePlace { x: number; y: number; width: number; height: number; scale: number }
export interface PageNow { url: string; title: string; loading: boolean; back: boolean; forward: boolean; failed: boolean }
const nothing = async () => {};
export const pages = { open: nothing, place: nothing, go: nothing, now: async () => null, close: nothing };
export const ready = () => parent.postMessage({ orson: "ready" }, location.origin);
export const subscribe = async (on: (p: Push) => void) => listen((p) => on(structuredClone(p)));
export const onMenu = () => {}, onFull = () => {}, onThread = () => {};
export const pickFolder = async () => { throw new Error("A web page can’t open your folders. The app can."); };
export const openLicenses = async () => { throw new Error("Only the app has these."); };
export async function openUrl(url: string) { if (/^https?:\/\/(?!localhost)/.test(url)) window.open(url, "_blank", "noopener"); }
