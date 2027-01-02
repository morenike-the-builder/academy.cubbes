"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { LEVELS } from "@/content/careers";
import { ASK_THEM, BEFORE_YOU_GO, DRAFT, HALIMA, INBOX, LOOK, OFFERS, PARTS_OF_MESSAGE, PROOF_IDEAS, PROOF_QUIZ, QUESTIONS, WHY_CALLED } from "@/content/internship";
import { checkCv, checkPitch, checkProof, checkSent, followUp, goodPlaces, studyOf, today, wordCount } from "@/lib/feedback";
import { useListings } from "@/lib/listings";
import { openNow } from "@/lib/opportunities";
import { niceDate } from "@/lib/progress";
import { copyText } from "@/lib/share";
import { update, useLearner, type Learner } from "@/lib/store";
import { Loading, Shell } from "../shell";
import { Area, Button, Chip, Choice, Field, Icon, IS_PREVIEW, LinkButton, Note, Panel, cx } from "../ui";
import { Frame } from "./frame";
import { CopyBox, Missing } from "./week1";

type Intern = Learner["intern"];
const set = (x: Partial<Intern>) => update((s) => ({ intern: { ...s.intern, ...x } }));
const setCv = (x: Partial<Learner["cv"]>) => update((s) => ({ cv: { ...s.cv, ...x } }));
const setProof = (i: number, v: string) => update((s) => { const proofs = [...s.intern.proofs]; proofs[i] = v; return { intern: { ...s.intern, proofs } }; });
const day = (iso: string) => niceDate(`${iso}T12:00:00`).replace(/ \d{4}$/, "");
const Pairs = ({ items }: { items: string[][] }) => <ol className="flex flex-col">{items.map(([a, b], i) => <li key={a} className="flex gap-4 border-t border-line py-3.5"><span className="w-6 shrink-0 text-xl font-semibold text-blue">{i + 1}</span><span><strong className="block font-semibold">{a}</strong>{b}</span></li>)}</ol>;
const Made = () => <p className="text-base text-body">Halima and Clearwell Drinks are made up.</p>;
/** A tick list that remembers. */
function Ticks({ items, on, toggle }: { items: string[]; on: (i: number) => boolean; toggle: (i: number) => void }) {
  return <ul className="rounded-xl bg-soft px-5">{items.map((t, i) => <li key={t} className="border-b border-line last:border-0"><button type="button" role="checkbox" aria-checked={on(i)} onClick={() => toggle(i)} className="flex w-full gap-4 py-4 text-left"><span className={cx("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border-2", on(i) ? "border-ink bg-ink text-white" : "border-body bg-white")}>{on(i) && <Icon name="check" size={17} weight={3.2} />}</span><span className="font-semibold leading-snug">{t}</span></button></li>)}</ul>;
}

/* ---------- The CV ---------- */
type CvText = { name: string; headline: string; contact: string; education: string; proofs: string[]; skills: string; referee: string };
export function CvSheet({ cv, small }: { cv: CvText; small?: boolean }) {
  const H = ({ children }: { children: ReactNode }) => <h3 className="mb-1.5 mt-5 border-b border-ink pb-1 text-base">{children}</h3>;
  return (
    <div className={cx("cv w-full border border-line bg-white leading-snug text-ink", small ? "p-5 text-base" : "p-6 md:p-10")}>
      <p className="text-3xl font-semibold tracking-[-0.03em]">{cv.name}</p><p className="mt-1 font-semibold">{cv.headline}</p><p className="mt-1 break-words text-base">{cv.contact}</p>
      <H>What I’ve done</H><ul className="flex list-disc flex-col gap-1.5 pl-5">{cv.proofs.map((p, i) => <li key={i}>{p}</li>)}</ul>
      <H>Education</H><p>{cv.education}</p>
      <H>Skills</H><p>{cv.skills}</p>
      {cv.referee.trim() && <><H>Someone who knows my work</H><p>{cv.referee}</p></>}
    </div>
  );
}
const course = (l: Learner) => studyOf(l).trim();
export function myCv(l: Learner): CvText {
  const c = l.cv, i = l.intern, grad = l.level === "Graduate or NYSC";
  return {
    name: l.name.trim() || "Your name",
    headline: `${course(l) ? `${course(l)} ${grad ? "graduate" : "student"}` : grad ? "Graduate" : "Student"} looking for ${i.work.trim() || "an internship"}${i.months.trim() ? ` for ${i.months.trim()}` : ""}${i.from.trim() ? ` from ${i.from.trim()}` : ""}`,
    contact: [c.town, c.phone, c.email].map((x) => x.trim()).filter(Boolean).join(". "),
    education: [[course(l), !grad && l.level].filter(Boolean).join(", "), c.school.trim(), c.finish.trim() && `${grad ? "Finished" : "Expected to finish"} in ${c.finish.trim()}`].filter(Boolean).join(". ") + ".",
    proofs: i.proofs.filter((p) => p?.trim()).map((p) => p.trim()), skills: c.skills.trim(), referee: c.referee,
  };
}
export const cvText = (cv: CvText) => [cv.name, cv.headline, cv.contact, "", "WHAT I’VE DONE", ...cv.proofs.map((p) => `• ${p}`), "", "EDUCATION", cv.education, "", "SKILLS", cv.skills, ...(cv.referee.trim() ? ["", "SOMEONE WHO KNOWS MY WORK", cv.referee] : [])].join("\n");

