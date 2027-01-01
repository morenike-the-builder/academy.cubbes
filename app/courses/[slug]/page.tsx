import { notFound } from "next/navigation";
import { Course } from "@/components/screens/courses";
import { COURSES } from "@/content/course";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: P) { const { slug } = await params; return { title: COURSES.find((c) => c.slug === slug)?.name }; }
export default async function Page({ params }: P) {
  const { slug } = await params;
  if (!COURSES.some((c) => c.slug === slug)) notFound();
  return <Course slug={slug} />;
}
