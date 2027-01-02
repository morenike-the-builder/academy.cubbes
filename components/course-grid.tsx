"use client";
import Link from "next/link";
import { COURSES, PARTS } from "@/content/course";
import { nextPart } from "@/lib/progress";
import { update, useLearner } from "@/lib/store";
import { Button, LinkButton, Photo, cx } from "./ui";

export const vote = (name: string) => update((l) => ({ votes: l.votes.includes(name) ? l.votes.filter((v) => v !== name) : [...l.votes, name] }));
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);

/** The open course large, with the next step on it. The ones still being written sit below, smaller. */
export function CourseGrid() {
  const { learner: l, ready } = useLearner();
  const open = COURSES.filter((c) => c.open), soon = COURSES.filter((c) => !c.open);
  const going = ready && !!l.track, next = going ? nextPart(l) : null, done = going ? PARTS.filter((p) => l.done[p.id]).length : 0;
  return (
    <div className="flex flex-col gap-14 md:gap-20">
      {open.map((c) => (
        <article key={c.id} className="grid overflow-hidden rounded-2xl bg-blue text-white md:grid-cols-[1.1fr_1fr]">
          <Photo eager name={c.photo} alt={c.alt} className="h-72 !rounded-none object-[center_20%] md:h-full md:min-h-[32rem]" />
          <div className="flex flex-col items-start gap-5 p-6 md:justify-center md:p-12">
            <p className="rounded-lg bg-teal px-3 py-1 font-semibold text-ink">{done ? `${done} of ${PARTS.length} parts done` : "Open now"}</p>
            <h3 className="text-[2.9rem] leading-none md:text-[4rem]"><Link href={`/courses/${c.slug}`} className="hover:underline">{c.name}</Link></h3>
            <p className="text-xl leading-snug">{c.text}</p>
            <dl className="w-full">{[["You’ll make", c.make], ["Time", "2 weeks, 2 hours a week"], ["Cost", "Free"]].map(([k, v]) => <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-tint py-3"><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
            <LinkButton look="white" href={going ? next?.href ?? "/work" : `/courses/${c.slug}`} className="w-full md:w-auto">{!going ? "See the course" : !next ? "Open My work" : done ? `Continue: ${next.title}` : "Start lesson 1"}</LinkButton>
          </div>
        </article>
      ))}
      <section>
        <h3 className="text-[2rem] leading-none md:text-[2.6rem]">Opening soon</h3><p className="mb-7 mt-3">All free. Tap the one you want first.</p>
        <ul className="grid gap-x-7 gap-y-9 md:grid-cols-3">{soon.map((c) => { const on = l.votes.includes(c.name); return (
          <li key={c.id} className="grid grid-cols-[7rem_1fr] gap-x-4 md:flex md:flex-col">
            <Photo name={c.photo} alt="" className="h-full min-h-36 object-[center_25%] md:h-64 md:min-h-0" />
            <div className="flex flex-1 flex-col items-start gap-2 md:mt-5"><h4 className="text-2xl font-semibold leading-[1.1] tracking-[-0.03em] md:text-[1.75rem]"><Link href={`/courses/${c.slug}`} className="hover:text-blue">{c.name}</Link></h4><p className="leading-snug">You’ll make {lower(c.make)}.</p>
              <Button look="line" aria-pressed={on} aria-label={`I want ${c.name}`} className={cx("mt-2 md:mt-auto md:translate-y-1", on && "!bg-tint !text-ink")} onClick={() => vote(c.name)}>{on ? "You want this one" : "I want this one"}</Button></div>
          </li>); })}</ul>
      </section>
    </div>
  );
}
