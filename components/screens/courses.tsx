"use client";
import Link from "next/link";
import { COURSES, partsOf, type CourseId } from "@/content/course";
import { HALIMA } from "@/content/internship";
import { nextPart, started } from "@/lib/progress";
import { useAccount } from "@/lib/account";
import { ACCOUNTS } from "@/lib/supabase";
import { useLearner } from "@/lib/store";
import { Shell } from "../shell";
import { Chip, Icon, LinkButton, Photo, Button } from "../ui";
import { CvSheet } from "../lessons/internship";
import { CourseGrid, vote } from "../course-grid";

const NEXT = ["Computer Skills for Work", "Create Content and Videos with AI", "Data Analysis for Your Field", "Put Your Boring Work on Autopilot", "Catch the AI", "Run a Project"];

export function Courses() {
  const { learner: l } = useLearner();
  const { who } = useAccount();
  return (
    <Shell>
      <div className="wrap pt-10"><h1 className="display">Courses</h1><p className="mb-8 mt-3 max-w-2xl text-xl leading-snug">Each course has a real project every week.</p><h2 className="sr-only">All courses</h2><CourseGrid /></div>
      <section className="wrap pt-20"><h2 className="text-[2.6rem] leading-none md:text-6xl">What should we teach next?</h2><p className="mb-7 mt-4 text-xl">Tap the ones you want.</p>
        <div className="flex flex-wrap gap-3">{NEXT.map((n) => <Chip key={n} on={l.votes.includes(n)} onClick={() => vote(n)}>{n}</Chip>)}</div>
        <p aria-live="polite" className="mt-5 min-h-7 font-semibold">{NEXT.some((n) => l.votes.includes(n)) && (ACCOUNTS ? (who ? "Your votes are in. The most wanted course opens first." : "Create an account so we can count your votes.") : "Saved on this device.")}</p>
      </section>
    </Shell>
  );
}

const WEEKS: Partial<Record<CourseId, [string, string]>> = { path: ["look around", "choose"], intern: ["get ready", "apply"] };
const DETAIL: Record<Exclude<CourseId, "path" | "intern">, { projects: string[] }> = {
  client: { projects: ["Build your offer page", "Send five offers"] },
  speak: { projects: ["Rewrite three real messages", "Give a two-minute talk"] },
};

export function Course({ slug }: { slug: string }) {
  const { learner: l, ready } = useLearner();
  const c = COURSES.find((x) => x.slug === slug);
  if (!c) return <Shell><div className="wrap flex flex-col items-start gap-5 py-16"><h1 className="display">We don’t have that course</h1><LinkButton href="/courses">See all courses</LinkButton></div></Shell>;
  const parts = partsOf(c.id), next = ready ? nextPart(l, c.id) : parts[0], going = ready && started(l, c.id);
  const first = parts[0];
  const wanted = l.votes.includes(c.name);
  const action = c.open
    ? <LinkButton href={going ? next?.href ?? "/work" : c.id === "path" ? "/check" : first.href} className="w-full md:w-auto">{!going && c.id === "path" ? "Take the Career Check to start" : going && !next ? "Open My work" : !going || next?.id === first.id ? "Start lesson 1" : `Continue: ${next!.title}`}</LinkButton>
    : <Button aria-pressed={wanted} look={wanted ? "line" : "main"} className="w-full md:w-auto" onClick={() => vote(c.name)}>{wanted ? "Saved. You want this one" : "I want this one"}</Button>;
  return (
    <Shell>
      <section className="wrap pt-6">
        <Link href="/courses" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-blue"><Icon name="left" size={20} />All courses</Link>
        <div className="mt-5 grid items-end gap-9 md:grid-cols-[7fr_5fr] md:gap-14">
          <div className="flex flex-col items-start gap-7"><h1 className="hero !text-[clamp(3rem,8vw,6.5rem)]">{c.name}</h1><p className="max-w-lg text-2xl leading-snug">{c.text}</p>{action}</div>
          <Photo eager name={c.photo} alt={c.alt} className="h-80 object-[center_25%] md:h-[30rem]" />
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-x-8 md:grid-cols-4">{[["Cost", "Free"], ["Length", "2 weeks"], ["Lessons", c.open ? "5" : "6"], ["Time", "2 hours a week"]].map(([a, b]) => <div key={a} className="border-t-2 border-ink pb-5 pt-3"><dt className="text-base text-body">{a}</dt><dd className="text-2xl font-semibold leading-tight">{b}</dd></div>)}</dl>
      </section>
      <section className="wrap py-14 md:py-20">
        {c.open ? <>
          {c.id === "intern" && <div className="mb-16 grid items-center gap-8 md:mb-24 md:grid-cols-2 md:gap-14"><div><h2 className="mb-5 text-[2.6rem] leading-none md:text-6xl">You’ll finish with a CV like this.</h2><p className="text-xl">Halima is the student you’ll follow through the course. She’s made up, and she has never had a job. You’ll turn what you’ve done into three lines like hers, then send it to three real places.</p></div><div className="rounded-2xl bg-tint p-4 md:p-8"><CvSheet small cv={HALIMA} /></div></div>}
          <h2 className="mb-10 text-[2.6rem] leading-none md:text-6xl">Five short lessons, two real projects.</h2>
          <div className="grid gap-14 md:grid-cols-2 md:gap-16">{([1, 2] as const).map((w) => (
            <div key={w}><h3 className="mb-4 text-xl text-blue">Week {w}: {WEEKS[c.id]?.[w - 1]}</h3>
              <ol>{parts.filter((p) => p.week === w).map((p) => <li key={p.id} className={p.kind === "project" ? "rounded-[10px] bg-ink text-white" : "border-t border-line"}>
                <Link href={p.href} className={`flex items-center gap-4 py-5 ${p.kind === "project" ? "px-5" : ""}`}><span className="flex-1">{p.kind === "project" && <span className="block text-base font-semibold text-teal">Week {w} project</span>}<strong className="block text-2xl font-semibold leading-tight tracking-[-0.025em]">{p.title}</strong><span className={p.kind === "project" ? "text-line" : "text-body"}>{p.text}</span></span>{ready && l.done[p.id] ? <span className="flex items-center gap-1.5 font-semibold"><Icon name="check" size={20} weight={3} />Done</span> : <Icon name="right" />}</Link>
              </li>)}</ol></div>))}</div>
        </> : <>
          <h2 className="mb-4 text-[2.6rem] leading-none md:text-6xl">This one is still being written.</h2>
          <p className="mb-8 max-w-2xl text-xl">It will have a real project every week:</p>
          <ol>{DETAIL[c.id as Exclude<CourseId, "path" | "intern">].projects.map((p, i) => <li key={p} className="border-t-2 border-ink py-5"><span className="block text-body">Week {i + 1}</span><strong className="text-3xl font-semibold tracking-[-0.03em]">{p}</strong></li>)}</ol>
        </>}
      </section>
    </Shell>
  );
}
