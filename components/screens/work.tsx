"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { BOXES, BOX_ORDER, INTERVIEW, LAST_QUESTIONS, part, partsOf, type CourseId, type PartId } from "@/content/course";
import { cardNumbers, followUp } from "@/lib/feedback";
import { QUESTIONS } from "@/content/internship";
import { careerOf, doneCount, finished, niceDate, started, trackOf } from "@/lib/progress";
import { useAccount } from "@/lib/account";
import { shareCard } from "@/lib/share";
import { reset, update, useLearner, type Learner } from "@/lib/store";
import { AccountPanel, SaveCard } from "../account";
import { InstallButton } from "../pwa";
import { Loading, Shell } from "../shell";
import { Button, Cube, Dialog, Field, Icon, IS_PREVIEW, LinkButton, Logo, Panel } from "../ui";

const P = ({ t, children }: { t: string; children: ReactNode }) => <div><h3 className="text-lg">{t}</h3><div className="whitespace-pre-wrap">{children}</div></div>;
const dayText = (iso: string) => niceDate(`${iso}T12:00:00`);

function Piece({ id, l }: { id: PartId; l: Learner }) {
  const track = trackOf(l), career = careerOf(l);
  if (id === "l1") return <>{l.picks.map((p) => <P key={p} t={p}>I’d enjoy this because on a normal day I would {l.because[p]}</P>)}</>;
  if (id === "l2") return <P t={`What ${/^[aeiou]/.test(track?.job ?? "") ? "an" : "a"} ${track?.job} does`}>{l.myTasks.map((t) => `• ${t}`).join("\n")}</P>;
  if (id === "l3") return <>{track?.sort.map((s) => <P key={s.task} t={s.task}>{l.sort[s.task] && BOXES[l.sort[s.task]].name}</P>)}</>;
  if (id === "p1") { const second = l.picks.find((x) => x !== l.picks[0]); return <><P t={l.picks[0]}>{l.compare.a}{"\n"}<span className="text-body">Source: {l.compare.aSource}</span></P><P t={second ?? ""}>{l.compare.b}{"\n"}<span className="text-body">Source: {l.compare.bSource}</span></P><P t="What I’ll test first">{l.compare.first}, because {l.compare.why}</P></>; }
  if (id === "l4") return <>{BOX_ORDER.map((b) => <P key={b} t={BOXES[b].name}>{(l.lists[career] ?? []).filter((t) => t.box === b).map((t) => `• ${t.text}`).join("\n") || "Nothing here"}</P>)}{l.interview.notes.map((n, i) => n && <P key={i} t={INTERVIEW[i]}>{n}</P>)}</>;
  if (id === "l5") return <><P t={track?.day.title ?? ""}>{l.day.message}</P><P t="What I noticed">{l.day.reflect.filter(Boolean).join("\n")}</P></>;
  if (id === "i1") return <P t="I’m looking for">{[l.intern.work, l.intern.from && `From ${l.intern.from}`, l.intern.months && `For ${l.intern.months}`].filter(Boolean).join("\n")}</P>;
  if (id === "i2") return <P t="What I’ve done">{l.intern.proofs.map((p) => `• ${p}`).join("\n")}</P>;
  if (id === "i3") return <P t="My list">{l.places.map((p) => `• ${p.name}: ${p.how}`).join("\n")}</P>;
  if (id === "ip1") return <><p>Your CV has its own page, so you can save it as a PDF.</p><LinkButton href="/internship/cv" className="self-start">Open my CV</LinkButton></>;
  if (id === "i4") return <P t={`To ${l.pitch.to || "the first place on my list"}`}>{l.pitch.text}</P>;
  if (id === "i5") return <>{QUESTIONS.map((q, i) => <P key={q.q} t={q.q}>{l.answers3[i]}</P>)}</>;
  if (id === "ip2") return <>{l.sent.filter((s) => s.to).map((s) => <P key={s.to} t={s.to}>{s.on ? `Sent ${dayText(s.on)}\nFollow up ${dayText(followUp(s.on))}` : "Not sent yet"}</P>)}</>;
  return <>{BOX_ORDER.map((b) => l.plan.skills[b] && <P key={b} t={l.plan.skills[b]!.name}>{l.plan.skills[b]!.how}{"\n"}By {dayText(l.plan.skills[b]!.by)}</P>)}{track && LAST_QUESTIONS(track.department).map((q, i) => <P key={q.q} t={q.q}>{l.plan.answers[i]}</P>)}</>;
}

