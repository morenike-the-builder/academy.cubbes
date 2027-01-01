import { PartScreen, type PartPath } from "@/components/lessons/parts";
import { PARTS } from "@/content/course";

type P = { params: Promise<{ n: string }> };
const find = (n: string) => PARTS.find((p) => p.kind === "project" && String(p.n) === n);
export const dynamicParams = false;
export const generateStaticParams = () => PARTS.filter((p) => p.kind === "project").map((p) => ({ n: String(p.n) }));
export async function generateMetadata({ params }: P) { return { title: find((await params).n)?.title }; }
export default async function Page({ params }: P) { return <PartScreen path={`project/${(await params).n}` as PartPath} />; }
