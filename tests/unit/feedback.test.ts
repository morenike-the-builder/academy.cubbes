import { describe, expect, it } from "vitest";
import { TRACKS } from "@/content/tracks";
import { cardNumbers, checkAiList, checkCompare, checkMessage, checkSkills } from "@/lib/feedback";

const long = (s: string) => `${s} `.repeat(12);
describe("compare two careers", () => {
  const ok = { ticks: [], a: long("checks receipts"), aSource: "Mr Ade", b: long("meets owners"), bSource: "Mrs Obi", first: "B", why: "I like talking to people more" };
  it("passes a complete page", () => expect(checkCompare(ok, ["A", "B"])).toEqual([]));
  it("asks for a source", () => expect(checkCompare({ ...ok, bSource: " " }, ["A", "B"])[0]).toMatch(/Where did you find/));
  it("notices two careers that read the same", () => expect(checkCompare({ ...ok, b: ok.a }, ["A", "B"])[0]).toMatch(/same job/));
  it("asks for a reason", () => expect(checkCompare({ ...ok, why: "money" }, ["A", "B"])[0]).toMatch(/suit you/));
});
describe("AI's list", () => {
  const t = TRACKS.accounting;
  it("needs all three", () => { expect(checkAiList(t, [3, 5], 0).all).toBe(true); expect(checkAiList(t, [3], 0).found).toBe(2); });
  it("doesn't reward marking everything", () => expect(checkAiList(t, [0, 1, 2, 3, 4, 5, 6, 7], 0).all).toBe(false));
});
describe("the bakery statement", () => {
  const d = TRACKS["mass-communication"].day;
  const base = "On Saturday one of our vans hit a parked car and nobody was hurt at all.";
  it("catches the rumour", () => expect(checkMessage(d, `${base} Our driver was not drunk.`).join()).toMatch(/rumour/));
  it("catches a guessed cause", () => expect(checkMessage(d, `${base} The brakes failed.`).join()).toMatch(/cause/));
  it("catches too many words", () => expect(checkMessage(d, long(base)).join()).toMatch(/Cut it/));
});
describe("skills plan", () => {
  const s = (by: string) => ({ name: "x", how: "practise it three times", by });
  it("needs one from each box", () => expect(checkSkills({ skills: { ai: s("2027-02-01") }, answers: [] }, "2027-01-01")).toContain("Choose one skill from each box."));
  it("refuses a past date", () => expect(checkSkills({ skills: { ai: s("2026-12-01"), both: s("2027-02-01"), person: s("2027-02-01") }, answers: [] }, "2027-01-01")).toHaveLength(1));
});
it("career card numbers add up", () => expect(cardNumbers([{ text: "a", box: "ai" }, { text: "b", box: "both" }, { text: "c", box: "person" }])).toEqual({ total: 3, ai: 1, rest: 2 }));
