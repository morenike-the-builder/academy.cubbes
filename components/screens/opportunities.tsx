"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { COURSES } from "@/content/course";
import { CAREERS, LEVELS } from "@/content/careers";
import { today } from "@/lib/feedback";
import { SAMPLE, report, useListings } from "@/lib/listings";
import { KINDS, PLACES, SKILLS, TIMES, calendarFile, daysLeft, isOpen, leftText, match, openNow, rank, reminders, type LeftOut, type Listing } from "@/lib/opportunities";
import { niceDate } from "@/lib/progress";
import { update, useLearner, type Learner, type SavedStatus } from "@/lib/store";
import { Loading, Shell } from "../shell";
import { Area, Button, Chip, Dialog, Field, IS_PREVIEW, Icon, LinkButton, Note, Panel, Photo, cx } from "../ui";

const date = (iso: string) => niceDate(`${iso}T12:00:00`).replace(/ \d{4}$/, "");
const Sample = () => (SAMPLE ? <p className="mt-8 text-base text-body">These are sample listings. The organisations are made up.</p> : null);
const Back = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-blue"><Icon name="left" size={20} />{children}</Link>;

export function Badge({ checked }: { checked: boolean }) {
  return checked
    ? <span className="inline-flex items-center gap-2 rounded-lg bg-ink px-3 py-1.5 text-base font-semibold leading-snug text-white"><Icon name="check" size={18} weight={3} />Checked by Cubbes</span>
    : <span className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-dashed border-body bg-white px-3 py-1.5 text-base font-semibold leading-snug"><Icon name="eye" size={18} />Found by AI. Check before you apply</span>;
}
const where = (l: Listing) => [l.org, l.places.join(" or "), l.time].filter(Boolean).join(". ");
const toggleSave = (l: Listing) => update((s) => {
  const saved = { ...s.saved };
  if (saved[l.id]) delete saved[l.id];
  else saved[l.id] = { title: l.title, org: l.org, closes: l.closes, status: "Preparing", ticks: [] };
  return { saved };
});

function Gate({ children }: { children: (l: Learner) => ReactNode }) {
  const { learner, ready } = useLearner();
  return <Shell>{ready ? children(learner) : <Loading />}</Shell>;
}

/** One listing in a list. Without answers from the learner it says who can apply, not why it fits. */
function Row({ x, l, fits, careful }: { x: Listing; l: Learner; fits?: string; careful?: string }) {
  const days = x.closes ? daysLeft(x.closes, today()) : null;
  return (
    <li className="grid items-start gap-x-9 gap-y-5 border-t-2 border-ink py-7 md:grid-cols-[9.5rem_1fr_13rem]">
      <p className="flex items-baseline gap-2 leading-tight md:block">{days === null ? <strong className="text-2xl font-semibold">No deadline given</strong> : <><strong className={cx("block text-[4rem] font-semibold leading-[0.9] tracking-[-0.05em]", days < 14 && "text-blue")}>{days}</strong><span className="block md:mt-2">{days === 1 ? "day" : "days"} left<span className="hidden text-body md:block">Closes {date(x.closes!)}</span></span></>}</p>
      <div className="flex min-w-0 flex-col items-start gap-3"><h3 className="text-[1.8rem] leading-none md:text-4xl"><Link href={`/opportunities/${x.id}`} className="hover:text-blue">{x.title}</Link></h3><p>{where(x)}.</p><Badge checked={x.status === "checked"} />{fits && <p className="mt-1"><strong className="font-semibold">Why it fits:</strong> {fits}</p>}{!fits && x.who && <p className="mt-1"><strong className="font-semibold">For:</strong> {x.who}</p>}{careful && <p className="-mt-1"><strong className="font-semibold">Be careful:</strong> {careful}</p>}{fits && x.needs[0] && <p className="-mt-1"><strong className="font-semibold">You’ll need:</strong> {x.needs[0][0].toLowerCase() + x.needs[0].slice(1)}.</p>}</div>
      <div className="flex gap-2.5 md:flex-col"><LinkButton href={`/opportunities/${x.id}`} aria-label={`See ${x.title}`} className="flex-1 !px-3 md:flex-none">See details</LinkButton><Button look="line" aria-pressed={!!l.saved[x.id]} aria-label={`Save ${x.title}`} className={cx("flex-1 !px-3 md:flex-none", l.saved[x.id] && "!bg-tint !text-ink")} onClick={() => toggleSave(x)}>{l.saved[x.id] ? "Saved" : "Save"}</Button></div>
    </li>
  );
}

