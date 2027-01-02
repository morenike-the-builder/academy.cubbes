import { EMPTY, type Learner } from "./store";

type Field = keyof Learner;
const FIELDS = (Object.keys(EMPTY) as Field[]).filter((k) => k !== "version" && k !== "at" && k !== "resetAt");
const isSet = (l: Learner, k: Field) => JSON.stringify(l[k]) !== JSON.stringify(EMPTY[k]);

/** True when there is something a person would be sad to lose. */
export const hasWork = (l: Learner) => l.checked || l.picks.length > 0 || l.myTasks.length > 0 || Object.keys(l.done).length > 0 || l.about.ready || Object.keys(l.saved).length > 0 || l.intern.pick !== undefined || l.places.length > 0;

/** Turns whatever was stored into a complete learner. Returns null if it isn't one. */
export function asLearner(x: unknown): Learner | null {
  const l = x as Learner | null;
  return l && typeof l === "object" && l.version === 1 ? { ...EMPTY, ...l, at: { ...l.at }, resetAt: l.resetAt || 0 } : null;
}

/** Joins two copies of one person's work. For each field, the latest change wins. Finished parts are never lost. */
export function merge(a: Learner, b: Learner): Learner {
  const resetAt = Math.max(a.resetAt, b.resetAt);
  // Work saved before fields had times counts as very old, but still beats nothing.
  const time = (l: Learner, k: Field) => { const t = l.at[k] ?? (isSet(l, k) ? 1 : 0); return t > resetAt ? t : 0; };
  const out = { ...EMPTY, resetAt, at: {} } as Learner;
  for (const k of FIELDS) {
    const ta = time(a, k), tb = time(b, k);
    if (!ta && !tb) continue;
    (out as Record<string, unknown>)[k] = ta >= tb ? a[k] : b[k];
    out.at[k] = Math.max(ta, tb);
  }
  const done: Learner["done"] = {};
  for (const l of [a, b]) if (time(l, "done")) for (const [id, when] of Object.entries(l.done) as [keyof Learner["done"], string][]) if (Date.parse(when) > resetAt && (!done[id] || when < done[id]!)) done[id] = when;
  out.done = done;
  return out;
}

const sorted = (x: unknown): unknown => (Array.isArray(x) ? x.map(sorted) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).sort(([p], [q]) => (p < q ? -1 : 1)).map(([k, v]) => [k, sorted(v)])) : x);
/** The database doesn't keep the order of fields, so compare without it. */
export const sameWork = (a: unknown, b: unknown) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
