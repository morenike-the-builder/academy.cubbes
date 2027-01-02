import { describe, expect, it } from "vitest";
import { ALL_PARTS, COURSES, INTERN_PARTS, partsOf } from "@/content/course";
import { DRAFT, HALIMA, INBOX, OFFERS, PROOF_QUIZ, QUESTIONS } from "@/content/internship";
import { checkCv, checkPitch, checkProof, checkSent, followUp, wordCount } from "@/lib/feedback";
import { EMPTY } from "@/lib/store";

describe("Halima's work passes our own checks", () => {
  it("proof lines", () => { for (const p of HALIMA.proofs) expect(checkProof(p), p).toBeNull(); expect(checkProof(PROOF_QUIZ[2].text)).toBeNull(); });
  it("message", () => { expect(checkPitch("Clearwell Drinks", HALIMA.message)).toEqual([]); expect(wordCount(HALIMA.message)).toBeLessThanOrEqual(120); });
  it("answers", () => { for (const q of QUESTIONS) expect(wordCount(q.halima)).toBeGreaterThanOrEqual(15); });
  it("the two weak messages fail", () => { for (const i of [0, 2]) expect(checkPitch("Clearwell Drinks", INBOX[i].text).length, INBOX[i].from).toBeGreaterThan(0); });
  it("two lines to cut, and both kinds of offer", () => { expect(DRAFT.filter((d) => d.cut)).toHaveLength(2); expect(OFFERS.filter((o) => o.ok)).toHaveLength(2); });
});
describe("proof", () => {
  it.each([["Helped people", /little more/], ["I was responsible for the class money and lab coats", /Start with/], ["Organised events for hardworking students in my class", /hardworking/], ["Organised the class trip and nobody was left behind", /number/]])("%s", (t, why) => expect(checkProof(t)).toMatch(why));
  it.each(["Taught my cousin maths every weekday until she passed WAEC.", "Sold zobo to about 40 students in my hostel each week."])("accepts: %s", (t) => expect(checkProof(t)).toBeNull());
});
describe("CV", () => {
  const good = { department: "Accounting", level: "300 level", name: "Ada Obi", cv: { phone: "+234 803 000 0000", email: "ada@example.com", town: "Enugu", school: "My school", finish: "", skills: "Excel, writing and Igbo", referee: "" }, intern: { ...EMPTY.intern, work: "an audit internship", from: "June", proofs: [...HALIMA.proofs] } };
  it("accepts a full CV, without a year or a referee", () => expect(checkCv(good)).toEqual([]));
  it("says what is missing", () => expect(checkCv(EMPTY)).toHaveLength(9));
});
describe("message", () => {
  it("accepts the short name of a place", () => expect(checkPitch("Mama Cass Ltd.", HALIMA.message.replace("Clearwell Drinks", "Mama Cass"))).toEqual([]));
  it("asks for the place, a question and fewer words", () => { const out = checkPitch("Zenith Lab", `${"word ".repeat(130)}`); expect(out.join(" ")).toMatch(/120/); expect(out.join(" ")).toMatch(/Zenith Lab/); expect(out.join(" ")).toMatch(/question/); });
});
describe("applications", () => {
  const s = (to: string, on = "2027-01-02") => ({ to, on });
  it("needs three different places and real dates", () => {
    expect(checkSent([s("A"), s("B"), s("C")], "2027-01-02")).toEqual([]);
    expect(checkSent([s("A"), s("a"), s("C")], "2027-01-02")).toHaveLength(1);
    expect(checkSent([s("A"), s("B"), s("C", "2027-01-03")], "2027-01-02")).toHaveLength(1);
  });
  it("follows up a week later, across months", () => expect(followUp("2027-01-28")).toBe("2027-02-04"));
});
it("open courses have five lessons and two projects, and every part has its own address", () => {
  for (const c of COURSES) expect(partsOf(c.id).length, c.name).toBe(c.open ? 7 : 0);
  expect(new Set(ALL_PARTS.map((p) => p.href)).size).toBe(14); expect(new Set(ALL_PARTS.map((p) => p.id)).size).toBe(14); expect(INTERN_PARTS.at(-1)!.id).toBe("ip2");
});