/** The finished CV, on its own page so it prints cleanly. */
export function CvPage() {
  const { learner: l, ready } = useLearner();
  const [ok, setOk] = useState<boolean | null>(null);
  if (!ready) return <Shell><Loading /></Shell>;
  const cv = myCv(l);
  return (
    <Shell><div className="wrap max-w-3xl pt-6">
      <div className="print:hidden"><Link href="/work" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-blue"><Icon name="left" size={20} />My work</Link><h1 className="display mb-6 mt-2">Your CV</h1></div>
      <CvSheet cv={cv} />
      <div className="mt-6 flex flex-col gap-4 print:hidden">
        <div className="flex flex-wrap gap-3">{!IS_PREVIEW && <Button onClick={() => window.print()}>Save as PDF</Button>}<Button look="line" onClick={async () => setOk(await copyText(cvText(cv)))}>{ok ? "Copied" : "Copy the text"}</Button><LinkButton look="line" href="/internship/project-1">Edit my CV</LinkButton></div>
        <p aria-live="polite">{ok === false ? "We couldn’t copy it. Press and hold the text instead." : IS_PREVIEW ? "You can save it as a PDF on the real site." : "On your phone, choose “Save as PDF” as the printer. Name the file with your own name, such as Halima Yusuf CV."}</p>
      </div>
    </div></Shell>
  );
}

/* ---------- Lesson 1 ---------- */
const Aim = ({ l }: { l: Learner }) => <div className="grid gap-4"><Field label="What work do you want?" hint="Finish this: I’m looking for…" placeholder="a lab internship" value={l.intern.work} onChange={(e) => set({ work: e.target.value })} /><div className="grid gap-4 md:grid-cols-2"><Field label="When can you start?" placeholder="June" value={l.intern.from} onChange={(e) => set({ from: e.target.value })} /><Field label="For how long?" placeholder="six months" value={l.intern.months} onChange={(e) => set({ months: e.target.value })} /></div></div>;
export const Intern1 = () => <Frame id="i1" done={{ title: "You know what gets a reply" }} steps={(l) => {
  const pick = l.intern.pick;
  return [
    { title: "You’re the one choosing", next: "Read the messages", body: <><p>Before you apply anywhere, sit on the other side of the desk.</p><p>You’re Mrs Salami. You run the lab at Clearwell Drinks in Ibadan. You have room for one intern, and ten minutes before your next meeting. Three students have written to you.</p><Made /></> },
    { title: "Who would you call?", can: pick === 1, why: pick === undefined ? "Choose one" : "Try another one", body: <><ul className="flex flex-col gap-3">{INBOX.map((m, i) => <li key={m.from}><Choice on={pick === i} onClick={() => set({ pick: i })}><span><span className="block">{m.from}</span><span className="font-normal">{m.text}</span></span></Choice></li>)}</ul>{pick !== undefined && <Note tone={pick === 1 ? "aqua" : "tint"}>{INBOX[pick].say}</Note>}</> },
    { title: "Why Halima got the call", body: <><p>She isn’t the cleverest of the three. We don’t even know. She made it easy to say yes.</p><Pairs items={WHY_CALLED} /></> },
    { title: "This is what you’ll make", body: <><p>Here’s Halima’s CV. By the end of this week you’ll have your own. Notice that she has never had a job.</p><CvSheet small cv={HALIMA} /></> },
    { title: "What do you want?", can: wordCount(l.intern.work) >= 2 && !!l.intern.from.trim(), why: "Fill in the first two", body: <><p>“Anything available” is hard to help with. Choose one kind of work. You can change it later.</p><Aim l={l} /><p className="text-body">If this is for SIWES or IT, ask your department or SIWES office today about your letter and forms. These can take weeks.</p></> },
  ];
}} />;

