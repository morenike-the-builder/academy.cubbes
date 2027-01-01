"use client";
import { useState } from "react";
import { BOXES, BOX_ORDER } from "@/content/course";
import type { Box, Track } from "@/content/types";
import { checkAiList, checkCompare, scoreSort, wordCount } from "@/lib/feedback";
import { copyText } from "@/lib/share";
import { update, type Learner } from "@/lib/store";
import { Area, BOX_CUBE, Button, Chip, Choice, Cube, Field, Icon, Note, Panel, cx } from "../ui";
import { Frame } from "./frame";

export const an = (job: string) => (/^[aeiou]/i.test(job) ? `an ${job}` : `a ${job}`);
export const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Three boxes: the idea the whole course is built on. */
export const BoxCards = () => (
  <ul className="grid gap-3 md:grid-cols-3">{BOX_ORDER.map((b) => <li key={b} className={cx("flex flex-col gap-1.5 rounded-xl p-5", b === "ai" ? "bg-tint" : b === "both" ? "bg-aqua" : "bg-mist")}><Cube color={BOX_CUBE[b]} size={34} /><strong className="mt-1 font-semibold">{BOXES[b].name}</strong><span>{BOXES[b].text}</span></li>)}</ul>
);
export const BoxPicker = ({ value, onPick, label }: { value?: Box; onPick: (b: Box) => void; label: string }) => (
  <div role="group" aria-label={`Who does it: ${label}`} className="grid grid-cols-3 gap-2">{BOX_ORDER.map((b) => <Chip key={b} on={value === b} onClick={() => onPick(b)} className="!px-2 !text-center">{BOXES[b].short}</Chip>)}</div>
);

/* ---------- Lesson 1 ---------- */
function PickCareers({ l, track }: { l: Learner; track: Track }) {
  const [own, setOwn] = useState("");
  const toggle = (name: string) => update((s) => ({ picks: s.picks.includes(name) ? s.picks.filter((p) => p !== name) : s.picks.length < 2 ? [...s.picks, name] : s.picks }));
  const custom = l.picks.filter((p) => !track.careers.some((c) => c.name === p));
  const add = () => { const t = own.trim(); if (!t || l.picks.length > 1 || l.picks.some((p) => same(p, t))) return; toggle(t); setOwn(""); };
  return <>
    <p>Read what each person does on a Tuesday. Pick the two you’d like to test.</p>
    <ul className="flex flex-col gap-3">{track.careers.map((c) => {
      const on = l.picks.includes(c.name), full = l.picks.length > 1 && !on;
      return <li key={c.name}><button type="button" aria-pressed={on} disabled={full} onClick={() => toggle(c.name)} className={cx("flex w-full gap-4 rounded-xl border-2 p-5 text-left", on ? "border-blue bg-tint" : "border-transparent bg-soft", !full && !on && "hover:border-blue")}>
        <span className={cx("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border-2", on ? "border-blue bg-blue text-white" : "border-body bg-white")}>{on && <Icon name="check" size={17} weight={3.2} />}</span>
        <span><strong className="block text-xl font-semibold leading-snug">{c.name}</strong><span>{c.tuesday}</span></span></button></li>;
    })}</ul>
    {custom.map((c) => <Chip key={c} on onClick={() => toggle(c)}>{c} (tap to remove)</Chip>)}
    {l.picks.length < 2 && <Panel className="flex flex-col gap-3"><Field label="None of these?" hint="Type a job you’re curious about." value={own} onChange={(e) => setOwn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} /><Button look="line" onClick={add} disabled={!own.trim()}>Add this job</Button></Panel>}
  </>;
}
export const Lesson1 = () => <Frame id="l1" done={{ title: "You have two careers to test" }} steps={(l, track) => [
  { title: "Careers you haven’t heard of", body: <><p>Most students can name two or three jobs for their course. There are many more, and some of them may suit you better.</p><p>Don’t choose by the title. A title tells you very little.</p><Note tone="aqua"><strong className="block text-2xl font-semibold leading-snug">Ask what the person does on an ordinary Tuesday.</strong><span>Most working days are ordinary.</span></Note></> },
  { title: "Pick two", can: l.picks.length === 2, why: `${l.picks.length} of 2`, body: <PickCareers l={l} track={track} /> },
  { title: "Why these two?", can: l.picks.every((p) => wordCount(l.because[p] ?? "") >= 3), why: "Finish both sentences", body: <>{l.picks.map((p) => <Area key={p} rows={3} label={p} hint="I’d enjoy this because on a normal day I would…" value={l.because[p] ?? ""} onChange={(e) => update((s) => ({ because: { ...s.because, [p]: e.target.value } }))} />)}</> },
  { title: "Before you plan", body: <><p>Some careers need a professional body’s exams or registration. Check this before you plan around one.</p><Panel><strong className="block font-semibold">In {track.department}</strong><p className="mt-1">{track.licence}</p></Panel></> },
]} />;