export function CareerCard() {
  const { learner: l } = useLearner();
  const [msg, setMsg] = useState("");
  const n = cardNumbers(l.lists[careerOf(l)]);
  const who = l.department && l.department !== "Another course" ? (l.level === "Graduate or NYSC" ? `I studied ${l.department}. ` : `I’m studying ${l.department}. `) : "";
  const text = `${who}AI will do ${n.ai} of ${n.total} tasks in the job I want. I’m building skills for the other ${n.rest}.`;
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-5 rounded-xl bg-blue p-6 text-white"><Logo white h={24} /><p className="text-[1.75rem] font-semibold leading-[1.15] tracking-[-0.02em]">{text}</p><div aria-hidden className="flex flex-wrap gap-1.5">{Array.from({ length: n.total }, (_, i) => <Cube key={i} size={28} color={i < n.ai ? "white" : "teal"} />)}</div><p className="text-base">What about your course? Find out free on Cubbes Academy.</p></div>
      {IS_PREVIEW ? <p>Take a screenshot to share this card.</p> : <Button full onClick={async () => { const r = await shareCard({ title: text, cubes: { ai: n.ai, rest: n.rest }, foot: "What about your course? Find out free on Cubbes Academy.", file: "my-career-card.png" }).catch(() => "error"); setMsg(r === "saved" ? "Saved to your device as a picture." : r === "error" ? "That didn’t work. Take a screenshot instead." : ""); }}><Icon name="share" />Share my card</Button>}
      <p aria-live="polite" className="min-h-6 text-base">{msg}</p>
    </div>
  );
}

const COURSE = { path: "Find Your Path", intern: "Get Your First Internship", client: "", speak: "" };
const CERT = { path: "/certificate", intern: "/internship/certificate" };