/* ---------- Lesson 2 ---------- */
function Proofs({ l, show }: { l: Learner; show: boolean }) {
  return <>{[0, 1, 2].map((i) => { const v = l.intern.proofs[i] ?? "", bad = checkProof(v); return <div key={i} className="flex flex-col gap-2"><Area rows={3} label={`Line ${i + 1}`} value={v} onChange={(e) => setProof(i, e.target.value)} />{show && (bad ? <Note>{bad}</Note> : <p className="flex items-center gap-2 font-semibold"><Icon name="check" size={20} weight={3} />This one works</p>)}</div>; })}</>;
}
export function Intern2() {
  const [tried, setTried] = useState(false);
  const [idea, setIdea] = useState<number | null>(null);
  return <Frame id="i2" done={{ title: "You have three lines nobody else can write" }} steps={(l) => {
    const quiz = l.intern.quiz, good = [0, 1, 2].filter((i) => !checkProof(l.intern.proofs[i] ?? "")).length;
    return [
      { title: "Turn what you’ve done into proof", body: <><p>“I don’t have any experience” is almost never true. You’ve organised, taught, sold, tested or looked after something. It counts if you can say exactly what you did.</p><Panel className="!bg-aqua"><strong className="block text-2xl font-semibold leading-snug">What you did, how much, and how it ended.</strong></Panel></> },
      { title: "Which line would you believe?", can: quiz === 2, why: quiz === undefined ? "Choose one" : "Try another one", body: <><p>Halima was class rep. She tried three ways to say so.</p><div className="grid gap-3">{PROOF_QUIZ.map((o, i) => <Choice key={o.text} on={quiz === i} onClick={() => set({ quiz: i })}>{o.text}</Choice>)}</div>{quiz !== undefined && <Note tone={quiz === 2 ? "aqua" : "tint"}>{PROOF_QUIZ[quiz].say}</Note>}</> },
      { title: "Write your three lines", next: "Check my lines", onNext: () => { setTried(true); return good === 3; }, body: <><p>Stuck? Tap something you’ve done.</p><div className="flex flex-wrap gap-2.5">{PROOF_IDEAS.map((x, i) => <Chip key={x.name} on={idea === i} onClick={() => setIdea(idea === i ? null : i)}>{x.name}</Chip>)}</div>{idea !== null && <Note>{PROOF_IDEAS[idea].ask}</Note>}<Proofs l={l} show={tried} /><p className="text-body">Only write what’s true. Someone may ask you about every line.</p></> },
      { title: "Read them as a stranger", body: <><ul className="flex list-disc flex-col gap-3 rounded-xl bg-soft p-6 pl-10 text-xl">{l.intern.proofs.map((p, i) => <li key={i}>{p}</li>)}</ul><p>Which one would make you ask a question? Put that one first on your CV.</p><div className="flex flex-wrap gap-2.5">{l.intern.proofs.slice(1, 3).map((p, i) => <Chip key={i} on={false} onClick={() => update((s) => { const x = [...s.intern.proofs]; const [m] = x.splice(i + 1, 1); return { intern: { ...s.intern, proofs: [m, ...x] } }; })}>Move line {i + 2} to the top</Chip>)}</div></> },
    ];
  }} />;
}

