import { DAYS, ENDINGS, SEUN, START, type Option } from "@/content/hustle";

export type Night = { made: number; sold: number; missed: number; spent: number; earned: number; before: number; after: number; fans: number; extra?: string; lent?: boolean };
export type Game = { name: string; cash: number; fans: number; owed: number; day: number; last: string; nights: Night[] };
export const fresh = (name: string): Game => ({ name, cash: START.cash, fans: START.fans, owed: 0, day: 0, last: "", nights: [] });
export const naira = (n: number) => `${n < 0 ? "-" : ""}₦${Math.abs(n).toLocaleString("en-NG")}`;

/** What the learner can see before deciding how many to make. */
export function plan(g: Game, o: Option) {
  const d = DAYS[g.day], e = o.does, cash = g.cash + (e.cash ?? 0), price = e.price ?? START.price, cost = e.cost ?? START.cost;
  const mid = Math.max(6, d.base + Math.max(0, g.fans + (e.fans ?? 0)) + (e.demand ?? 0));
  return { cash, price, cost, low: mid - 7, high: mid + 7, demand: mid + d.luck, max: Math.max(0, Math.min(70, Math.floor(cash / cost))) };
}
export function sell(g: Game, o: Option, make: number, today: string): { game: Game; night: Night } {
  const p = plan(g, o), made = Math.max(0, Math.min(make, p.max)), sold = Math.min(made, p.demand), missed = p.demand - sold;
  const owed = o.does.owed ?? g.owed, friday = g.day === DAYS.length - 1 ? SEUN[owed] : undefined;
  let after = p.cash - made * p.cost + sold * p.price + (friday?.cash ?? 0);
  const lent = after < 3000; // nobody is out of the game
  if (lent) after += 5000;
  const fans = Math.max(0, g.fans + (o.does.fans ?? 0) + Math.floor(sold / 12) - (missed > 5 ? 1 : 0));
  const night = { made, sold, missed, spent: made * p.cost, earned: sold * p.price, before: g.cash, after, fans, extra: friday?.text, lent };
  return { night, game: { ...g, cash: after, fans, owed: friday ? 0 : owed, day: g.day + 1, last: today, nights: [...g.nights, night] } };
}
export const ending = (cash: number) => ENDINGS.filter((e) => cash >= e.from).at(-1)!;
