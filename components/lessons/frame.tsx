"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { part, type PartId } from "@/content/course";
import type { Track } from "@/content/types";
import { missingFor, nextPart, trackOf } from "@/lib/progress";
import { finish, update, useLearner, type Learner } from "@/lib/store";
import { PickTrack } from "../screens/check";
import { SaveCard } from "../account";
import { Loading, Shell } from "../shell";
import { Button, Dialog, HelpList, Icon, LinkButton, Panel, cx } from "../ui";

export type Step = { title: string; body: ReactNode; can?: boolean; next?: string; why?: string; onNext?: () => boolean | void };
type Props = { id: PartId; steps: (l: Learner, track: Track) => Step[]; done: { title: string; body?: ReactNode } };

/** One lesson or project: progress bar, one step at a time, help, and a finish screen. */
export function Frame({ id, steps, done }: Props) {
  const { learner: l, ready, saveFailed } = useLearner();
  const router = useRouter();
  const p = part(id);
  const [help, setHelp] = useState(false);
  const [over, setOver] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const at = l.step[id] ?? 0;
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    head.current?.focus({ preventScroll: true });
  }, [at, over]);
  if (!ready) return <Loading />;

  const track = trackOf(l), need = missingFor(l, id);
  if (p.course === "path" && !track) return <Shell><div className="wrap max-w-3xl py-10">{l.checked ? <PickTrack /> : <Panel className="flex flex-col items-start gap-4"><h1 className="text-3xl">Take the Career Check first</h1><p>It tells us which examples to use in your lessons.</p><LinkButton href="/check">Take the Career Check</LinkButton></Panel>}</div></Shell>;
  if (need.length) return <Shell><div className="wrap max-w-3xl py-10"><Panel className="flex flex-col items-start gap-4"><h1 className="text-3xl">{need.length === 1 ? "One thing first" : "A few things first"}</h1><p>“{p.title}” uses what you made in {need.map((n) => `“${n.title}”`).join(", ")}.</p><LinkButton href={need[0].href}>Open “{need[0].title}”</LinkButton></Panel></div></Shell>;

  if (over) {
    const next = nextPart(l, p.course);
    return (
      <div className="flex min-h-dvh flex-col"><main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-5 py-14">
        <span className="flex size-14 items-center justify-center rounded-full bg-teal"><Icon name="check" size={30} weight={3} /></span>
        <h1 ref={head} tabIndex={-1} className="display outline-none">{done.title}</h1>
        {done.body}
        <p className="font-semibold">Saved in My work: {p.saved[0].toLowerCase() + p.saved.slice(1)}.</p>
        <div className="flex flex-col gap-3 md:flex-row">
          {next ? <LinkButton href={next.href}>Next: {next.title}</LinkButton> : <LinkButton href={p.course === "path" ? "/certificate" : "/internship/certificate"}>See my certificate</LinkButton>}
          <LinkButton look="line" href="/home">Go home</LinkButton>
        </div>
        <SaveCard guestOnly />
      </main></div>
    );
  }

  const all = steps(l, track as Track), i = Math.min(at, all.length - 1), s = all[i];
  const go = (to: number) => { moved.current = true; update((x) => ({ step: { ...x.step, [id]: to } })); };
  const next = () => {
    if (s.onNext?.() === false) return;
    if (i < all.length - 1) return go(i + 1);
    moved.current = true;
    finish(id);
    setOver(true);
  };
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-10 border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-2.5">
          <button type="button" onClick={() => router.push("/home")} aria-label="Save and close" className="flex size-11 items-center justify-center"><Icon name="close" /></button>
          <div role="progressbar" aria-label="Progress" aria-valuemin={1} aria-valuemax={all.length} aria-valuenow={i + 1} className="flex flex-1 gap-1.5">{all.map((_, k) => <span key={k} className={cx("h-1.5 flex-1 rounded-full", k <= i ? "bg-blue" : "bg-line")} />)}</div>
          <button type="button" onClick={() => setHelp(true)} className="min-h-11 px-2 font-semibold text-blue">Help me</button>
        </div>
      </header>
      {saveFailed && <p role="alert" className="bg-aqua px-5 py-3 text-center text-base font-semibold">Your browser isn’t letting us save. Your work will be lost when you close this page.</p>}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 pb-12 pt-9">
        <div><p className="font-semibold text-blue">{p.kind === "project" ? `Week ${p.week} project` : `Lesson ${p.n}`}</p><h1 ref={head} tabIndex={-1} className="display mt-1 outline-none">{s.title}</h1></div>
        {s.body}
      </main>
      <footer className="safe-b sticky bottom-0 border-t border-line bg-white pt-3">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5">
          {i > 0 ? <Button look="text" onClick={() => go(i - 1)}>Back</Button> : <span />}
          <div className="flex items-center gap-4"><span aria-live="polite" className="text-right text-base leading-tight text-body">{s.can === false && s.why}</span><Button disabled={s.can === false} onClick={next}>{s.next ?? (i === all.length - 1 ? "Finish" : "Next")}</Button></div>
        </div>
      </footer>
      <Dialog open={help} onClose={() => setHelp(false)} title="Stuck?"><HelpList help={p.help} /></Dialog>
    </div>
  );
}

