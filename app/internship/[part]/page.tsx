import { InternScreen } from "@/components/lessons/parts";
import { INTERN_PARTS } from "@/content/course";

type P = { params: Promise<{ part: string }> };
const EXTRA: Record<string, string> = { cv: "Your CV", certificate: "Your certificate" };
const key = (href: string) => href.split("/").at(-1)!;
export const dynamicParams = false;
export const generateStaticParams = () => [...INTERN_PARTS.map((p) => key(p.href)), ...Object.keys(EXTRA)].map((part) => ({ part }));
export async function generateMetadata({ params }: P) { const { part } = await params; return { title: EXTRA[part] ?? INTERN_PARTS.find((p) => key(p.href) === part)?.title }; }
export default async function Page({ params }: P) { return <InternScreen part={(await params).part} />; }
