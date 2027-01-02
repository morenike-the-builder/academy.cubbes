"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CAREERS, GOALS, HOURS, LEVELS, QUESTIONS, matchCareers } from "@/content/careers";
import { COURSES, PARTS } from "@/content/course";
import { TRACK_LIST, trackFor } from "@/content/tracks";
import { shareCard } from "@/lib/share";
import { update, useLearner } from "@/lib/store";
import { SaveCard } from "../account";
import { Loading } from "../shell";
import { Button, Chip, Choice, Cube, IS_PREVIEW, Icon, Logo, Panel, cx } from "../ui";

const LAST = QUESTIONS.length + 1;

export function Check() {
  const { learner: l, ready } = useLearner();
  const router = useRouter();
  const [n, setN] = useState(0);
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    head.current?.focus({ preventScroll: true });
  }, [n]);
  const go = (to: number) => { moved.current = true; setN(to); };
  if (!ready) return <Loading />;

  const q = QUESTIONS[n - 1];
  const title = n === 0 ? "What could you do with your course?" : n === LAST ? "Let’s make it fit your life" : q.q;
  const sub = n === 0 ? "Seven quick questions. No account needed." : n === LAST ? "This sets your weekly plan." : "Choose the one that sounds most like you.";
  const can = n === 0 ? !!l.department && !!l.level : n === LAST ? l.goal !== undefined : l.answers[n - 1] !== undefined;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-blue pb-10 pt-6 text-white">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5">
          <div className="flex items-center justify-between"><Link href="/" aria-label="Cubbes Academy, front page" className="flex min-h-11 items-center"><Logo white /></Link><span className="font-semibold">{n + 1} of {LAST + 1}</span></div>
          <div aria-hidden className="flex gap-1.5">{Array.from({ length: LAST + 1 }, (_, i) => <span key={i} className={cx("h-1.5 flex-1 rounded-full bg-white", i > n && "opacity-35")} />)}</div>
          <div><h1 ref={head} tabIndex={-1} className="display outline-none">{title}</h1><p className="mt-3">{sub}</p></div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-5 py-8">
        {n === 0 && <>
          <div role="group" aria-labelledby="g1"><h2 id="g1" className="mb-3 text-xl">What do you study?</h2><div className="flex flex-wrap gap-2.5">{Object.keys(CAREERS).map((d) => <Chip key={d} on={l.department === d} onClick={() => update({ department: d })}>{d}</Chip>)}</div></div>
          <div role="group" aria-labelledby="g2"><h2 id="g2" className="mb-3 text-xl">What level are you in?</h2><div className="flex flex-wrap gap-2.5">{LEVELS.map((d) => <Chip key={d} on={l.level === d} onClick={() => update({ level: d })}>{d}</Chip>)}</div></div>
        </>}
        {q && <div role="group" aria-label={q.q} className="grid gap-3 md:grid-cols-2">{q.options.map(([, text], i) => (
          <Choice key={text} on={l.answers[n - 1] === i} onClick={() => { update((s) => { const a = s.answers.slice(); a[n - 1] = i; return { answers: a }; }); go(n + 1); }}>{text}</Choice>
        ))}</div>}
        {n === LAST && <>
          <div role="group" aria-labelledby="g3"><h2 id="g3" className="mb-3 text-xl">What do you want first?</h2><div className="grid gap-3 md:grid-cols-2">{GOALS.map((g, i) => <Choice key={g.name} on={l.goal === i} onClick={() => update({ goal: i })}>{g.name}</Choice>)}</div></div>
          <div role="group" aria-labelledby="g4"><h2 id="g4" className="mb-3 text-xl">How much time do you have each week?</h2><div className="flex flex-wrap gap-2.5">{HOURS.map((h, i) => <Chip key={h} on={l.hours === i} onClick={() => update({ hours: i })}>{h}</Chip>)}</div></div>
        </>}
        <div className="mt-auto flex items-center justify-between gap-4">
          {n > 0 ? <Button look="text" onClick={() => go(n - 1)}>Back</Button> : <span />}
          <Button disabled={!can} onClick={() => {
            if (n < LAST) return go(n + 1);
            update((s) => ({ checked: true, track: trackFor(s.department)?.id ?? s.track }));
            router.push("/result");
          }}>{n === LAST ? "See my careers" : "Next"}</Button>
        </div>
      </main>
    </div>
  );
}

/** When each project lands, from the hours a learner has. */
export function planWeeks(hours: number) {
  return PARTS.filter((p) => p.kind === "project").map((p, i) => ({ when: hours === 0 ? `Weeks ${i * 2 + 1}–${i * 2 + 2}` : hours === 1 ? `Week ${i + 1}` : "Week 1", part: p }));
}

