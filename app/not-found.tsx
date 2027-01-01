import { LinkButton, Logo } from "@/components/ui";
export default function NotFound() {
  return <main className="wrap flex flex-col items-start gap-6 py-16"><Logo /><h1 className="display">This page doesn’t exist</h1><LinkButton href="/home">Go home</LinkButton></main>;
}
