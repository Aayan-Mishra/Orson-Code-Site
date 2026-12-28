import Link from "next/link";
import { Footer, Nav } from "@/components/bits";

export default function NotFound() {
  return <><Nav /><main className="wrap band min-h-[70vh] pt-44!"><h1 className="big">Nobody’s working on this page.</h1><p className="lead mt-7">It may have moved, or it was never here. <Link href="/" className="text-ink underline decoration-white/30 underline-offset-4">Go to the start</Link></p></main><Footer /></>;
}