export function PickTrack() {
  const { learner: l } = useLearner();
  return (
    <Panel className="flex flex-col gap-4">
      <h2 className="text-2xl">Choose an example to learn with</h2>
      <p>Find Your Path isn’t written for {l.department === "Another course" || !l.department ? "your course" : l.department} yet. You can still take it with one of these, and use your own career from lesson 4.</p>
      <div className="flex flex-wrap gap-2.5">{TRACK_LIST.map((t) => <Chip key={t.id} on={l.track === t.id} onClick={() => update({ track: t.id })}>{t.department}</Chip>)}</div>
    </Panel>
  );
}

export function Result() {
  const { learner: l, ready } = useLearner();
  const router = useRouter();
  const [msg, setMsg] = useState("");
  useEffect(() => { if (ready && !l.checked) router.replace("/check"); }, [ready, l.checked, router]);
  if (!ready || !l.checked || !l.department) return <Loading />;
  const cars = matchCareers(l.department, l.answers);
  const after = COURSES.find((c) => c.id === GOALS[l.goal ?? 0].next)!;
  const line = l.department === "Another course" ? "Three careers that fit me:" : `I study ${l.department}. Three careers that fit me:`;
  const noTrack = !trackFor(l.department);
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line"><div className="wrap flex items-center justify-between py-2.5"><Link href="/" aria-label="Cubbes Academy, front page" className="flex min-h-11 items-center"><Logo h={24} /></Link><Link href="/check" className="flex min-h-11 items-center font-semibold text-blue">Start again</Link></div></header>
      <main className="wrap flex-1 py-9">
        <h1 className="display">Three careers that fit you</h1>
        <p className="mb-8 mt-4 text-body">Based on your course and your answers. Some careers need a licence or more exams.</p>
        <div className="grid items-start gap-7 md:grid-cols-[1.65fr_1fr]">
          <div className="flex flex-col gap-4">
            <ol className="flex flex-col gap-3.5">{cars.map((c) => <li key={c.name} className="flex gap-4 rounded-xl bg-soft p-5"><Cube size={36} /><span><strong className="block text-xl font-semibold leading-snug">{c.name}</strong><span className="block">{c.does}</span><span className="block font-semibold text-blue">{c.why}</span></span></li>)}</ol>
            {noTrack && <PickTrack />}
            <Panel>
              <h2 className="mb-3 text-2xl">Your plan</h2>
              <div role="group" aria-label="Hours each week" className="mb-4 flex flex-wrap gap-2.5">{HOURS.map((h, i) => <Chip key={h} on={l.hours === i} onClick={() => update({ hours: i })}>{h}</Chip>)}</div>
              <ol aria-live="polite">
                {planWeeks(l.hours).map((p) => <li key={p.part.id} className="flex gap-4 border-t border-line py-3.5"><span className="w-24 shrink-0 font-semibold text-blue">{p.when}</span><span><strong className="block font-semibold">{p.part.title}</strong><span className="text-base text-body">Project in Find Your Path</span></span></li>)}
                <li className="flex gap-4 border-t border-line py-3.5"><span className="w-24 shrink-0 font-semibold text-blue">After that</span><span><strong className="block font-semibold">{after.name}</strong><span className="text-base text-body">{after.open ? "Open now" : "Opening soon"}</span></span></li>
              </ol>
            </Panel>
          </div>
          <section aria-label="Your card" className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-5 rounded-xl bg-blue p-6 text-white"><Logo white h={24} /><p className="text-2xl font-semibold leading-tight">{line}</p><ul className="flex flex-col gap-2.5">{cars.map((c) => <li key={c.name} className="flex items-center gap-3 font-semibold"><Cube color="teal" size={22} />{c.name}</li>)}</ul><p className="border-t border-tint pt-4 text-base">What could you do with your course? Find out free on Cubbes Academy.</p></div>
            {IS_PREVIEW ? <p>Take a screenshot to share this card.</p> : <Button look="line" full onClick={async () => { const r = await shareCard({ title: line, lines: cars.map((c) => c.name), foot: "What could you do with your course? Find out free on Cubbes Academy.", file: "my-careers.png" }).catch(() => "error"); setMsg(r === "saved" ? "Saved to your device as a picture." : r === "error" ? "That didn’t work. Take a screenshot instead." : ""); }}><Icon name="share" />Share my card</Button>}
            <p aria-live="polite" className="min-h-6 text-base">{msg}</p>
            <SaveCard guestOnly />
          </section>
        </div>
      </main>
      <footer className="safe-b sticky bottom-0 border-t border-line bg-white pt-3"><div className="wrap flex items-center justify-between gap-3"><span className="hidden font-semibold md:block">Next: find out which one is right for you.</span><Button disabled={!l.track} className="w-full md:w-auto" onClick={() => router.push("/home")}>{l.track ? "Start Find Your Path" : "Choose an example first"}</Button></div></footer>
    </div>
  );
}
