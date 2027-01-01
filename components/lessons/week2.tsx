"use client";
import { useState } from "react";
import { BOXES, BOX_ORDER, INTERVIEW, LAST_QUESTIONS } from "@/content/course";
import type { Box, Track } from "@/content/types";
import { cardNumbers, checkAnswer, checkMessage, checkSkills, today, wordCount } from "@/lib/feedback";
import { careerOf, draftList } from "@/lib/progress";
import { update, type Learner, type Task } from "@/lib/store";
import { CareerCard } from "../screens/work";
import { Area, BOX_CUBE, Button, Chip, Cube, Field, Icon, Note, Panel } from "../ui";
import { Frame } from "./frame";
import { BoxPicker, CopyBox, Missing, an, askMessage } from "./week1";

/* ---------- Lesson 4 ---------- */
const listOf = (l: Learner) => l.lists[careerOf(l)] ?? draftList(careerOf(l));
const saveList = (career: string, change: (t: Task[]) => Task[]) => update((s) => ({ career, lists: { ...s.lists, [career]: change(s.lists[career] ?? draftList(career)) } }));

function MyList({ l }: { l: Learner }) {
  const [text, setText] = useState("");
  const [edit, setEdit] = useState<number | null>(null);
  const career = careerOf(l), list = listOf(l);
  return <>
    <ol className="flex flex-col gap-3">{list.map((t, i) => <li key={i} className="flex flex-col gap-3 rounded-xl bg-soft p-4">
      <div className="flex items-start gap-2">{edit === i ? <Field className="flex-1" label={`Task ${i + 1}`} value={t.text} autoFocus onChange={(e) => saveList(career, (x) => x.map((y, k) => (k === i ? { ...y, text: e.target.value } : y)))} onBlur={() => setEdit(null)} onKeyDown={(e) => e.key === "Enter" && setEdit(null)} /> : <strong className="flex-1 pt-2 font-semibold leading-snug">{t.text || "Empty task"}</strong>}
        <button type="button" onClick={() => setEdit(edit === i ? null : i)} className="min-h-11 px-2 font-semibold text-blue" aria-label={`Edit ${t.text}`}>Edit</button>
        <button type="button" onClick={() => { setEdit(null); saveList(career, (x) => x.filter((_, k) => k !== i)); }} className="flex size-11 items-center justify-center text-body" aria-label={`Remove ${t.text}`}><Icon name="close" size={18} /></button></div>
      <BoxPicker label={t.text} value={t.box} onPick={(b) => saveList(career, (x) => x.map((y, k) => (k === i ? { ...y, box: b } : y)))} />
    </li>)}</ol>
    {list.length < 12 && <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); const t = text.trim(); if (!t) return; saveList(career, (x) => [...x, { text: t }]); setText(""); }}><Field label={`Add task ${list.length + 1}`} value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit" look="line" disabled={!text.trim()}><Icon name="plus" size={20} />Add task</Button></form>}
  </>;
}
const note = (i: number, v: string) => update((s) => { const notes = [...s.interview.notes]; notes[i] = v; return { interview: { ...s.interview, notes } }; });

