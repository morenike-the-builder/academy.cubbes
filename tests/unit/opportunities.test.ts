import { describe, expect, it } from "vitest";
import { LISTINGS } from "@/content/listings";
import { CAREERS, LEVELS } from "@/content/careers";
import { TRUSTED_SAMPLE, sampleListings } from "@/content/sample-listings";
import { addDays, calendarFile, daysLeft, match, openNow, rank, reminders, safety, type Listing } from "@/lib/opportunities";

const NOW = "2027-01-01";
const base: Listing = { id: "x", title: "X", org: "Y", kind: "Internships", places: [], about: "", levels: [], departments: [], skills: [], needs: [], steps: [], url: "https://example.org/x", closes: "2027-01-20", status: "checked", facts: [], course: "intern" };
const about = { ready: true, school: "", kinds: ["Internships"], places: ["Lagos"], times: ["June to August"], skills: ["Excel"], story: "" };
const ada = { department: "Accounting", level: "300 level", about };
const why = (l: Partial<Listing>, who = ada) => { const m = match({ ...base, ...l }, who, NOW); return "score" in m ? "fits" : m.why; };

describe("who can apply", () => {
  it("leaves out the wrong level, course, goal and closed listings", () => {
    expect(why({ levels: ["400 level"] })).toBe("level");
    expect(why({ departments: ["Law"] })).toBe("course");
    expect(why({ kind: "Scholarships" })).toBe("goal");
    expect(why({ closes: "2026-12-31" })).toBe("closed");
  });
  it("keeps a listing on its last day", () => expect(why({ closes: NOW })).toBe("fits"));
  it("says so when the page doesn't give a rule or a deadline", () => {
    const m = match({ ...base, levels: undefined, departments: undefined, closes: undefined }, ada, NOW);
    expect("careful" in m && m.careful).toEqual(["We couldn’t confirm which courses can apply.", "We couldn’t confirm which levels can apply.", "We couldn’t confirm the deadline."]);
  });
  it("shows the listing's own rule instead of guessing", () => { const m = match({ ...base, ownRule: "for people aged 18 to 28." }, ada, NOW); expect("careful" in m && m.careful[0]).toContain("18 to 28"); });
  it("never shows waiting or hidden listings", () => expect(rank([{ ...base, status: "waiting" }, { ...base, status: "hidden" }], ada, NOW)).toEqual({ matches: [], left: [] }));
});
describe("order", () => {
  const ids = (l: Listing[]) => rank(l, ada, NOW).matches.map((m) => m.listing.id);
  it("puts a better fit first, even when AI found it", () => expect(ids([{ ...base, id: "plain" }, { ...base, id: "fit", status: "found", departments: ["Accounting"], places: ["Lagos"] }])).toEqual(["fit", "plain"]));
  it("puts the checked one first when both fit equally", () => expect(ids([{ ...base, id: "ai", status: "found", closes: "2027-01-05" }, { ...base, id: "us" }])).toEqual(["us", "ai"]));
  it("then the one closing first", () => expect(ids([{ ...base, id: "late" }, { ...base, id: "soon", closes: "2027-01-05" }])).toEqual(["soon", "late"]));
});
describe("safety check on what AI finds", () => {
  const ok = (text: string, url = "https://www.example.org/a") => safety({ url, text }, TRUSTED_SAMPLE);
  it.each(["Pay a processing fee of ₦5,000 to confirm your place", "An application fee applies.", "Send NGN 2,000 to register today", "Pay ₦1,500 into this account", "Buy a gift card to secure your slot", "We pay ₦60,000 a month but you must pay a processing fee", "They pay well and a small registration fee applies"])("hides: %s", (t) => expect(ok(t)).toMatch(/pay/));
  it.each(["Submit your BVN and passport", "Tell us your bank details", "Send your NIN"])("hides: %s", (t) => expect(ok(t)).toMatch(/bank or identity/));
  it.each(["There is no application fee at any stage.", "Apply without any fees.", "We pay ₦60,000 a month.", "We pay you ₦60,000 a month.", "You will get a stipend of ₦50,000 each month.", "This is a paid internship in Lagos."])("allows: %s", (t) => expect(ok(t)).toBeNull());
  it("needs a secure page on a trusted website", () => {
    expect(ok("Apply now", "")).toMatch(/official page/);
    expect(ok("Apply now", "http://example.org/a")).toMatch(/official page/);
    expect(ok("Apply now", "https://example.org.scam.net/a")).toMatch(/trusted/);
    expect(ok("Apply now", "https://notexample.org/a")).toMatch(/trusted/);
    expect(ok("Apply now", "https://jobs.example.org/a")).toBeNull();
  });
});
describe("dates", () => {
  it("counts days across months and leap years", () => { expect(daysLeft("2027-03-01", "2027-02-28")).toBe(1); expect(daysLeft("2028-03-01", "2028-02-28")).toBe(2); expect(addDays("2027-12-31", 1)).toBe("2028-01-01"); });
  it("only reminds about days still to come", () => expect(reminders("2027-01-13", NOW).map((r) => r.on)).toEqual(["2027-01-10", "2027-01-12"]));
  it("makes a calendar file other apps can read", () => {
    const f = calendarFile({ id: "a", title: "Prize, for essays; big", org: "Ọlá & Co", url: `https://example.org/${"long".repeat(30)}` }, "2027-01-31", new Date("2027-01-01T10:00:00Z"));
    expect(f).toContain("DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201"); expect(f).toContain("Prize\\, for essays\\; big"); expect(f.match(/BEGIN:VALARM/g)).toHaveLength(3);
    for (const line of f.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
it("sample listings are ready to show", () => {
  const s = sampleListings(NOW);
  expect(new Set(s.map((l) => l.id)).size).toBe(s.length);
  for (const l of s) { expect(l.url).toMatch(/^https:\/\/example\.org\//); if (l.status === "checked") expect(l.checkedAt, l.id).toBe(NOW); if (l.status === "found") expect(l.checkedAt).toBeUndefined(); }
  for (const d of ["Accounting", "Microbiology", "Mass Communication", "Law"]) expect(rank(s, { ...ada, department: d, about: { ...about, kinds: [] } }, NOW).matches.length, d).toBeGreaterThanOrEqual(4);
});
describe("real listings", () => {
  it("has a secure official page, a date and plain details for each", () => {
    expect(new Set(LISTINGS.map((l) => l.id)).size).toBe(LISTINGS.length);
    for (const l of LISTINGS) {
      expect(new URL(l.url).protocol, l.id).toBe("https:"); expect(l.closes ?? l.hideAfter, l.id).toMatch(/^2027-\d\d-\d\d$/); expect(l.who, l.id).toBeTruthy();
      expect(l.status === "checked", `${l.id}: only "checked" has checkedAt`).toBe(!!l.checkedAt);
      for (const d of l.departments ?? []) expect(Object.keys(CAREERS)).toContain(d);
      for (const d of l.levels ?? []) expect(LEVELS).toContain(d);
      expect(safety({ url: l.url, text: l.facts.map((f) => f.quote).join(" ") }, [new URL(l.url).hostname.replace(/^www\./, "")]), l.id).toBeNull();
    }
  });
  it("gives every course something", () => { for (const department of Object.keys(CAREERS)) for (const level of ["200 level", "Graduate or NYSC"]) expect(rank(LISTINGS, { department, level, about: { ...about, kinds: [] } }, "2027-01-02").matches.length, department + level).toBeGreaterThanOrEqual(3); });
  it("stops showing one with no deadline after its last day", () => { const l = { ...base, closes: undefined, hideAfter: "2027-01-01" }; expect(openNow([l], "2027-01-01")).toHaveLength(1); expect(openNow([l], "2027-01-02")).toHaveLength(0); });
  it("doesn't tell someone on another course that they fit", () => { const m = match({ ...base, departments: ["Another course"] }, { ...ada, department: "Another course" }, NOW); expect("careful" in m && m.careful[0]).toContain("certain courses"); });
});