export function Work() {
  const { learner: l, ready } = useLearner();
  const [open, setOpen] = useState<PartId | null>(null);
  if (!ready) return <Shell><Loading /></Shell>;
  // Courses they've started, and Find Your Path for anyone who hasn't started any.
  const mine = (["path", "intern"] as const).filter((c) => started(l, c)), show = (mine.length ? mine : (["path"] as const)).flatMap((c) => partsOf(c));
  const done = show.filter((p) => l.done[p.id]), todo = show.filter((p) => !l.done[p.id]), label = (p: (typeof show)[number]) => `${mine.length > 1 ? `${COURSE[p.course]}. ` : ""}${p.kind === "project" ? `Week ${p.week} project` : `Lesson ${p.n}`}`;
  return (
    <Shell>
      <div className="wrap pt-10"><h1 className="display">My work</h1><p className="mb-8 mt-3 text-body">Everything you’ve made, ready to show someone.</p>
        <div className="grid items-start gap-8 md:grid-cols-[1.65fr_1fr]">
          <div className="flex flex-col gap-8">
            {done.length > 0 && <section><h2 className="mb-3 text-2xl">Finished</h2><ul className="flex flex-col gap-3">{done.map((p) => <li key={p.id}><button type="button" onClick={() => setOpen(p.id)} className="flex w-full items-center gap-4 rounded-xl bg-soft p-5 text-left hover:bg-tint"><Cube color={p.kind === "project" ? "teal" : "blue"} size={34} /><span className="flex-1"><strong className="block font-semibold leading-snug">{p.saved}</strong><span className="text-base text-body">{label(p)} · {niceDate(l.done[p.id]!)}</span></span><Icon name="right" /></button></li>)}</ul></section>}
            {todo.length > 0 && <section><h2 className="mb-3 text-2xl">Coming up</h2><ul className="flex flex-col gap-3">{todo.map((p) => <li key={p.id} className="flex items-center gap-4 rounded-xl bg-soft p-5"><Cube color={p.kind === "project" ? "paleteal" : "pale"} size={34} /><span><strong className="block font-semibold leading-snug">{p.saved}</strong><span className="text-base text-body">{label(p)}</span></span></li>)}</ul></section>}
          </div>
          <div className="flex flex-col gap-5">
            {finished(l) && <CareerCard />}
            {(mine.length ? mine : (["path"] as const)).map((c) => finished(l, c) ? <LinkButton key={c} look="line" full href={CERT[c]}>See my {COURSE[c]} certificate</LinkButton> : <Panel key={c}><h2 className="text-2xl">{COURSE[c]} certificate</h2><p className="mb-4 mt-2">Finish all five lessons and both projects. {7 - doneCount(l, c)} left.</p><LinkButton look="line" full href={partsOf(c).find((p) => !l.done[p.id])!.href}>Continue</LinkButton></Panel>)}
          </div>
        </div>
      </div>
      <Dialog open={!!open} onClose={() => setOpen(null)} title={open ? part(open).saved : ""}>
        {open && <><div tabIndex={0} className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto"><Piece id={open} l={l} /></div><LinkButton look="line" href={part(open).href}>Open and edit</LinkButton></>}
      </Dialog>
    </Shell>
  );
}

const MADE: Partial<Record<CourseId, string>> = { path: "with a page comparing two careers and a skills plan with dates.", intern: "with a one-page CV and three applications to real places." };
export function Certificate({ course = "path" }: { course?: "path" | "intern" }) {
  const { learner: l, ready } = useLearner();
  if (!ready) return <Shell><Loading /></Shell>;
  const parts = partsOf(course), left = parts.filter((p) => !l.done[p.id]), ok = !left.length, name = l.name.trim();
  return (
    <Shell>
      <div className="wrap max-w-3xl pt-6"><Link href="/work" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-blue"><Icon name="left" size={20} />My work</Link><h1 className="display mb-6 mt-2">Your certificate</h1>
        {!ok ? <Panel className="flex flex-col items-start gap-4"><p>You’ll get it when you finish all five lessons and both projects. {left.length} left.</p><LinkButton href={course === "path" ? "/home" : left[0].href}>Continue</LinkButton></Panel> : <>
          {!name && <Panel className="mb-5"><Field label="Your full name" hint="Write it the way you want it on the certificate." defaultValue="" autoComplete="name" onBlur={(e) => update({ name: e.target.value })} /></Panel>}
          <div className="rounded-xl border-t-[14px] border-blue bg-soft p-7 md:p-10"><Logo /><p className="mt-9 text-body">Certificate of Completion</p><p className="text-4xl font-semibold tracking-[-0.03em] md:text-5xl">{name || "Your name"}</p><p className="mt-5 max-w-lg text-xl">finished <strong className="font-semibold">{COURSE[course]}</strong> {MADE[course]}</p><dl className="mt-7 grid grid-cols-2 gap-4 border-t border-line pt-5"><div><dt className="text-base text-body">Projects</dt><dd className="font-semibold">2 of 2</dd></div><div><dt className="text-base text-body">Date</dt><dd className="font-semibold">{niceDate(parts.map((p) => l.done[p.id]!).sort().at(-1)!)}</dd></div></dl><p className="mt-6 text-base text-body">Issued by Cubbes Academy. This is a professional skills certificate, not an academic degree.</p></div>
          <p className="mt-5 text-body">Employers can’t check this certificate online yet. We’re working on a link for that.</p><div className="mt-5"><SaveCard guestOnly /></div>
        </>}
      </div>
    </Shell>
  );
}

export function Profile() {
  const { learner: l, ready } = useLearner();
  const [ask, setAsk] = useState(false);
  const { who } = useAccount();
  if (!ready) return <Shell><Loading /></Shell>;
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(l, null, 2)], { type: "application/json" })); a.download = "my-academy-work.json"; a.click(); };
  return (
    <Shell>
      <div className="wrap flex max-w-3xl flex-col gap-5 pt-10"><h1 className="display mb-2">Profile</h1>
        <Panel><Field label="Your full name" hint="This goes on your certificate." autoComplete="name" value={l.name} onChange={(e) => update({ name: e.target.value })} /></Panel>
        <Panel><dl className="grid gap-4 md:grid-cols-3">{[["Course", l.department], ["Level", l.level], ["Examples from", trackOf(l)?.department]].map(([a, b]) => <div key={a}><dt className="text-base text-body">{a}</dt><dd className="font-semibold">{b ?? "Not chosen"}</dd></div>)}</dl><LinkButton look="line" href="/check" className="mt-5">Change my answers</LinkButton></Panel>
        {!IS_PREVIEW && <Panel className="flex flex-col gap-3"><h2 className="text-2xl">Put it on your phone</h2><InstallButton /></Panel>}
        <AccountPanel />
        <Panel className="flex flex-col items-start gap-3"><h2 className="text-2xl">Your data</h2><p>{who ? "We save your answers in your account, so you can open them on any device." : "Your answers stay on this device. We don’t send them anywhere."} <Link href="/privacy" className="font-semibold text-blue underline underline-offset-4">What we keep</Link></p><div className="flex flex-wrap gap-3">{!IS_PREVIEW && <Button look="line" onClick={download}>Download my work</Button>}<Button look="line" onClick={() => setAsk(true)}>Delete my work</Button></div></Panel>
      </div>
      <Dialog open={ask} onClose={() => setAsk(false)} title="Delete all your work?"><p>Your lessons, projects and certificate will be removed{who ? ", here and in your account" : " from this device"}. You can’t undo this.</p><div className="flex flex-wrap gap-3"><Button onClick={() => { reset(); setAsk(false); }}>Delete it all</Button><Button look="line" onClick={() => setAsk(false)}>Keep my work</Button></div></Dialog>
    </Shell>
  );
}