/* ---------- Start and matches ---------- */
function Start({ l }: { l: Learner }) {
  const [kind, setKind] = useState("All");
  const all = openNow(useListings().filter((x) => !l.reported.includes(x.id)), today()), show = all.filter((x) => kind === "All" || x.kind === kind);
  const kinds = KINDS.filter((k) => all.some((x) => x.kind === k)), checked = all.some((x) => x.status === "checked"), saved = Object.keys(l.saved).length;
  return (
    <div className="wrap pt-10">
      <div className="grid items-center gap-10 md:grid-cols-[1.15fr_1fr] md:gap-16">
        <div className="flex flex-col items-start gap-6"><h1 className="hero !text-[clamp(3.2rem,8vw,5.8rem)]">Find things you can apply for.</h1><p className="max-w-lg text-2xl leading-snug">Internships, scholarships, fellowships and first jobs for students and recent graduates.</p><LinkButton href="/opportunities/about" className="w-full md:w-auto">Show the ones that fit me</LinkButton><p className="max-w-md text-body">It takes a few questions. You don’t need a CV.</p></div>
        <Photo eager name="client.jpg" alt="A young man working on a laptop" className="hidden object-[center_30%] md:block md:h-[26rem]" />
      </div>
      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-4"><h2 className="text-[2.6rem] leading-none md:text-[3.5rem]">{all.length} open now</h2>{saved > 0 && <LinkButton look="line" href="/opportunities/saved">Saved ({saved})</LinkButton>}</div>
        {kinds.length > 1 && <div role="group" aria-label="Filter" className="mt-6 flex flex-wrap gap-2.5">{["All", ...kinds].map((k) => <Chip key={k} on={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}</div>}
        <p className="mb-8 mt-6 max-w-2xl">{checked ? "Some of these were checked by a person on our team. " : ""}“Found by AI” means nobody on our team has checked it yet. Open the official page before you apply, and never pay anyone.</p>
        {show.length ? <ul className="border-b-2 border-ink">{show.map((x) => <Row key={x.id} x={x} l={l} />)}</ul> : <Panel><p className="text-xl">Nothing is open right now. Please check again soon.</p></Panel>}
      </section>
      <Sample />
    </div>
  );
}

const OUT: Record<LeftOut["why"], (n: number) => string> = {
  level: (n) => `${n} ${n === 1 ? "is" : "are"} for another level.`, course: (n) => `${n} ${n === 1 ? "is" : "are"} for other courses.`,
  goal: (n) => `${n} ${n === 1 ? "isn’t" : "aren’t"} what you’re looking for.`, closed: (n) => `${n} ${n === 1 ? "has" : "have"} closed.`,
};
function Matches({ l }: { l: Learner }) {
  const all = useListings();
  const [kind, setKind] = useState("All");
  const [only, setOnly] = useState(false);
  const [why, setWhy] = useState(false);
  const { matches, left } = rank(all.filter((x) => !l.reported.includes(x.id)), l, today());
  const show = matches.filter((m) => (kind === "All" || m.listing.kind === kind) && (!only || m.listing.status === "checked"));
  const saved = Object.keys(l.saved).length;
  return (
    <div className="wrap pt-10">
      <div className="flex flex-wrap items-end justify-between gap-5"><div><h1 className="hero !text-[clamp(3.2rem,8vw,5.8rem)]">{show.length} that may fit you</h1><p className="mt-4 text-xl">For {[l.department, l.level].filter(Boolean).join(", ") || "you"}. Best match first. <Link href="/opportunities/about" className="font-semibold text-blue underline underline-offset-4">Change my details</Link></p></div><LinkButton look="line" href="/opportunities/saved" className="w-full md:w-auto">Saved ({saved})</LinkButton></div>
      <div role="group" aria-label="Filter" className="mb-8 mt-7 flex flex-col items-start gap-2">
        <div className="flex flex-wrap gap-2.5">{["All", ...KINDS].map((k) => <Chip key={k} on={kind === k} onClick={() => setKind(k)}>{k}</Chip>)}</div>
        {all.some((x) => x.status === "checked") && <button type="button" role="checkbox" aria-checked={only} onClick={() => setOnly(!only)} className="flex min-h-12 items-center gap-3 text-left font-semibold"><span className={cx("flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-ink", only && "bg-ink text-white")}>{only && <Icon name="check" size={17} weight={3.2} />}</span>Show only the ones checked by Cubbes</button>}
      </div>
      <ul className="border-b-2 border-ink">{show.map((m) => <Row key={m.listing.id} x={m.listing} l={l} fits={m.why[0]} careful={m.careful[0]} />)}</ul>
      {!show.length && <p className="mt-6 text-xl">{matches.length ? "Nothing here. Choose “All” to see the rest." : "Nothing fits right now. Try changing your goals or places."}</p>}
      {left.length > 0 && <Panel className="mt-8"><button type="button" aria-expanded={why} onClick={() => setWhy(!why)} className="min-h-11 text-left text-xl font-semibold">We left out {left.length}. <span className="text-blue underline underline-offset-4">{why ? "Hide" : "See why"}</span></button>{why && <ul className="mt-2 list-disc pl-5">{(Object.keys(OUT) as LeftOut["why"][]).map((k) => { const n = left.filter((x) => x.why === k).length; return n ? <li key={k}>{OUT[k](n)}</li> : null; })}</ul>}</Panel>}
      <Sample />
    </div>
  );
}
export const Opportunities = () => <Gate>{(l) => (l.about.ready ? <Matches l={l} /> : <Start l={l} />)}</Gate>;

/* ---------- What we match on ---------- */
function Pick({ title, all, on, set, other }: { title: string; all: string[]; on: string[]; set: (v: string[]) => void; other?: string }) {
  const [text, setText] = useState("");
  const add = () => { const t = text.trim().slice(0, 60); if (t && !on.includes(t)) set([...on, t]); setText(""); };
  return <div role="group" aria-label={title} className="flex flex-col gap-3"><h3 className="text-xl">{title}</h3><div className="flex flex-wrap gap-2.5">{[...new Set([...all, ...on])].map((x) => <Chip key={x} on={on.includes(x)} onClick={() => set(on.includes(x) ? on.filter((y) => y !== x) : [...on, x])}>{x}</Chip>)}</div>{other && <form className="flex items-end gap-2.5" onSubmit={(e) => { e.preventDefault(); add(); }}><Field className="flex-1" label={other} value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit" look="line" disabled={!text.trim()}>Add</Button></form>}</div>;
}
function AboutForm({ l }: { l: Learner }) {
  const router = useRouter();
  const a = l.about, set = (x: Partial<Learner["about"]>) => update((s) => ({ about: { ...s.about, ...x } }));
  const missing = !l.department ? "Choose your course" : !l.level ? "Choose your level" : !a.kinds.length ? "Choose what you’re looking for" : !a.places.length ? "Choose where you can work" : "";
  return (
    <div className="wrap pt-10"><h1 className="display">Tell us about you</h1><p className="mb-8 mt-3 max-w-xl text-xl">We use this to find things you can apply for. You can change it any time.</p>
      <div className="grid items-start gap-8 md:grid-cols-[1.65fr_1fr]">
        <div className="flex flex-col gap-9">
          <Panel className="flex flex-col gap-6"><h2 className="text-3xl">You</h2>
            <div role="group" aria-label="Your course"><h3 className="mb-3 text-xl">Your course</h3><div className="flex flex-wrap gap-2.5">{Object.keys(CAREERS).map((d) => <Chip key={d} on={l.department === d} onClick={() => update({ department: d })}>{d}</Chip>)}</div></div>
            <div role="group" aria-label="Your level"><h3 className="mb-3 text-xl">Your level</h3><div className="flex flex-wrap gap-2.5">{LEVELS.map((d) => <Chip key={d} on={l.level === d} onClick={() => update({ level: d })}>{d}</Chip>)}</div></div>
            <Field label="Your school" value={a.school} maxLength={120} onChange={(e) => set({ school: e.target.value })} />
            <Pick title="Your skills" all={SKILLS} on={a.skills} set={(skills) => set({ skills })} other="Another skill" />
            <Area label="What have you done so far?" hint="Class rep, church or mosque work, a small business or a project all count. This helps you when you apply." rows={3} maxLength={1000} value={a.story} onChange={(e) => set({ story: e.target.value })} />
          </Panel>
          <section className="flex flex-col gap-7"><h2 className="text-3xl">Your goals</h2><Pick title="What are you looking for?" all={KINDS} on={a.kinds} set={(kinds) => set({ kinds })} /><Pick title="Where can you work?" all={PLACES} on={a.places} set={(places) => set({ places })} other="Another town or city" /><Pick title="When are you free?" all={TIMES} on={a.times} set={(times) => set({ times })} /></section>
        </div>
        <aside className="flex flex-col gap-4"><Panel className="!bg-aqua"><h2 className="mb-2 text-2xl">What we don’t ask for</h2><p>We don’t use your age, religion, photo or state of origin to match you. If a listing has its own rule about one of these, we’ll show you the rule.</p></Panel><Button full disabled={!!missing} onClick={() => { set({ ready: true }); router.push("/opportunities"); }}>See my matches</Button><p aria-live="polite" className="text-body">{missing}</p></aside>
      </div>
    </div>
  );
}
export const AboutMe = () => <Gate>{(l) => <AboutForm l={l} />}</Gate>;

/* ---------- One opportunity ---------- */
const CHECK_FIRST = ["Open the official page", "Confirm the deadline", "Call or email them to ask if it’s real", "Apply only if nobody asks for money"];
function download(l: Listing) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([calendarFile(l, l.closes!)], { type: "text/calendar" }));
  a.download = `${l.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function Detail({ x, l }: { x: Listing; l: Learner }) {
  const [ask, setAsk] = useState(false);
  const now = today(), ok = x.status === "checked", m = match(x, l, now), fits = "score" in m ? m : null;
  const saved = l.saved[x.id], days = x.closes ? daysLeft(x.closes, now) : null, steps = ok ? x.steps : CHECK_FIRST, ticks = (saved?.ticks ?? []).filter((t) => t < steps.length);
  const when = x.closes ? reminders(x.closes, now) : [];
  const course = COURSES.find((c) => c.id === x.course)!;
  const tick = (i: number) => update((s) => {
    const cur = s.saved[x.id] ?? { title: x.title, org: x.org, closes: x.closes, status: "Preparing" as const, ticks: [] };
    return { saved: { ...s.saved, [x.id]: { ...cur, ticks: cur.ticks.includes(i) ? cur.ticks.filter((t) => t !== i) : [...cur.ticks, i] } } };
  });
  return (
    <div className="wrap pt-5"><Back href="/opportunities">{l.about.ready ? "My matches" : "All opportunities"}</Back>
      <div className="mt-3 grid items-start gap-9 md:grid-cols-[1.65fr_1fr] md:gap-14">
        <div className="min-w-0"><h1 className="hero !text-[clamp(3rem,7vw,5.5rem)]">{x.title}</h1><p className="mt-4 text-2xl leading-snug">{where(x)}.</p><p className="mt-3 text-xl font-semibold text-blue md:hidden">{leftText(days)}.{x.closes && ` ${ok ? "Closes" : "AI thinks it closes"} ${date(x.closes)}.`}</p>
          <div className={cx("mt-5 flex flex-col items-start gap-3 rounded-xl p-5", ok ? "bg-aqua" : "border-[1.5px] border-dashed border-body")}><Badge checked={ok} />{ok ? <p>A person opened the official page on {date(x.checkedAt!)}. They confirmed the deadline, and that nobody asks you to pay.</p> : <p><strong className="font-semibold">Nobody on our team has checked this yet.</strong> The details may be wrong. Never pay to apply, and don’t send your BVN, NIN or bank details.</p>}</div>
          <p className="mt-6 text-xl">{x.about}</p>
          {x.who && <section className="mt-9"><h2 className="mb-3 text-3xl">Who can apply</h2><p>{x.who}</p>{!l.about.ready && x.ownRule && <p className="mt-2">Their own rule: {x.ownRule}</p>}</section>}
          {!l.about.ready ? <section className="mt-9">{x.needs.length > 0 && <><h2 className="mb-3 text-3xl">You’ll need</h2><ul className="list-disc pl-5">{x.needs.map((n) => <li key={n}>{n}</li>)}</ul></>}<LinkButton look="line" href="/opportunities/about" className="mt-6">Check if it fits me</LinkButton></section> : <section className="mt-9"><h2 className="mb-3 text-3xl">{fits ? "Why it fits you" : "This may not fit you"}</h2>{fits ? <ul>{fits.why.map((w) => <li key={w} className="flex gap-3 border-t border-line py-2.5"><span className="mt-1 text-blue"><Icon name="check" size={20} weight={3} /></span>{w}</li>)}</ul> : <p>{"why" in m && { closed: "It has closed.", level: "It’s for another level.", course: "It’s for other courses.", goal: "It isn’t one of the things you’re looking for." }[(m as LeftOut).why]}</p>}</section>}
          {l.about.ready && fits && (fits.careful.length > 0 || x.needs.length > 0) && <section className="mt-9"><h2 className="mb-3 text-3xl">Check these</h2><ul className="flex list-disc flex-col gap-1.5 pl-5">{fits.careful.map((c) => <li key={c}>{c}</li>)}{x.needs.map((n) => <li key={n}>You’ll need: {n[0].toLowerCase() + n.slice(1)}.</li>)}</ul></section>}
          <section className="mt-9"><div className="mb-3 flex items-baseline justify-between gap-4"><h2 className="text-3xl">{ok ? "Get ready" : "Do these first"}</h2><span aria-live="polite" className="whitespace-nowrap font-semibold">{ticks.length} of {steps.length}</span></div><ul className="border-b border-line">{steps.map((s, i) => { const on = ticks.includes(i); return <li key={s} className="border-t border-line"><button type="button" role="checkbox" aria-checked={on} onClick={() => tick(i)} className="flex min-h-15 w-full items-center gap-3.5 py-3 text-left text-xl font-semibold leading-snug"><span className={cx("flex size-7.5 shrink-0 items-center justify-center rounded-lg border-2 border-ink", on && "bg-ink text-white")}>{on && <Icon name="check" size={18} weight={3.2} />}</span>{s}</button></li>; })}</ul></section>
        </div>
        <aside className="flex min-w-0 flex-col gap-5">
          <section className="flex flex-col gap-4 rounded-xl bg-blue p-6 text-white"><div>{days !== null && days > 1 ? <><strong className="block text-[5.2rem] font-semibold leading-[0.9] tracking-[-0.05em]">{days}</strong><span className="mt-2 block text-xl font-semibold">days left. {ok ? "Closes" : "AI thinks it closes"} {date(x.closes!)}.</span></> : <strong className="text-3xl font-semibold">{isOpen(x, now) ? leftText(days) : "This has closed"}</strong>}</div>
            <Button look="white" aria-pressed={!!saved} onClick={() => toggleSave(x)}>{saved ? "Saved" : "Save this"}</Button>
            <div aria-live="polite">{saved && when.length > 0 && <><p className="font-semibold">We’ll show a reminder on your Home page from {date(when[0].on <= now ? now : when[0].on)}.</p>{!IS_PREVIEW && <p className="mt-1">For an alarm on your phone, add it to your calendar.</p>}</>}</div>
            {saved && x.closes && days! >= 0 && !IS_PREVIEW && <Button look="white" onClick={() => download(x)}><Icon name="bell" size={20} />Add to my calendar</Button>}
          </section>
          <a href={x.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-13 items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-blue px-6 font-semibold text-blue hover:bg-soft"><Icon name="out" size={20} />Open the official page</a>
          <Panel className="flex flex-col items-start gap-2"><h2 className="text-2xl">Help with this one</h2><p><strong className="block font-semibold">{course.name}</strong>{course.text}{!course.open && " Opening soon."}</p><Link href={`/courses/${course.slug}`} className="flex min-h-11 items-center font-semibold text-blue underline underline-offset-4">See the course</Link></Panel>
          <button type="button" onClick={() => setAsk(true)} className="min-h-11 self-start font-semibold underline underline-offset-4">Something wrong? Tell us</button>
        </aside>
      </div><Sample />
      <Dialog open={ask} onClose={() => setAsk(false)} title="Report this listing?"><p>Report it if the page is broken, the deadline is wrong, or someone asked you to pay. We’ll take it off your list.{!SAMPLE && " For now, your report stays on this device and our team can’t see it, so warn your friends too."}</p><div className="flex flex-wrap gap-3"><Button onClick={() => { update((s) => ({ reported: [...new Set([...s.reported, x.id])] })); report(x.id); }}>Report it</Button><Button look="line" onClick={() => setAsk(false)}>Go back</Button></div></Dialog>
    </div>
  );
}
function One({ id, l }: { id: string; l: Learner }) {
  const x = useListings().find((y) => y.id === id);
  if (l.reported.includes(id)) return <div className="wrap flex flex-col items-start gap-5 py-12"><h1 className="display">Thank you for telling us</h1><p>We’ve taken it off your list. If you already paid someone, call your bank now.</p><LinkButton href="/opportunities">Back to opportunities</LinkButton></div>;
  if (!x || (x.status !== "checked" && x.status !== "found")) return <div className="wrap flex flex-col items-start gap-5 py-12"><h1 className="display">This one isn’t available</h1><p>We’ve taken it off our list. Check the official page before you apply.</p><LinkButton href="/opportunities">Back to opportunities</LinkButton></div>;
  return <Detail x={x} l={l} />;
}
export const Opportunity = ({ id }: { id: string }) => <Gate>{(l) => <One id={id} l={l} />}</Gate>;

/* ---------- Saved ---------- */
const STATUS: Record<SavedStatus, string> = { Preparing: "", Applied: "Well done. Tell us when you hear back.", Interview: "Good news. Practise your answers out loud before the day.", Accepted: "Congratulations!", "Not this time": "Sorry to hear that. Your CV and letter are ready now, so the next one is quicker." };
function soon(l: Learner, now: string) {
  return Object.entries(l.saved).filter(([, s]) => s.status === "Preparing" && s.closes && s.closes >= now).map(([id, s]) => ({ id, ...s, days: daysLeft(s.closes!, now) })).sort((a, b) => a.days - b.days);
}
const word = (d: number) => (d === 0 ? "closes today" : d === 1 ? "closes tomorrow" : `closes in ${d} days`);

/** On Home, from two weeks before a saved opportunity closes. */
export function DeadlineCard() {
  const { learner: l, ready } = useLearner();
  if (!ready) return null;
  const near = soon(l, today()).filter((s) => s.days <= 14);
  if (!near.length) return null;
  return <section className="rounded-xl bg-blue p-5 text-white md:p-6"><h2 className="mb-2 text-2xl">Closing soon</h2><ul>{near.slice(0, 3).map((s) => <li key={s.id} className="border-t border-tint"><Link href={`/opportunities/${s.id}`} className="flex min-h-14 items-center gap-3 py-2.5"><span className="flex-1"><strong className="block font-semibold">{s.title}</strong>{word(s.days)[0].toUpperCase() + word(s.days).slice(1)}</span><Icon name="right" /></Link></li>)}</ul></section>;
}
function SavedList({ l }: { l: Learner }) {
  const listings = useListings(), now = today();
  const items = Object.entries(l.saved).sort(([, a], [, b]) => (a.closes ?? "9").localeCompare(b.closes ?? "9"));
  const dates = soon(l, now).flatMap((s) => reminders(s.closes!, now).map((r) => ({ key: s.id + r.before, on: r.on, text: `${s.title} ${r.before === 14 ? "closes in two weeks" : r.before === 3 ? "closes in three days" : "closes tomorrow"}` }))).sort((a, b) => a.on.localeCompare(b.on)).slice(0, 6);
  return (
    <div className="wrap pt-5"><Back href="/opportunities">{l.about.ready ? "My matches" : "All opportunities"}</Back><h1 className="hero mb-8 mt-3 !text-[clamp(3.2rem,8vw,5.8rem)]">Saved</h1>
      {!items.length ? <Panel className="flex flex-col items-start gap-4"><p className="text-xl">You haven’t saved anything yet.</p><LinkButton href="/opportunities">See my matches</LinkButton></Panel> :
        <div className="grid items-start gap-10 md:grid-cols-[1.65fr_1fr] md:gap-14"><ul className="min-w-0 border-b-2 border-ink">{items.map(([id, s]) => {
          const live = listings.find((x) => x.id === id), gone = l.reported.includes(id) || !live || (live.status !== "checked" && live.status !== "found"), d = s.closes ? daysLeft(s.closes, now) : null, step = live && live.status === "checked" ? live.steps.find((_, i) => !s.ticks.includes(i)) : CHECK_FIRST.find((_, i) => !s.ticks.includes(i));
          return <li key={id} className="flex flex-col gap-4 border-t-2 border-ink py-6"><div><h2 className="text-[1.8rem] leading-none md:text-4xl"><Link href={`/opportunities/${id}`} className="hover:text-blue">{s.title}</Link></h2><p className="mt-2">{s.org}. {d !== null && d < 0 ? `Closed ${date(s.closes!)}.` : `${leftText(d)}.`}</p></div>
            {gone && <Note>This one isn’t on our list any more. Check the official page before you do anything else.</Note>}
            <div role="group" aria-label={`Where are you with ${s.title}?`} className="flex flex-wrap gap-2.5">{(Object.keys(STATUS) as SavedStatus[]).map((k) => <Chip key={k} on={s.status === k} onClick={() => update((x) => ({ saved: { ...x.saved, [id]: { ...x.saved[id], status: k } } }))}>{k}</Chip>)}</div>
            <p aria-live="polite" className="font-semibold">{s.status === "Preparing" ? (gone ? "" : d !== null && d < 0 ? "Did you apply? Choose what happened." : step ? `Next: ${step[0].toLowerCase() + step.slice(1)}.` : "You’re ready. Apply on the official page.") : STATUS[s.status]}</p>
            <Button look="text" className="self-start" onClick={() => update((x) => { const c = { ...x.saved }; delete c[id]; return { saved: c }; })} aria-label={`Remove ${s.title}`}>Remove</Button></li>; })}</ul>
          <section className="rounded-xl bg-blue p-6 text-white"><h2 className="mb-3 text-3xl">Your reminders</h2>{dates.length ? <ul>{dates.map((r) => <li key={r.key} className="flex gap-4 border-t border-tint py-3"><strong className="w-24 shrink-0 font-semibold">{date(r.on)}</strong><span>{r.text}</span></li>)}</ul> : <p>No dates coming up.</p>}<p className="mt-3 border-t border-tint pt-3">You’ll see these on your Home page. Emails are coming later.</p></section></div>}
      <Sample /></div>
  );
}
export const SavedOpportunities = () => <Gate>{(l) => <SavedList l={l} />}</Gate>;

/** On the front page: the next few to close. */
export function OpenNow() {
  const { ready } = useLearner(), all = useListings(), list = ready ? openNow(all, today()).slice(0, 4) : [];
  return <section className="wrap pb-16 md:pb-28"><h2 className="max-w-4xl text-[2.9rem] leading-none md:text-[4.75rem]">Things you can apply for now.</h2><p className="mb-10 mt-5 max-w-2xl text-xl">Real internships, scholarships and training. AI finds most of them, so check the official page before you apply.</p>
    {list.length > 0 && <ul className="border-b-2 border-ink">{list.map((x) => <li key={x.id} className="border-t-2 border-ink"><Link href={`/opportunities/${x.id}`} className="grid items-baseline gap-x-10 gap-y-1.5 py-6 hover:text-blue md:grid-cols-[1.6fr_1fr_11rem]"><strong className="text-[1.7rem] font-semibold leading-tight tracking-[-0.02em] md:text-[2.1rem]">{x.title}</strong><span className="text-ink">{x.org}</span><span className="font-semibold text-blue">{x.closes ? `Closes ${date(x.closes)}` : "No deadline given"}</span></Link></li>)}</ul>}
    <LinkButton href="/opportunities" className="mt-9 w-full md:w-auto">See all opportunities</LinkButton></section>;
}
