"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DAYS, START, type Option } from "@/content/hustle";
import { today } from "@/lib/feedback";
import { ending, fresh, naira, plan, sell, type Game, type Night } from "@/lib/hustle";
import { copyText } from "@/lib/share";
import { Scene, SKY } from "../hustle-scene";
import { Button, Field, Icon, IS_PREVIEW, LinkButton, Note, cx } from "../ui";

const KEY = "academy-hustle";
const load = (): Game | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; } };
const save = (g: Game | null) => { try { if (g) localStorage.setItem(KEY, JSON.stringify(g)); else localStorage.removeItem(KEY); } catch { /* the game still works, it just won't be remembered */ } };
type Stage = { at: "start" } | { at: "day" } | { at: "make"; o: Option } | { at: "night"; n: Night; o: Option; day: number } | { at: "wait" } | { at: "end" };

/** Counts up once, so a day's sales feel like a day. Jumps to the end for people who turned animation off. */
function useCount(to: number, run: boolean) {
  const [x, setX] = useState(0);
  useEffect(() => {
    if (!run) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now(); let id = 0;
    const step = (t: number) => { const k = still ? 1 : Math.min(1, (t - t0) / 1800); setX(Math.round(to * k)); if (k < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [to, run]);
  return x;
}
const Row = ({ a, b, strong }: { a: string; b: string; strong?: boolean }) => <div className={cx("flex justify-between gap-4 border-t border-line py-2.5", strong && "text-xl font-semibold")}><dt>{a}</dt><dd className="tabular-nums">{b}</dd></div>;

export function Hustle() {
  const [g, setG] = useState<Game | null>(null), [stage, setStage] = useState<Stage | null>(null), [name, setName] = useState(""), [n, setN] = useState(25), [ok, setOk] = useState<boolean | null>(null);
  const head = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  useEffect(() => {
    const s = load(); setG(s);
    setStage(!s ? { at: "start" } : s.day >= DAYS.length ? { at: "end" } : s.last === today() && !IS_PREVIEW ? { at: "wait" } : { at: "day" });
  }, []);
  useEffect(() => { if (moved.current) { head.current?.focus({ preventScroll: true }); scrollTo(0, 0); } }, [stage]);
  const to = (s: Stage) => { moved.current = true; setStage(s); };
  const night = stage?.at === "night" ? stage : null, sold = useCount(night?.n.sold ?? 0, !!night);
  if (!stage) return <main className="wrap py-20"><p>One moment…</p></main>;
  const day = night ? night.day : Math.min(g?.day ?? 0, DAYS.length - 1), d = DAYS[day];
  const money = stage.at === "make" && g ? plan(g, stage.o).cash : night ? night.n.after : g?.cash ?? START.cash;
  const title = (t: string) => <h1 ref={head} tabIndex={-1} className="display outline-none">{t}</h1>;
  const begin = () => { const x = fresh(name.trim() || "Cold Zobo"); save(x); setG(x); to({ at: "day" }); };
  const again = () => { save(null); setG(null); setOk(null); to({ at: "start" }); };

  let body: ReactNode, foot: ReactNode = null;
  if (stage.at === "start") {
    body = <>{title("₦20,000 Hustle")}<p className="text-xl leading-snug">Your aunt gives you ₦20,000 and her zobo recipe. You have a hostel full of thirsty people.</p><p>Play one day at a time. It takes two minutes. How much can you turn it into?</p><Field label="Name your business" placeholder="Cold Zobo" maxLength={24} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && begin()} /></>;
    foot = <Button full onClick={begin}>Open for business</Button>;
  } else if (stage.at === "day" && g) {
    body = <>{title(d.title)}{d.story.map((p) => <p key={p}>{p}</p>)}<div><h2 className="mb-3 text-xl">{d.ask}</h2><div className="grid gap-2.5">{d.options.map((o) => { const broke = g.cash + (o.does.cash ?? 0) < 0; return <button key={o.text} type="button" disabled={broke} onClick={() => { const p = plan(g, o); setN(Math.min(p.max, 25)); to({ at: "make", o }); }} className="flex min-h-16 w-full flex-col justify-center rounded-[10px] border-2 border-line bg-white px-5 py-3 text-left leading-snug transition-colors hover:border-blue hover:bg-soft disabled:opacity-60"><strong className="font-semibold">{o.text}</strong>{(o.note || broke) && <span className="text-base text-body">{broke ? "You can’t afford this" : o.note}</span>}</button>; })}</div></div></>;
  } else if (stage.at === "make" && g) {
    const p = plan(g, stage.o), q = Math.min(n, p.max), left = p.cash - q * p.cost;
    body = <>{title("How many bottles today?")}<p>On a day like this, about <strong className="font-semibold">{p.low} to {p.high} people</strong> will buy. What you don’t sell is poured away.</p>
      <div className="rounded-xl bg-soft p-5"><div className="flex items-center justify-between gap-3"><Button look="line" aria-label="5 fewer" className="!min-h-14 w-16 !px-0 text-2xl" disabled={q <= 0} onClick={() => setN(Math.max(0, q - 5))}>−5</Button><output className="text-center"><span className="block text-[4.5rem] font-semibold leading-none tracking-[-0.05em] tabular-nums">{q}</span>{q === 1 ? "bottle" : "bottles"}</output><Button look="line" aria-label="5 more" className="!min-h-14 w-16 !px-0 text-2xl" disabled={q >= p.max} onClick={() => setN(Math.min(p.max, q + 5))}>+5</Button></div>
        <input type="range" min={0} max={p.max} value={q} onChange={(e) => setN(+e.target.value)} aria-label="Number of bottles" className="mt-5 h-8 w-full accent-blue" /></div>
      <dl><Row a={`To make them, at ${naira(p.cost)} each`} b={naira(q * p.cost)} /><Row a={`If you sell all, at ${naira(p.price)} each`} b={naira(q * p.price)} /><Row a="Money left in your pocket" b={naira(left)} /></dl></>;
    foot = <div className="flex items-center gap-4"><Button look="text" onClick={() => to({ at: "day" })}>Back</Button><Button className="flex-1" onClick={() => { const r = sell(g, stage.o, q, today()); save(r.game); setG(r.game); to({ at: "night", n: r.night, o: stage.o, day: g.day }); }}>Start selling</Button></div>;
  } else if (night) {
    const x = night.n, up = x.after - x.before, over = sold === x.sold;
    body = <>{title(up > 0 ? `You made ${naira(up)}` : up < 0 ? `You lost ${naira(-up)}` : "You broke even")}<p>{night.o.then}</p>
      <dl><Row a={`Sold ${sold} of ${x.made}`} b={naira(x.made && x.sold ? Math.round((x.earned / x.sold) * sold) : 0)} strong /><Row a="Cost to make" b={naira(-x.spent)} /></dl>
      {over && <div className="flex flex-col gap-3"><p>{x.missed > 0 ? `You sold out. ${x.missed} more ${x.missed === 1 ? "person" : "people"} came and went home thirsty.` : x.made > x.sold ? `${x.made - x.sold} ${x.made - x.sold === 1 ? "bottle was" : "bottles were"} poured away. The sink enjoyed it.` : "Every bottle went, and nobody left thirsty. That almost never happens."}</p>{x.extra && <p>{x.extra}</p>}{x.lent && <Note>You’re nearly out of money. Your aunt sends ₦5,000 and a very long voice note.</Note>}<Note tone="aqua"><strong className="font-semibold">Tomorrow:</strong> {d.tomorrow}</Note></div>}</>;
    foot = <Button full onClick={() => to(day === DAYS.length - 1 ? { at: "end" } : IS_PREVIEW ? { at: "day" } : { at: "wait" })}>{day === DAYS.length - 1 ? "See how you did" : IS_PREVIEW ? `Play day ${day + 2} now` : "Close for today"}</Button>;
  } else if (stage.at === "wait" && g) {
    body = <>{title("Closed for today")}<p className="text-xl">{g.name} has {naira(g.cash)} and {g.fans} regular customers.</p><Note tone="aqua"><strong className="font-semibold">Tomorrow:</strong> {DAYS[g.day - 1]?.tomorrow}</Note><p>Day {g.day + 1} opens at midnight.</p></>;
    foot = <LinkButton full href="/home">Go home</LinkButton>;
  } else if (g) {
    const e = ending(g.cash), top = Math.max(START.cash, ...g.nights.map((x) => x.after));
    const text = `I turned ₦20,000 into ${naira(g.cash)} selling zobo in five days. They call me “${e.name}”. ₦20,000 Hustle on Cubbes Academy.`;
    body = <><p className="font-semibold text-blue">{g.name}, after five days</p>{title(naira(g.cash))}<p className="text-2xl font-semibold">{e.name}</p><p>{e.text}</p>
      <ol aria-label="Your money each night" className="flex h-44 items-end gap-3 border-b-2 border-ink">{[START.cash, ...g.nights.map((x) => x.after)].map((v, i) => <li key={i} className="flex h-full flex-1 flex-col justify-end text-center text-base"><span className="tabular-nums">{Math.round(v / 1000)}k</span><span className={cx("rounded-t-md", i ? "bg-blue" : "bg-teal")} style={{ height: `${Math.max(3, (v / top) * 68)}%` }} /><span className="sr-only">{i ? `Day ${i}` : "Start"}</span></li>)}</ol>
      <Note tone="aqua"><strong className="font-semibold">Tomorrow:</strong> {DAYS.at(-1)!.tomorrow}</Note><p className="text-body">This is a five-day trial. Days 6 to 30 aren’t written yet.</p></>;
    foot = <div className="flex flex-col gap-3 md:flex-row"><Button full onClick={async () => setOk(await copyText(text))}>{ok ? "Copied. Paste it on WhatsApp" : ok === false ? "We couldn’t copy it" : "Copy my result"}</Button><Button full look="line" onClick={again}>Start again</Button></div>;
  }

  const says = stage.at === "day" ? d.says : undefined, stock = stage.at === "make" && g ? Math.min(n, plan(g, stage.o).max) : night ? night.n.made - sold : 30;
  return (
    <div className="min-h-dvh md:grid md:grid-cols-2">
      <div className="relative overflow-hidden md:sticky md:top-0 md:h-dvh" style={{ background: `linear-gradient(${SKY[d.mood][0]} 50%, ${SKY[d.mood][2]} 50%)` }}>
        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 p-3 md:p-5">
          <LinkButton look="white" href="/home" aria-label="Save and close" className="!min-h-11 w-11 !px-0 !text-ink"><Icon name="close" /></LinkButton>
          {g && <p className="rounded-[10px] bg-white px-4 py-2 font-semibold tabular-nums"><span className="sr-only">You have </span>{naira(money)}</p>}
        </header>
        <div className="md:flex md:h-full md:items-center"><Scene mood={d.mood} who={stage.at === "start" ? "none" : d.who} alone={stage.at !== "day"} bottles={stock} /></div>
        {says && <div className="relative z-10 mx-4 -mt-1 mb-4 rounded-xl bg-white px-4 py-3 font-semibold leading-snug md:absolute md:inset-x-8 md:top-[calc(50%+32.5vw/2+0.5rem)] md:m-0 md:text-xl"><span aria-hidden className="absolute -top-2 right-[18%] size-5 rotate-45 bg-white" /><p className="relative">{says}</p></div>}
      </div>
      <div className="flex flex-col md:min-h-dvh">
        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 px-[1.125rem] pb-8 pt-6 md:justify-center md:px-10 md:py-14">
          {g && stage.at !== "end" && <div className="flex items-center justify-between gap-4 font-semibold"><span className="text-blue">Day {Math.min(DAYS.length, day + 1)} of {DAYS.length}</span><span>{night ? night.n.fans : g.fans} regulars</span></div>}
          {body}
        </main>
        {foot && <footer className="safe-b sticky bottom-0 border-t border-line bg-white pt-3"><div className="mx-auto max-w-xl px-[1.125rem] md:px-10">{foot}</div></footer>}
      </div>
    </div>
  );
}