export const Lesson4 = () => <Frame id="l4" done={{ title: "Your list has met the real world" }} steps={(l) => {
  const career = careerOf(l), list = listOf(l), sorted = list.filter((t) => t.box && t.text.trim()).length, iv = l.interview;
  const answered = iv.notes.filter((n) => wordCount(n ?? "") > 2).length;
  const hasDraft = draftList(career).length > 0;
  return [
    { title: "Ask someone who does the job", next: "Open the list", onNext: () => saveList(career, (x) => x), body: <><p>So far you’ve worked on an example job. Now use the career you want to test.</p><div role="group" aria-label="Career to test" className="flex flex-wrap gap-2.5">{[...new Set([...l.picks, career])].map((p) => <Chip key={p} on={p === career} onClick={() => update({ career: p })}>{p}</Chip>)}</div><p>{hasDraft ? "We’ve drafted a list of 12 tasks. It’s only a guess. A person who does the job can correct it in ten minutes." : "You’ll write a list of 12 tasks. A person who does the job can correct it in ten minutes."}</p></> },
    { title: `12 tasks: ${career}`, can: list.length === 12 && sorted === 12, why: list.length < 12 ? `${list.length} of 12 tasks` : `${sorted} of 12 sorted`, body: <><p>Fix anything that looks wrong: wrong country, wrong job, missing people. Then choose who does each task.</p><MyList l={l} /></> },
    { title: "Get ready to ask", body: <><p>Speak to them by phone, voice note or in person. Send this first:</p><CopyBox text={askMessage(l).replace("May I ask one question? Which part of your day takes the most time?", "May I have ten minutes to ask six short questions?")} /><h2 className="text-2xl">Before you start</h2><ul className="flex list-disc flex-col gap-2 pl-5"><li>Ask before you record.</li><li>Don’t ask for company secrets, customers’ names or the person’s salary.</li><li>Meet in a public place or at their office, or talk by phone.</li><li>Ask about yesterday, not “usually”. You’ll get a truer answer.</li></ul><p><strong className="font-semibold">Where to find someone:</strong> a past student of your department, a lecturer who has worked outside school, a family friend, your church or mosque, or LinkedIn.</p></> },
    { title: "Six questions", can: iv.waiting || answered >= 3, why: `${answered} of 6. You can go on from 3`, body: <><p>Write short notes while they talk.</p>{INTERVIEW.map((q, i) => <Area key={q} rows={2} label={`${i + 1}. ${q}`} value={iv.notes[i] ?? ""} onChange={(e) => note(i, e.target.value)} />)}<Panel className="flex flex-col items-start gap-3"><strong className="font-semibold">Nobody has replied yet?</strong><p>Carry on for now. Come back to this lesson from My work when they do.</p><Chip on={iv.waiting} onClick={() => update({ interview: { ...iv, waiting: !iv.waiting } })}>I’m still waiting for a reply</Chip></Panel></> },
    { title: "What did they change?", can: wordCount(iv.changed) >= 3 || (iv.waiting && answered < 3), why: "Write one change", body: iv.waiting && answered < 3 ? <><p>Your list isn’t checked yet. When someone replies, come back and fix it.</p><Note>Ask a second person today. Two messages are better than one.</Note></> : <><Area label="Write one thing on your list that was wrong or missing." hint="If they agreed with every task, ask which one a beginner would get wrong." value={iv.changed} onChange={(e) => update({ interview: { ...iv, changed: e.target.value } })} /><p>Then go back to your list and fix it.</p><Button look="line" onClick={() => update((s) => ({ step: { ...s.step, l4: 1 } }))}>Fix my list</Button></> },
  ];
}} />;

