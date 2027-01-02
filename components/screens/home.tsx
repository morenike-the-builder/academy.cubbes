"use client";
import Link from "next/link";
import { GOALS } from "@/content/careers";
import { COURSES, PARTS, type Part } from "@/content/course";
import { doneCount, firstName, nextPart, started } from "@/lib/progress";
import { useLearner } from "@/lib/store";
import { FollowUps } from "../lessons/internship";
import { DeadlineCard } from "./opportunities";
import { Scene } from "../hustle-scene";
import { SaveCard } from "../account";
import { Loading, Shell } from "../shell";
import { Cube, Icon, LinkButton, Panel } from "../ui";
import { PickTrack, planWeeks } from "./check";

export function PartRow({ p, done, now }: { p: Part; done: boolean; now: boolean }) {
  return (
    <li className="border-t border-line">
      <Link href={p.href} className="flex items-center gap-4 py-4 hover:text-blue">
        {done ? <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-white"><Icon name="check" size={17} weight={3} /></span>
          : p.kind === "project" ? <Cube color={now ? "teal" : "paleteal"} size={32} />
          : <span className={`size-8 shrink-0 rounded-full border-[3px] ${now ? "border-blue" : "border-line"}`} />}
        <span className="flex-1"><strong className="block font-semibold leading-snug">{p.title}</strong><span className="text-base text-body">{p.kind === "project" ? "Project · about 1 hour" : `Lesson ${p.n} · ${p.minutes} min`}{done && " · Done"}</span></span>
        <Icon name="right" />
      </Link>
    </li>
  );
}
export const ProgressCubes = ({ done }: { done: (id: Part["id"]) => boolean }) => (
  <span role="img" aria-label={`${PARTS.filter((p) => done(p.id)).length} of ${PARTS.length} parts finished`} className="flex gap-1">{PARTS.map((p) => <Cube key={p.id} size={27} color={p.kind === "project" ? (done(p.id) ? "teal" : "paleteal") : done(p.id) ? "blue" : "pale"} />)}</span>
);

/** The internship course, for anyone who has started it, wants an internship, or has finished Find Your Path. */
function InternCard() {
  const { learner: l } = useLearner();
  const on = started(l, "intern"), next = nextPart(l, "intern");
  if (!on && !(l.checked && GOALS[l.goal ?? 0].name === "Get an internship") && nextPart(l)) return null;
  return <Panel className="flex flex-col items-start gap-4"><div><p className="font-semibold text-blue">{next ? (on ? `${doneCount(l, "intern")} of 7 parts done` : "A course for you") : "Finished"}</p><h2 className="mt-1 text-3xl">Get Your First Internship</h2><p className="mt-1">{!next ? "Your CV, your list of places and your certificate are ready." : on ? `Next: ${next.title}.` : "Make a one-page CV and send three applications in two weeks."}</p></div><LinkButton look="line" href={next ? (on ? next.href : "/courses/first-internship") : "/internship/certificate"}>{!next ? "See my certificate" : on ? "Continue this course" : "See the course"}</LinkButton></Panel>;
}

export function Home() {
  const { learner: l, ready } = useLearner();
  if (!ready) return <Shell><Loading /></Shell>;
  const next = nextPart(l), name = firstName(l), week = next?.week ?? 2;
  // Someone who came only for the internship course sees that first.
  const internOnly = !l.checked && started(l, "intern");
  const after = COURSES.find((c) => c.id === GOALS[l.goal ?? 0].next)!;
  return (
    <Shell>
      <div className="bg-blue pb-24 pt-8 text-white md:pt-10"><div className="wrap"><p className="font-semibold">{l.checked ? [l.department, l.level].filter(Boolean).join(" · ") : "Cubbes Academy"}</p><h1 className="display mt-1">{doneCount(l) || doneCount(l, "intern") ? "Welcome back" : "Welcome"}{name && `, ${name}`}</h1></div></div>
      <div className="wrap -mt-14 grid items-start gap-5 md:grid-cols-[1.65fr_1fr]">
        <div className="flex flex-col gap-5">
          {internOnly && <><FollowUps /><InternCard /></>}
          {!l.checked || !l.track ? (
            l.checked ? <PickTrack /> : <Panel className="flex flex-col items-start gap-4"><h2 className="text-3xl">Start with the Career Check</h2><p>Seven quick questions show three careers that fit you, and set your weekly plan.</p><LinkButton href="/check">Take the Career Check</LinkButton></Panel>
          ) : next ? (
            <Panel className="flex flex-col gap-4">
              <div><p className="font-semibold text-blue">{next.kind === "project" ? "Your next project · about 1 hour" : `Your next lesson · ${next.minutes} min`}</p><h2 className="mt-1 text-3xl">{next.title}</h2><p className="mt-1 text-body">{next.kind === "project" ? `Week ${next.week} project` : `Lesson ${next.n} of 5`} in Find Your Path</p></div>
              <div className="flex flex-wrap items-center justify-between gap-4"><ProgressCubes done={(id) => !!l.done[id]} /><LinkButton href={next.href} className="w-full md:w-auto">{doneCount(l) || l.step[next.id] ? "Continue" : "Start"}</LinkButton></div>
            </Panel>
          ) : (
            <Panel className="flex flex-col items-start gap-4"><h2 className="text-3xl">You finished Find Your Path</h2><p>Your skills plan, career card and certificate are ready.</p><div className="flex flex-wrap gap-3"><LinkButton href="/certificate">See my certificate</LinkButton><LinkButton look="line" href="/work">Open My work</LinkButton></div></Panel>
          )}
          {!internOnly && <><FollowUps /><InternCard /></>}
          <section className="grid overflow-hidden rounded-xl bg-ink text-white md:grid-cols-2"><Scene mood="sunset" who="amaka" /><div className="flex flex-col items-start justify-center gap-3 p-5 md:p-6"><h2 className="text-3xl">₦20,000 Hustle</h2><p>Sell zobo on campus. One problem a day. How much can you make?</p><LinkButton look="white" href="/hustle">Play</LinkButton></div></section>
          <DeadlineCard />
          {!internOnly && <Panel><h2 className="mb-3 text-2xl">{next ? "This week" : "Your course"}</h2><ul>{PARTS.filter((p) => !next || p.week === week).map((p) => <PartRow key={p.id} p={p} done={!!l.done[p.id]} now={p.id === next?.id} />)}</ul></Panel>}
        </div>
        <div className="flex flex-col gap-5">
          {!internOnly && <Panel>
            <div className="flex items-baseline justify-between"><h2 className="text-2xl">Your plan</h2><Link href={l.checked ? "/result" : "/check"} className="flex min-h-11 items-center font-semibold text-blue">Change</Link></div>
            <ol>{planWeeks(l.hours).map((p) => <li key={p.part.id} className="flex gap-4 border-t border-line py-3.5"><span className="w-24 shrink-0 font-semibold text-blue">{p.when}</span><span><strong className="block font-semibold leading-snug">{p.part.title}</strong><span className="text-base text-body">{l.done[p.part.id] ? "Done" : "Find Your Path"}</span></span></li>)}
              <li className="flex gap-4 border-t border-line py-3.5"><span className="w-24 shrink-0 font-semibold text-blue">After that</span><span><Link href={`/courses/${after.slug}`} className="block font-semibold leading-snug hover:text-blue">{after.name}</Link><span className="text-base text-body">{after.open ? "Open now" : "Opening soon"}</span></span></li></ol>
          </Panel>}
          <SaveCard />
        </div>
      </div>
    </Shell>
  );
}