/* ---------- Lesson 2 ---------- */
function MyTasks({ l }: { l: Learner }) {
  const [text, setText] = useState("");
  const add = () => { const t = text.trim(); if (!t) return; update((s) => ({ myTasks: [...s.myTasks, t] })); setText(""); };
  return <>
    <ol className="flex flex-col">{l.myTasks.map((t, i) => <li key={i} className="flex items-center gap-3 border-t border-line py-2"><span className="w-7 font-semibold text-blue">{i + 1}</span><span className="min-w-0 flex-1">{t}</span><button type="button" aria-label={`Remove ${t}`} onClick={() => update((s) => ({ myTasks: s.myTasks.filter((_, k) => k !== i) }))} className="flex size-11 items-center justify-center text-body"><Icon name="close" size={18} /></button></li>)}</ol>
    {l.myTasks.length < 12 && <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); add(); }}><Field label={`Task ${l.myTasks.length + 1}`} hint="Start with an action, such as “Match” or “Call”." value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="done" /><Button type="submit" look="line" disabled={!text.trim()}><Icon name="plus" size={20} />Add task</Button></form>}
  </>;
}
const MISSING = ["The work with people", "Making tea for the office", "Using a computer"];
function AiList({ l, track }: { l: Learner; track: Track }) {
  const [seen, setSeen] = useState(false);
  const r = checkAiList(track, l.aiWrong, l.aiMissing);
  const change = (c: Parameters<typeof update>[0]) => { setSeen(false); update(c); };
  return <>
    <p>AI made its own list for the same job. <strong className="font-semibold">Two tasks are wrong.</strong> Tap them.</p>
    <ul className="grid gap-2.5">{track.aiList.map((t, i) => <li key={t}><Choice on={l.aiWrong.includes(i)} onClick={() => change((s) => ({ aiWrong: s.aiWrong.includes(i) ? s.aiWrong.filter((x) => x !== i) : [...s.aiWrong, i] }))}>{t}</Choice></li>)}</ul>
    <div role="group" aria-labelledby="miss"><h2 id="miss" className="mb-3 text-xl">What did AI leave out?</h2><div className="flex flex-wrap gap-2.5">{MISSING.map((m, i) => <Chip key={m} on={l.aiMissing === i} onClick={() => change({ aiMissing: i })}>{m}</Chip>)}</div></div>
    <Button look="line" disabled={!l.aiWrong.length || l.aiMissing === undefined} onClick={() => setSeen(true)}>Check my answers</Button>
    {seen && <Note tone={r.all ? "aqua" : "tint"}>{r.all ? "You found all three. Notice that AI left out the people. That happens a lot." : `You found ${r.found} of 3${r.extra ? `, and marked ${r.extra} that ${r.extra > 1 ? "are" : "is"} fine` : ""}. Look for a foreign office, then for a task that belongs to another job.`}</Note>}
  </>;
}
export const Lesson2 = () => <Frame id="l2" done={{ title: "You can see inside a job" }} steps={(l, track) => [
  { title: "What a job is made of", body: <><p>A job title is a label. The job itself is a set of tasks. Once you can see the tasks, you can tell whether you’d like the work and what you need to learn.</p><p>A good task starts with an action and is small enough to finish in a day.</p><div className="grid gap-3 md:grid-cols-2"><Panel><span className="text-body">Too big</span><strong className="block text-xl font-semibold">Handle the accounts</strong></Panel><Panel className="!bg-aqua"><span>Good</span><strong className="block text-xl font-semibold">Match today’s bank payments to unpaid invoices</strong></Panel></div></> },
  { title: `What does ${an(track.job)} do all week?`, can: l.myTasks.length >= 6, why: `${l.myTasks.length} of 12. You can go on from 6`, next: "See our list", body: <><p>Write up to 12 tasks. Don’t use AI yet. Include at least three that involve talking to people.</p><MyTasks l={l} /></> },
  { title: "Here is our list", body: <><p>Yours can be different, as long as each one is a real action. The last three involve people. Do you have any like them?</p><ol>{track.tasks.map((t, i) => <li key={t} className={cx("flex gap-3 border-t border-line py-2.5", i > 8 && "font-semibold")}><span className="w-7 text-blue">{i + 1}</span><span>{t}</span></li>)}</ol></> },
  { title: "Catch AI’s mistakes", can: l.aiWrong.length > 0 && l.aiMissing !== undefined, why: "Mark the list first", next: "See the answers", body: <AiList l={l} track={track} /> },
  { title: "The answers", body: <><dl className="flex flex-col gap-3">{track.aiWrong.map((w) => <div key={w.index} className="rounded-xl bg-soft p-5"><dt className="text-xl font-semibold">{track.aiList[w.index]}</dt><dd className="mt-1">{w.why}</dd></div>)}<div className="rounded-xl bg-aqua p-5"><dt className="text-xl font-semibold">Missing: the work with people</dt><dd className="mt-1">{track.aiMissing}</dd></div></dl><p>Keep these three checks. You’ll use them again in lesson 4: wrong country, wrong job, missing people.</p></> },
]} />;