/* ---------- Lesson 5 ---------- */
function DayWork({ l, track }: { l: Learner; track: Track }) {
  const d = track.day;
  if (d.kind === "write") return <Panel><p className="text-xl">{d.intro}</p></Panel>;
  const pick = (k: string, v: string) => update((s) => ({ day: { ...s.day, answers: { ...s.day.answers, [k]: v } } }));
  const all = d.items.every((i) => l.day.answers[i.label]);
  return <>
    <p>{d.intro}</p>
    {d.tables.map((t) => <div key={t.caption} className="overflow-x-auto rounded-xl bg-soft p-4"><table className="w-full text-left"><caption className="mb-2 text-left text-xl font-semibold">{t.caption}</caption><thead><tr>{t.head.map((h) => <th key={h} scope="col" className="py-2 pr-3 text-base font-medium text-body">{h}</th>)}</tr></thead><tbody>{t.rows.map((r) => <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className="py-2.5 pr-3">{c}</td>)}</tr>)}</tbody></table></div>)}
    <h2 className="text-2xl">Your decision</h2>
    <ul className="flex flex-col gap-3">{d.items.map((i) => { const v = l.day.answers[i.label]; return <li key={i.label} className="flex flex-col gap-3 rounded-xl bg-soft p-4"><strong className="font-semibold">{i.label}</strong><div role="group" aria-label={i.label} className="flex flex-wrap gap-2">{d.choices.map((c) => <Chip key={c} on={v === c} onClick={() => pick(i.label, c)}>{c}</Chip>)}</div>{all && <p><strong className="font-semibold">{v === i.answer ? "Yes." : `We chose “${i.answer}”.`}</strong> {i.why}</p>}</li>; })}</ul>
    {all && <p aria-live="polite" className="font-semibold">{d.items.filter((i) => l.day.answers[i.label] === i.answer).length} of {d.items.length} match ours.</p>}
    {d.note && <p className="text-base text-body">{d.note}</p>}
  </>;
}
const REFLECT = ["Which part did you enjoy?", "Which part made you want to stop?", "Would you do this again tomorrow?"];
export function Lesson5() {
  const [tried, setTried] = useState(false);
  return <Frame id="l5" done={{ title: "You’ve done your first piece of real work", body: <p>If you didn’t enjoy it, that’s useful to know now. You can go back to your second career, or choose different skills in your plan.</p> }} steps={(l, track) => {
    const d = track.day, n = wordCount(l.day.message), miss = checkMessage(d, l.day.message);
    const sorted = d.kind === "write" ? 1 : d.items.filter((i) => l.day.answers[i.label]).length, total = d.kind === "write" ? 1 : d.items.length;
    return [
      { title: "Try it for one day", next: "Start the task", body: <><p>Reading about a job isn’t the same as doing it. Today you’ll do one small piece of real work. Then notice how it felt.</p><p>Do it yourself first. Don’t use AI until you’ve finished.</p><Panel><span className="text-body">Today you are</span><strong className="block text-2xl font-semibold">{an(track.job)}</strong></Panel></> },
      { title: d.title, can: sorted === total, why: `${sorted} of ${total}`, body: <DayWork l={l} track={track} /> },
      { title: "Now write the message", next: "Check my message", onNext: () => { setTried(true); return miss.length === 0; }, body: <><Area rows={8} label={d.messagePrompt} hint={d.kind === "write" ? <span className={n > d.maxWords ? "font-semibold text-ink" : undefined}>{n} of {d.maxWords} words</span> : "Could they act on it without calling you?"} value={l.day.message} onChange={(e) => update((s) => ({ day: { ...s.day, message: e.target.value } }))} />{tried && miss.length > 0 && <Missing items={miss} />}</> },
      { title: "Compare it with ours", body: <><Panel><span className="text-body">Yours</span><p className="whitespace-pre-wrap">{l.day.message}</p></Panel><Panel className="!bg-aqua"><span>Ours</span><p>{d.example}</p></Panel>{d.kind === "write" && <div><h2 className="mb-2 text-xl">A good one does this</h2><ul className="flex list-disc flex-col gap-1.5 pl-5">{d.good.map((g) => <li key={g}>{g}</li>)}</ul></div>}<p>What does yours do better? What would you borrow from ours?</p></> },
      { title: "How did it feel?", can: REFLECT.every((_, i) => l.day.reflect[i]?.trim()), why: "Answer all three", body: <><p>One line for each is enough.</p>{REFLECT.map((q, i) => <Field key={q} label={q} value={l.day.reflect[i] ?? ""} onChange={(e) => update((s) => { const r = [...s.day.reflect]; r[i] = e.target.value; return { day: { ...s.day, reflect: r } }; })} />)}</> },
    ];
  }} />;
}

