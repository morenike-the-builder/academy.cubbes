import { describe, expect, it } from "vitest";
import { merge, sameWork } from "@/lib/merge";
import { EMPTY, type Learner } from "@/lib/store";

const L = (p: Partial<Learner>, t: number): Learner => ({ ...EMPTY, ...p, at: Object.fromEntries(Object.keys(p).map((k) => [k, t])) });
const d1 = "2027-01-01T10:00:00.000Z", d2 = "2027-01-02T10:00:00.000Z";
describe("joining work from two devices", () => {
  it("keeps the latest change to each field", () => {
    const out = merge(L({ name: "Old", picks: ["A"] }, 10), L({ name: "New" }, 20));
    expect([out.name, out.picks]).toEqual(["New", ["A"]]);
  });
  it("keeps the fields that start empty", () => {
    const p = { department: "Law", level: "300 level", track: "accounting", goal: 2, aiMissing: 0, quick: 1, career: "Tax adviser" } as const;
    expect(merge(EMPTY, L(p, 5))).toMatchObject(p);
  });
  it("keeps parts finished on either device, with the first date", () => expect(merge(L({ done: { l1: d2, l2: d1 } }, 20), L({ done: { l1: d1, l3: d1 } }, 10)).done).toEqual({ l1: d1, l2: d1, l3: d1 }));
  it("gives the same answer in either order", () => { const a = L({ name: "A", goal: 1, done: { l1: d1 } }, 5), b = L({ name: "B", hours: 2, done: { l2: d2 } }, 9); expect(sameWork(merge(a, b), merge(b, a))).toBe(true); });
  it("doesn't bring back deleted work", () => {
    const t = Date.parse(d2), out = merge(L({ name: "Ada", done: { l1: d1 } }, t - 5), { ...EMPTY, at: {}, resetAt: t });
    expect([out.name, out.done]).toEqual(["", {}]);
  });
  it("keeps work saved before accounts existed", () => expect(merge({ ...EMPTY, name: "Ada", done: { l1: d1 } }, EMPTY)).toMatchObject({ name: "Ada", done: { l1: d1 } }));
  it("an empty device never wipes an account", () => expect(merge(EMPTY, L({ name: "Ada", picks: ["X", "Y"] }, 5)).picks).toEqual(["X", "Y"]));
});