/* ---------- Lesson 3 ---------- */
const QUICK_WRONG = [{ t: "Send it. AI did it well.", f: "Well done isn’t the same as right. AI doesn’t know what has happened." }, { t: "Ask AI to decide.", f: "It can list options, but someone has to take responsibility. This one needs a person." }];
export const Lesson3 = () => <Frame id="l3" done={{ title: "You can sort any job now", body: <p>In our own list, AI does 4 of the 12 tasks, people share 5 with AI, and people keep 3.</p> }} steps={(l, track) => {
  const n = track.sort.filter((s) => l.sort[s.task]).length;
  const opts = [{ t: QUICK_WRONG[0].t, f: QUICK_WRONG[0].f }, { t: track.quick.best, f: "Yes. Someone who knows the situation makes the decision." }, QUICK_WRONG[1]];
  return [
    { title: "Who does it: AI, you, or both?", next: "Try it", body: <><p>People ask, “Will AI take this job?” That question is too big. A job is many small tasks, so ask about each task instead. Every task goes in one of three boxes.</p><BoxCards /><div className="border-t border-line pt-5"><strong className="font-semibold">In {track.department}</strong><p>{track.inField}</p></div></> },
    { title: "Sort these five tasks", can: n === 5, why: `${n} of 5`, body: <><p>They all belong to {an(track.job)}. Choose who should do each one.</p><ul className="flex flex-col gap-3">{track.sort.map((s) => { const v = l.sort[s.task]; return <li key={s.task} className="flex flex-col gap-3 rounded-xl bg-soft p-5"><strong className="font-semibold leading-snug">{s.task}</strong><BoxPicker label={s.task} value={v} onPick={(b) => update((x) => ({ sort: { ...x.sort, [s.task]: b } }))} /><p aria-live="polite">{v && <><strong className="font-semibold">{v === s.box ? "Good choice." : `We chose ${BOXES[s.box].short}.`}</strong> {s.why}</>}</p></li>; })}</ul>{n === 5 && <p className="font-semibold">{scoreSort(track.sort, l.sort)} of 5 match ours. A different box is fine if you have a good reason.</p>}</> },
    { title: "One quick check", can: l.quick === 1, why: l.quick === undefined ? "Choose one" : "Try another answer", body: <><p className="text-xl">{track.quick.question}</p><div className="grid gap-3">{opts.map((o, i) => <Choice key={o.t} on={l.quick === i} onClick={() => update({ quick: i })}>{o.t}</Choice>)}</div>{l.quick !== undefined && <Note tone={l.quick === 1 ? "aqua" : "tint"}>{opts[l.quick].f}</Note>}</> },
  ];
}} />;

/* ---------- Week 1 project ---------- */
export function CopyBox({ text }: { text: string }) {
  const [ok, setOk] = useState<boolean | null>(null);
  return <Panel className="flex flex-col items-start gap-3"><p className="whitespace-pre-wrap">{text}</p><Button look="line" onClick={async () => setOk(await copyText(text))}>{ok ? "Copied" : "Copy message"}</Button>{ok === false && <p aria-live="polite" className="text-base">We couldn’t copy it. Press and hold the text instead.</p>}</Panel>;
}
export const askMessage = (l: Learner) => `Good afternoon, sir/ma. My name is ${l.name.trim() || "[your name]"}. ${l.level === "Graduate or NYSC" ? "I studied" : "I study"} ${l.department && l.department !== "Another course" ? l.department : "[your course]"} at [your school], and I’m trying to understand your work better. May I ask one question? Which part of your day takes the most time? Thank you.`;