/* ---------- Week 2 project ---------- */
const WHY: Record<Box, string> = { ai: "Learn to check the work, so you can spot a mistake.", both: "Learn to give AI clear instructions and correct its draft.", person: "Practise it with real people." };
function SkillBox({ b, l, track }: { b: Box; l: Learner; track: Track }) {
  const cur = l.plan.skills[b];
  const set = (x: Partial<{ name: string; how: string; by: string }>) => update((s) => ({ plan: { ...s.plan, skills: { ...s.plan.skills, [b]: { name: "", how: "", by: "", ...s.plan.skills[b], ...x } } } }));
  // Ready-made ideas belong to the example job. The learner's own tasks come from lesson 4.
  const mine = listOf(l).filter((t) => t.box === b).slice(0, 4);
  return <Panel className="flex flex-col gap-4">
    <div className="flex gap-4"><Cube color={BOX_CUBE[b]} size={36} /><div><h2 className="text-xl">From “{BOXES[b].name}”</h2><p>{WHY[b]}</p></div></div>
    <div role="group" aria-label={`Skill from ${BOXES[b].name}`} className="flex flex-wrap gap-2.5">
      {track.skills[b].map((s) => <Chip key={s.name} on={cur?.name === s.name} onClick={() => set({ name: s.name, how: s.how })}>{s.name}</Chip>)}
      {mine.map((t) => <Chip key={t.text} on={cur?.name === t.text} onClick={() => set({ name: t.text, how: "" })}>{t.text}</Chip>)}
    </div>
    {cur?.name && <><Area rows={2} label="How I’ll practise" value={cur.how} onChange={(e) => set({ how: e.target.value })} /><Field type="date" label="By when" min={today()} value={cur.by} onChange={(e) => set({ by: e.target.value })} /></>}
  </Panel>;
}
export function Project2() {
  const [tried, setTried] = useState(false);
  const [asked, setAsked] = useState(false);
  return <Frame id="p2" done={{ title: "You finished the course", body: <><p>Your skills plan is saved. This is your career card.</p><CareerCard /></> }} steps={(l, track) => {
    const miss = checkSkills(l.plan), n = cardNumbers(listOf(l));
    const dep = l.department && l.department !== "Another course" ? l.department : track.department;
    const qs = LAST_QUESTIONS(dep), nudge = qs.map((_, i) => checkAnswer(dep, i, l.plan.answers[i] ?? ""));
    return [
      { title: "Make your skills plan", next: "Choose my skills", body: <><p>You sorted 12 tasks for {careerOf(l)}. Here’s how they came out.</p><ul className="grid grid-cols-3 gap-3">{BOX_ORDER.map((b) => <li key={b} className="rounded-xl bg-soft p-4"><Cube color={BOX_CUBE[b]} size={30} /><strong className="mt-2 block text-4xl font-semibold">{listOf(l).filter((t) => t.box === b).length}</strong><span className="leading-tight">{BOXES[b].name}</span></li>)}</ul><p>Now choose three skills, one from each box, and decide when you’ll practise them.</p>{n.ai === n.total && <Note>You put every task under AI. Go back to lesson 4 and check that with someone who does the job.</Note>}</> },
      { title: "Choose three skills", next: "Check my plan", onNext: () => { setTried(true); return miss.length === 0; }, body: <><p>“Get better at Excel” isn’t a plan. “Match 20 payments by Friday” is.</p>{BOX_ORDER.map((b) => <SkillBox key={b} b={b} l={l} track={track} />)}{tried && miss.length > 0 && <Missing items={miss} />}</> },
      { title: "Three last questions", next: "Finish the course", onNext: () => { setAsked(true); return nudge.every((x) => !x); }, body: <><p>Answer in your own words. One or two sentences each.</p>{qs.map((q, i) => <div key={q.q} className="flex flex-col gap-2"><Area rows={3} label={q.q} value={l.plan.answers[i] ?? ""} onChange={(e) => update((s) => { const a = [...s.plan.answers]; a[i] = e.target.value; return { plan: { ...s.plan, answers: a } }; })} />{asked && nudge[i] && <Note>{nudge[i]}</Note>}</div>)}</> },
    ];
  }} />;
}
