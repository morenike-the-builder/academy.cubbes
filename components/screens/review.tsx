"use client";
import { useState } from "react";
import { SAMPLE, approve, remove, useListings } from "@/lib/listings";
import { niceDate } from "@/lib/progress";
import { Button, Icon, Logo, Panel, cx } from "../ui";

const nice = (s: string) => s.replace(/\d{4}-\d{2}-\d{2}/g, (d) => niceDate(`${d}T12:00:00`));
const CHECKS = ["I opened the official page", "The deadline matches", "The rules about who can apply match", "Nobody is asked to pay", "The organisation is real"];

/** For the Cubbes team. It works with sample listings only, until there is a team sign-in and a database. */
export function Review() {
  const all = useListings();
  const [id, setId] = useState<string | null>(null);
  const [ticks, setTicks] = useState<number[]>([]);
  const [msg, setMsg] = useState("");
  if (!SAMPLE) return <main className="wrap py-14"><h1 className="display">This page isn’t open yet</h1></main>;
  const groups = [["New", all.filter((l) => l.status === "waiting")], ["Already shown as “Found by AI”", all.filter((l) => l.status === "found")], ["Hidden until someone looks", all.filter((l) => l.status === "hidden" && l.hiddenWhy !== "Removed by the team.")]] as const;
  const queue = groups.flatMap(([, x]) => x), cur = queue.find((l) => l.id === id) ?? queue[0];
  const done = (f: (id: string) => void, text: string) => { f(cur.id); setId(null); setTicks([]); setMsg(text); };
  return (
    <div className="min-h-dvh"><header className="border-b border-line"><div className="wrap flex items-center gap-5 py-3"><Logo h={24} /><strong className="font-semibold">For the Cubbes team</strong></div></header>
      <main className="wrap py-10"><h1 className="display">Check opportunities</h1><p className="mb-8 mt-3 max-w-2xl text-xl">AI writes the listing. You open the official page and compare. Only the ones you approve say “Checked by Cubbes”.</p>
        <p aria-live="polite" className="mb-5 min-h-7 font-semibold">{msg}</p>
        {!cur ? <Panel><p className="text-xl">Nothing to check right now.</p></Panel> :
          <div className="grid items-start gap-8 lg:grid-cols-[19rem_1.25fr_1fr]">
            <nav aria-label="Listings to check" className="flex flex-col gap-7">{groups.map(([name, items]) => items.length > 0 && <div key={name}><h2 className="mb-2 text-xl">{name}</h2><ul className="border-b border-line">{items.map((l) => <li key={l.id} className="border-t border-line"><button type="button" aria-pressed={l.id === cur.id} onClick={() => { setId(l.id); setTicks([]); setMsg(""); }} className={cx("w-full px-3.5 py-3.5 text-left leading-snug", l.id === cur.id ? "bg-tint" : "hover:bg-soft")}><strong className="block font-semibold">{l.title}</strong>{l.org}</button></li>)}</ul></div>)}</nav>
            <Panel className="flex flex-col gap-4">{cur.hiddenWhy && <p className="rounded-[10px] bg-ink px-4 py-3.5 font-semibold text-white">Hidden. {cur.hiddenWhy}</p>}<div><h2 className="text-4xl leading-none">{cur.title}</h2><p className="mt-2">{cur.org}</p></div>
              <dl>{(cur.facts.length ? cur.facts : [{ name: "Who can apply", value: [cur.departments ? cur.departments.join(", ") || "Any course" : "Course not given", cur.levels ? cur.levels.join(", ") || "any level" : "level not given"].join(". "), quote: "" }, { name: "Closes", value: cur.closes ?? "Not given", quote: "" }]).map((f) => <div key={f.name} className="border-t border-line py-3"><dt className="text-base text-body">{f.name}</dt><dd className="font-semibold">{nice(f.value)}</dd><dd className="text-base">{f.quote ? `The page says: “${nice(f.quote)}”` : "AI didn’t keep a quote. Look for this on the page."}</dd></div>)}</dl>
              <a href={cur.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-13 items-center gap-2.5 self-start rounded-[10px] border-[1.5px] border-blue bg-white px-6 font-semibold text-blue hover:bg-tint"><Icon name="out" size={20} />Open the official page</a></Panel>
            <section className="flex flex-col gap-4"><h2 className="text-3xl">Before you approve</h2><ul className="border-b border-line">{CHECKS.map((c, i) => { const on = ticks.includes(i); return <li key={c} className="border-t border-line"><button type="button" role="checkbox" aria-checked={on} onClick={() => setTicks(on ? ticks.filter((t) => t !== i) : [...ticks, i])} className="flex min-h-15 w-full items-center gap-3.5 py-3 text-left font-semibold leading-snug"><span className={cx("flex size-7.5 shrink-0 items-center justify-center rounded-lg border-2 border-ink", on && "bg-ink text-white")}>{on && <Icon name="check" size={18} weight={3.2} />}</span>{c}</button></li>; })}</ul>
              <Button disabled={ticks.length < CHECKS.length} onClick={() => done(approve, `Approved. Students now see “Checked by Cubbes” on ${cur.title}.`)}>Approve</Button><Button look="line" onClick={() => done(remove, `Removed. Students can’t see ${cur.title}.`)}>Remove it</Button><p className="text-base text-body">Tick all five to approve. If one isn’t true, remove the listing.</p></section>
          </div>}
        <p className="mt-10 text-base text-body">These are sample listings. Your choices here last until you reload the page.</p>
      </main></div>
  );
}