function Compare({ l, track }: { l: Learner; track: Track }) {
  const c = l.compare, [a, b] = l.picks;
  const set = (x: Partial<Learner["compare"]>) => update((s) => ({ compare: { ...s.compare, ...x } }));
  const ex = track.studyExample;
  return <>
    <Area rows={6} label={a} hint="What would an ordinary day look like? What do they need to know? Where do they work?" value={c.a} onChange={(e) => set({ a: e.target.value })} />
    <Field label={`Where you found this`} hint="A link, or the name of the person you asked." aria-label={`Where you found this: ${a}`} value={c.aSource} onChange={(e) => set({ aSource: e.target.value })} />
    <Area rows={6} label={b} hint="How is it different from the first? What do they need to know? Where do they work?" value={c.b} onChange={(e) => set({ b: e.target.value })} />
    <Field label={`Where you found this`} hint="A link, or the name of the person you asked." aria-label={`Where you found this: ${b}`} value={c.bSource} onChange={(e) => set({ bSource: e.target.value })} />
    <div role="group" aria-labelledby="first"><h2 id="first" className="mb-3 text-xl">I want to test this one first</h2><div className="flex flex-wrap gap-2.5">{l.picks.map((p) => <Chip key={p} on={c.first === p} onClick={() => set({ first: p })}>{p}</Chip>)}</div></div>
    <Area rows={2} label="Because…" value={c.why} onChange={(e) => set({ why: e.target.value })} />
    <details className="rounded-xl bg-soft p-5"><summary className="cursor-pointer font-semibold text-blue">See an example</summary><div className="mt-3 flex flex-col gap-3"><p>{ex.first}</p><p>{ex.second}</p><p className="font-semibold">{ex.choice}</p></div></details>
  </>;
}
const TICKS = [["Open your two careers", "You chose them in lesson 1."], ["Find three facts about each one", "What they do, what they need to know, and where they work. Keep the link or the person’s name."], ["Send one question to someone who does either job", "You can hand in your page before they reply."]];
function Ticks({ l }: { l: Learner }) {
  return <ul className="rounded-xl bg-soft px-5">{TICKS.map(([t, d], i) => { const on = !!l.compare.ticks[i]; return <li key={t} className="border-b border-line last:border-0"><button type="button" role="checkbox" aria-checked={on} onClick={() => update((s) => { const k = [...s.compare.ticks]; k[i] = !on; return { compare: { ...s.compare, ticks: k } }; })} className="flex w-full gap-4 py-4 text-left"><span className={cx("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border-2", on ? "border-ink bg-ink text-white" : "border-body bg-white")}>{on && <Icon name="check" size={17} weight={3.2} />}</span><span><strong className="block font-semibold leading-snug">{t}</strong><span className="text-base text-body">{d}</span></span></button></li>; })}</ul>;
}
/** Shows what is missing after the learner asks for feedback. */
export const Missing = ({ items }: { items: string[] }) => <Note><strong className="block font-semibold">Almost there</strong><ul className="mt-1 flex list-disc flex-col gap-1.5 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul></Note>;

export function Project1() {
  const [tried, setTried] = useState(false);
  return <Frame id="p1" done={{ title: "Week 1 is done" }} steps={(l, track) => {
    const miss = checkCompare(l.compare, l.picks);
    return [
      { title: "Compare two careers", next: "Write my page", body: <><p>Write a short page on {l.picks.join(" and ")}. By the end, you’ll know which one you want to test next. It takes about an hour, and you can stop and come back.</p><h2 className="text-2xl">Do these first</h2><Ticks l={l} /><h2 className="text-2xl">A message you can send</h2><CopyBox text={askMessage(l)} /></> },
      { title: "Your page", next: "Check my page", onNext: () => { setTried(true); return miss.length === 0; }, body: <><Compare l={l} track={track} />{tried && miss.length > 0 && <Missing items={miss} />}</> },
      { title: "Your page is complete", next: "Save my page", can: miss.length === 0, why: "Something is missing. Go back", body: <><p>It has a real day, a source and a reason for each choice. Read it once more before you save.</p><Panel className="flex flex-col gap-4"><div><strong className="text-xl font-semibold">{l.picks[0]}</strong><p className="whitespace-pre-wrap">{l.compare.a}</p></div><div><strong className="text-xl font-semibold">{l.picks[1]}</strong><p className="whitespace-pre-wrap">{l.compare.b}</p></div><p className="font-semibold">I want to test {l.compare.first} first, because {l.compare.why}</p></Panel><Note tone="aqua">Could a friend tell the two jobs apart from your page? Send it to one friend and ask.</Note></> },
    ];
  }} />;
}