/* ---------- Lesson 3 ---------- */
function Places({ l }: { l: Learner }) {
  const [name, setName] = useState(""), [how, setHow] = useState("");
  const listings = openNow(useListings(), today()).filter((x) => x.kind === "Internships" && !l.reported.includes(x.id) && !l.places.some((p) => p.name === x.org)).slice(0, 3);
  const add = (p: { name: string; how: string }) => update((s) => ({ places: s.places.some((x) => x.name.toLowerCase() === p.name.toLowerCase()) ? s.places : [...s.places, p] }));
  return <>
    {l.places.length > 0 && <ol>{l.places.map((p, i) => <li key={p.name} className="flex items-center gap-3 border-t border-line py-2.5"><span className="w-7 font-semibold text-blue">{i + 1}</span><span className="min-w-0 flex-1 break-words"><strong className="block font-semibold">{p.name}</strong><span className="text-base text-body">{p.how}</span></span><button type="button" aria-label={`Remove ${p.name}`} onClick={() => update((s) => ({ places: s.places.filter((_, k) => k !== i) }))} className="flex size-11 items-center justify-center text-body"><Icon name="close" size={18} /></button></li>)}</ol>}
    {l.places.length < 15 && <form className="flex flex-col gap-4 rounded-xl bg-soft p-5" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || !how.trim()) return; add({ name: name.trim(), how: how.trim() }); setName(""); setHow(""); }}><Field label="Name of the place" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /><Field label="How you’ll reach them" hint="An email, a phone number, a form, or a person who can introduce you." value={how} maxLength={160} onChange={(e) => setHow(e.target.value)} /><Button type="submit" look="line" disabled={!name.trim() || !how.trim()}><Icon name="plus" size={20} />Add this place</Button></form>}
    {listings.length > 0 && <div><h2 className="mb-2 text-xl">Open now on Academy</h2><ul>{listings.map((x) => <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line py-3"><span className="min-w-52 flex-1"><Link href={`/opportunities/${x.id}`} className="font-semibold text-blue underline underline-offset-4">{x.title}</Link><span className="block text-base">{x.org}{x.closes && `. Closes ${day(x.closes)}`}</span></span><Button look="line" aria-label={`Add ${x.org}`} onClick={() => add({ name: x.org, how: "The form on their official page" })}>Add</Button></li>)}</ul></div>}
  </>;
}
export const Intern3 = () => <Frame id="i3" done={{ title: "You have somewhere to write to" }} steps={(l) => {
  const o = l.intern.offers, n = OFFERS.filter((_, i) => o[i] !== undefined).length, right = OFFERS.filter((x, i) => o[i] === x.ok).length;
  return [
    { title: "Find places to apply", body: <><p>Halima’s factory wasn’t advertising. She passed the building on the way to school, and looked up what they do there.</p><p>Look in all three of these. Don’t stop at the first.</p><Pairs items={LOOK} /></> },
    { title: "Real, or walk away?", can: n === OFFERS.length, why: `${n} of ${OFFERS.length}`, body: <><p>Some “internships” only want your money or your details. What would you do with each of these?</p><ul className="flex flex-col gap-3">{OFFERS.map((x, i) => <li key={x.text} className="flex flex-col gap-3 rounded-xl bg-soft p-5"><p className="font-semibold leading-snug">{x.text}</p><div role="group" aria-label={`Offer ${i + 1}`} className="grid grid-cols-2 gap-2"><Chip on={o[i] === true} className="!text-center" onClick={() => set({ offers: { ...o, [i]: true } })}>Looks normal</Chip><Chip on={o[i] === false} className="!text-center" onClick={() => set({ offers: { ...o, [i]: false } })}>Walk away</Chip></div><p aria-live="polite">{o[i] !== undefined && <><strong className="font-semibold">{o[i] === x.ok ? "Yes." : x.ok ? "This one is normal." : "Walk away from this one."}</strong> {x.why}</>}</p></li>)}</ul>{n === OFFERS.length && <p className="font-semibold">{right} of {OFFERS.length} right.</p>}</> },
    { title: "Start your list", can: goodPlaces(l.places) >= 3, why: `${goodPlaces(l.places)} of 3`, body: <><p>Add three places that do the work you want. You’ll get to ten in this week’s project.</p><Places l={l} /></> },
  ];
}} />;

/* ---------- Week 1 project ---------- */
export function InternProject1() {
  const [tried, setTried] = useState(false);
  return <Frame id="ip1" done={{ title: "Your CV is ready", body: <LinkButton look="line" href="/internship/cv" className="self-start">Open my CV</LinkButton> }} steps={(l) => {
    const c = l.cv, miss = checkCv(l), n = goodPlaces(l.places);
    return [
      { title: "Your one-page CV", next: "Check my CV", onNext: () => { setTried(true); return miss.length === 0; }, body: <>
        <p>One page is enough. It only has to get you a call. This takes about an hour, and you can stop and come back.</p>
        <h2 className="text-2xl">You</h2>
        <Field label="Your full name" autoComplete="name" value={l.name} onChange={(e) => update({ name: e.target.value })} />
        <div className="grid gap-4 md:grid-cols-2"><Field label="Phone number" type="tel" autoComplete="tel" value={c.phone} onChange={(e) => setCv({ phone: e.target.value })} /><Field label="Email" type="email" autoComplete="email" value={c.email} onChange={(e) => setCv({ email: e.target.value })} /><Field label="Town or city" value={c.town} onChange={(e) => setCv({ town: e.target.value })} /><Field label="Your course" value={studyOf(l)} onChange={(e) => setCv({ study: e.target.value })} /><Field label="Your school" value={c.school} onChange={(e) => setCv({ school: e.target.value })} /><Field label="Year you finish" hint="Leave it out if you’re not sure." inputMode="numeric" maxLength={4} value={c.finish} onChange={(e) => setCv({ finish: e.target.value })} /></div>
        <div role="group" aria-label="Your level"><h3 className="mb-3 text-lg">Your level</h3><div className="flex flex-wrap gap-2.5">{LEVELS.map((x) => <Chip key={x} on={l.level === x} onClick={() => update({ level: x })}>{x}</Chip>)}</div></div>
        <p className="text-body">You don’t need your age, religion, state of origin or a photo, unless the place asks for them.</p>
        <h2 className="text-2xl">What you want</h2><Aim l={l} />
        <h2 className="text-2xl">What you’ve done</h2><Proofs l={l} show={tried} />
        <h2 className="text-2xl">The rest</h2>
        <Area rows={2} label="Skills" hint="Things you could show someone today. Add the languages you speak." value={c.skills} onChange={(e) => setCv({ skills: e.target.value })} />
        <Field label="Someone who knows your work" hint="A lecturer or someone you’ve worked for. Ask them first. You can leave this empty." value={c.referee} onChange={(e) => setCv({ referee: e.target.value })} />
        {tried && miss.length > 0 && <Missing items={miss} />}</> },
      { title: "Read it once more", can: miss.length === 0, why: "Something is missing. Go back", body: <><CvSheet cv={myCv(l)} /><Note tone="aqua">Ask a friend to read it for 20 seconds, then close it. What do they remember? If it isn’t your best line, move that line up.</Note></> },
      { title: "Ten places", next: "Save my list", can: n >= 5, why: n >= 5 ? "" : `${n} of 10. You can go on from 5`, body: <><p>You have {n} {n === 1 ? "place" : "places"}. Ten gives you a fair chance, because some won’t reply. Mix big and small.</p><Places l={l} /></> },
    ];
  }} />;
}

/* ---------- Lesson 4 ---------- */
export function Intern4() {
  const [tried, setTried] = useState(false);
  return <Frame id="i4" done={{ title: "You have a message worth sending" }} steps={(l) => {
    const cut = l.intern.cut, right = DRAFT.every((d, i) => d.cut === cut.includes(i)), miss = checkPitch(l.pitch.to, l.pitch.text), n = wordCount(l.pitch.text);
    const write = (x: Partial<Learner["pitch"]>) => update((s) => ({ pitch: { ...s.pitch, ...x } }));
    return [
      { title: "Write a message they’ll answer", body: <><p>Your message will often be read on a phone, between two other things. Four short parts are enough.</p><Pairs items={PARTS_OF_MESSAGE} /></> },
      { title: "Cut two lines", can: right, why: cut.length < 2 ? `${cut.length} of 2` : "Not those two. Try again", body: <><p>This was Halima’s first try. Two lines tell Mrs Salami nothing useful. Tap them.</p><ul className="grid gap-2.5">{DRAFT.map((d, i) => <li key={d.text}><Choice on={cut.includes(i)} onClick={() => set({ cut: cut.includes(i) ? cut.filter((x) => x !== i) : [...cut, i].slice(-2) })}><span className={cx(cut.includes(i) && "line-through")}>{d.text}</span></Choice></li>)}</ul>{right && <Note tone="aqua">Yes. One could be about anyone. The other gives Mrs Salami a reason to say no.</Note>}</> },
      { title: "Write yours", next: "Check my message", onNext: () => { setTried(true); return miss.length === 0; }, body: <><div role="group" aria-labelledby="to"><h2 id="to" className="mb-3 text-xl">Who is it for?</h2><div className="flex flex-wrap gap-2.5">{l.places.map((p) => <Chip key={p.name} on={l.pitch.to === p.name} onClick={() => write({ to: p.name })}>{p.name}</Chip>)}</div></div>
        <Area rows={9} label="Your message" hint={<span className={n > 120 ? "font-semibold text-ink" : undefined}>{n} of 120 words</span>} value={l.pitch.text} onChange={(e) => write({ text: e.target.value })} />
        {tried && miss.length > 0 && <Missing items={miss} />}
        <details className="rounded-xl bg-soft p-5"><summary className="cursor-pointer font-semibold text-blue">See Halima’s message</summary><p className="mt-3">{HALIMA.message}</p></details>
        <p className="text-body">You can ask AI to check your spelling. Don’t let it add things you haven’t done.</p></> },
      { title: "Side by side", body: <><Panel><span className="text-body">Yours</span><p className="whitespace-pre-wrap">{l.pitch.text}</p></Panel><Panel className="!bg-aqua"><span>Halima’s</span><p>{HALIMA.message}</p></Panel><p>Read yours out loud. Change anything you wouldn’t say to a person. For each new place, change the part about them and choose the proof that fits.</p></> },
    ];
  }} />;
}

/* ---------- Lesson 5 ---------- */
export const Intern5 = () => <Frame id="i5" done={{ title: "You’re ready to talk to them" }} steps={(l) => {
  const ok = QUESTIONS.filter((_, i) => wordCount(l.answers3[i] ?? "") >= 15).length, ready = l.intern.ready;
  return [
    { title: "Get ready for the interview", body: <><p>Mrs Salami called. Halima has an interview on Thursday.</p><p>They already like her CV. Now they want to know two things: is it true, and would we enjoy working with her?</p><p>You can’t guess every question, but three come up again and again.</p></> },
    { title: "Three questions", can: ok === 3, why: `${ok} of 3. Write 15 words or more for each`, body: <>{QUESTIONS.map((q, i) => <div key={q.q} className="flex flex-col gap-3 rounded-xl bg-soft p-5"><Area rows={4} label={q.q} hint={q.tip} value={l.answers3[i] ?? ""} onChange={(e) => update((s) => { const a = [...s.answers3]; a[i] = e.target.value; return { answers3: a }; })} /><details><summary className="cursor-pointer font-semibold text-blue">What Halima said</summary><p className="mt-2">{q.halima}</p></details></div>)}</> },
    { title: "Ask them something too", body: <><p>At the end, they’ll ask if you have any questions. Say yes. Choose two of these.</p><ul className="flex list-disc flex-col gap-2 pl-5 text-xl">{ASK_THEM.map((q) => <li key={q}>{q}</li>)}</ul><p>It’s fine to ask about a stipend. Ask about the work first.</p></> },
    { title: "Before you go", can: ready.includes(4), why: "Practise out loud first", body: <><p>Tick what you’ve done. You can come back for the others when you have a date.</p><Ticks items={BEFORE_YOU_GO} on={(i) => ready.includes(i)} toggle={(i) => set({ ready: ready.includes(i) ? ready.filter((x) => x !== i) : [...ready, i] })} /><Note>If anyone asks you to pay, or changes the place to a private house or hotel, don’t go.</Note></> },
  ];
}} />;

/* ---------- Week 2 project ---------- */
export const followUpText = (l: Learner, to: string) => `Good morning. My name is ${l.name.trim() || "[your name]"}. I wrote to ${to} last week about ${l.intern.work.trim() || "an internship"}${l.intern.from.trim() ? ` from ${l.intern.from.trim()}` : ""}. Is there still a chance, or should I write to someone else? Thank you.`;
export function InternProject2() {
  const [tried, setTried] = useState(false);
  return <Frame id="ip2" done={{ title: "You’ve applied to three places", body: <><p>Well done. Keep going down your list while you wait.</p><p>We’ll remind you on Home when it’s time to follow up.</p></> }} steps={(l) => {
    const miss = checkSent(l.sent), rows = [0, 1, 2].map((i) => l.sent[i] ?? { to: "", on: "" });
    const row = (i: number, x: Partial<{ to: string; on: string }>) => update((s) => { const a = [0, 1, 2].map((k) => s.sent[k] ?? { to: "", on: "" }); a[i] = { ...a[i], ...x }; return { sent: a }; });
    return [
      { title: "Apply to three places", next: "I’m ready to send", body: <><p>Choose three places from your list. For each one:</p><Pairs items={[["Change the message", "New name, new reason, and the proof that fits."], ["Attach your CV", "Name the file with your own name."], ["Send it in the morning", "On a working day, if you can."], ["Write down the date", "You’ll need it to follow up."]]} /><div className="flex flex-wrap gap-3"><LinkButton look="line" href="/internship/cv">Open my CV</LinkButton></div><h2 className="text-2xl">Your message from lesson 4</h2><CopyBox text={l.pitch.text} /></> },
      { title: "What you’ve sent", next: "Save my applications", onNext: () => { setTried(true); return miss.length === 0; }, body: <><p>Fill this in as you send them. It can take a few days. We keep what you’ve written.</p>{rows.map((r, i) => <Panel key={i} className="flex flex-col gap-4"><div role="group" aria-label={`Application ${i + 1}`}><h2 className="mb-3 text-xl">Application {i + 1}</h2><div className="flex flex-wrap gap-2.5">{l.places.filter((p) => p.name === r.to || !rows.some((x) => x.to === p.name)).map((p) => <Chip key={p.name} on={r.to === p.name} onClick={() => row(i, { to: r.to === p.name ? "" : p.name })}>{p.name}</Chip>)}</div></div>{r.to && <Field type="date" label="When you sent it" max={today()} value={r.on} onChange={(e) => row(i, { on: e.target.value })} />}{r.to && r.on && <p className="font-semibold">Follow up on {day(followUp(r.on))}.</p>}</Panel>)}{tried && miss.length > 0 && <Missing items={miss} />}</> },
      { title: "If nobody replies", body: <><p>No reply usually means busy, not no. Wait one week, then send this once:</p><CopyBox text={followUpText(l, rows[0].to || "you")} /><p>If it’s still quiet a week later, move to the next place on your list. You have {Math.max(0, l.places.length - 3)} more.</p><p>When someone says no, thank them and ask if they know another place that takes students. They may know someone.</p></> },
    ];
  }} />;
}

/** On Home, from the day a follow-up is due until two weeks later. */
export function FollowUps() {
  const { learner: l, ready } = useLearner();
  const now = today(), due = ready ? l.sent.filter((s) => { if (!s.to || !s.on) return false; const d = followUp(s.on); return d <= now && now <= followUp(followUp(d)); }) : [];
  if (!due.length) return null;
  return <Panel><h2 className="mb-2 text-2xl">Time to follow up</h2><p className="mb-4">If they haven’t replied, send one short message to {due.map((s) => s.to).join(", ")}.</p><CopyBox text={followUpText(l, due[0].to)} /></Panel>;
}
