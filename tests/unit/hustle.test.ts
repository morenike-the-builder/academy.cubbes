import { describe, expect, it } from "vitest";
import { DAYS, ENDINGS } from "@/content/hustle";
import { ending, fresh, plan, sell, type Game } from "@/lib/hustle";

const all: { cash: number; picks: string }[] = [];
const go = (g: Game, picks: string, how: (lo: number, hi: number) => number) => {
  if (g.day === DAYS.length) { all.push({ cash: g.cash, picks }); return; }
  DAYS[g.day].options.forEach((o, i) => { const p = plan(g, o); if (p.cash < 0) return; go(sell(g, o, how(p.low, p.high), "x").game, picks + i, how); });
};
describe("₦20,000 Hustle", () => {
  it("is fair: luck stays inside the range we show", () => { for (const d of DAYS) expect(Math.abs(d.luck)).toBeLessThanOrEqual(7); });
  it("can always be finished, with every ending reachable and no single answer that always wins", () => {
    for (const how of [(a: number, b: number) => Math.round((a + b) / 2), () => 5, () => 70]) go(fresh("x"), "", how);
    const seen = new Set(all.map((x) => ending(x.cash).name)); all.sort((a, b) => b.cash - a.cash);
    if (process.env.SHOW) process.stderr.write(JSON.stringify([all[0], all[10], all[Math.floor(all.length / 2)], all.at(-1)]) + "\n");
    expect(seen.size).toBe(ENDINGS.length); expect(all.at(-1)!.cash).toBeGreaterThan(0);
    expect(new Set(all.slice(0, 12).map((x) => x.picks[0])).size + new Set(all.slice(0, 12).map((x) => x.picks[4])).size).toBeGreaterThan(2);
  });
  it("adds up", () => { const g = fresh("x"), { night } = sell(g, DAYS[0].options[1], 30, "x"); expect(night.after).toBe(20000 - 2000 - 30 * 250 + night.sold * 500); });
  it("never makes more than you can pay for", () => { const g = { ...fresh("x"), cash: 1000 }; expect(sell(g, DAYS[0].options[0], 60, "x").night.made).toBe(4); });
});
