import type { Learner } from "./store";

export type Kind = "Internships" | "Scholarships" | "Fellowships" | "First jobs";
export type Status = "checked" | "found" | "waiting" | "hidden";
export const KINDS: Kind[] = ["Internships", "Scholarships", "Fellowships", "First jobs"];
export const PLACES = ["Lagos", "Ibadan", "Abuja", "Port Harcourt", "Anywhere in Nigeria", "Online"];
export const TIMES = ["Weekends", "June to August", "After I graduate", "Any time"];
export const SKILLS = ["Excel", "Bookkeeping", "Writing reports", "Writing for social media", "Editing video", "Lab work", "Organising events", "Public speaking"];

/** One fact AI read, and the words on the page it came from. */
export type Fact = { name: string; value: string; quote: string };
export type Listing = {
  id: string; title: string; org: string; kind: Kind;
  /** Where it happens. Empty means anywhere. */
  places: string[]; time?: string; about: string;
  /** Who can apply, in plain words. */
  who?: string;
  /** Empty means open to all. Undefined means the page doesn't say. */
  levels?: string[]; departments?: string[];
  skills: string[]; needs: string[]; steps: string[];
  /** A rule we don't match on, such as age. The learner checks it. */
  ownRule?: string;
  url: string; closes?: string;
  /** For pages that give no deadline: stop showing it after this day. */
  hideAfter?: string;
  status: Status; checkedAt?: string; hiddenWhy?: string; facts: Fact[];
  /** A course that helps with this one. */
  course: "intern" | "speak" | "path";
};
export type About = Learner["about"];
export type Match = { listing: Listing; days: number | null; why: string[]; careful: string[]; score: number };
export type LeftOut = { listing: Listing; why: "closed" | "level" | "course" | "goal" };

const DAY = 864e5;
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const addDays = (iso: string, n: number) => new Date(day(iso) + n * DAY).toISOString().slice(0, 10);
export const daysLeft = (closes: string, today: string) => Math.round((day(closes) - day(today)) / DAY);

export const isOpen = (l: Listing, today: string) => (l.closes ?? l.hideAfter ?? today) >= today;
const showing = (l: Listing) => l.status === "checked" || l.status === "found";
/** Everything still open, closing first. For people who haven't answered our questions yet. */
export const openNow = (listings: Listing[], today: string) => listings.filter((l) => showing(l) && isOpen(l, today)).sort((a, b) => (a.closes ?? "9").localeCompare(b.closes ?? "9") || a.id.localeCompare(b.id));

/** Clear rules first: anything the learner can't apply for is left out, with the reason. Nothing here looks at age, religion or state of origin. */
export function match(listing: Listing, who: { department?: string; level?: string; about: About }, today: string): Match | LeftOut {
  const { department, level, about } = who;
  const days = listing.closes ? daysLeft(listing.closes, today) : null;
  const out = (why: LeftOut["why"]): LeftOut => ({ listing, why });
  if (!isOpen(listing, today)) return out("closed");
  if (listing.levels?.length && !(level && listing.levels.includes(level))) return out("level");
  if (listing.departments?.length && !(department && listing.departments.includes(department))) return out("course");
  if (about.kinds.length && !about.kinds.includes(listing.kind)) return out("goal");

  const why: string[] = [], careful: string[] = [];
  let score = 0;
  if (listing.ownRule) careful.push(`Their own rule: ${listing.ownRule}`);
  if (listing.departments?.length && department === "Another course") careful.push("They want certain courses only. Check that yours is on the list.");
  else if (listing.departments?.length) { why.push(`They want ${department} students.`); score += 3; }
  else if (listing.departments) why.push("Open to any course.");
  else careful.push("We couldn’t confirm which courses can apply.");
  if (listing.levels?.length) { why.push(level === "Graduate or NYSC" ? "Open to graduates." : `Open to ${level}.`); score += 2; }
  else if (listing.levels) why.push("Open to every level.");
  else careful.push("We couldn’t confirm which levels can apply.");
  if (listing.places.length) {
    const anywhere = about.places.includes("Anywhere in Nigeria") && listing.places.some((p) => p !== "Online");
    const at = listing.places.find((p) => about.places.includes(p));
    if (at || anywhere) { why.push(at === "Online" ? "It’s online." : `It’s in ${at ?? listing.places[0]}.`); score += 2; }
    else if (about.places.length) { careful.push(`It’s in ${listing.places.join(" or ")}, which you didn’t choose.`); score -= 3; }
  }
  if (listing.time && about.times.length) {
    if (about.times.includes(listing.time) || about.times.includes("Any time")) { why.push(`You’re free: ${listing.time.toLowerCase().replace("june", "June").replace("august", "August")}.`); score += 1; }
    else { careful.push(`It runs ${listing.time === "Weekends" ? "on weekends" : listing.time === "After I graduate" ? "after you graduate" : `from ${listing.time}`}. Check that you’re free.`); score -= 1; }
  }
  for (const s of listing.skills) if (about.skills.includes(s)) { why.push(`You have this skill: ${s}.`); score += 1; }
  if (days === null) careful.push("We couldn’t confirm the deadline.");
  return { listing, days, why, careful, score };
}

/** Best match first. When two fit equally well, the one Cubbes checked goes on top, then the one closing first. */
export function rank(listings: Listing[], who: Parameters<typeof match>[1], today: string) {
  const matches: Match[] = [], left: LeftOut[] = [];
  for (const l of listings) {
    if (!showing(l)) continue;
    const m = match(l, who, today);
    if ("score" in m) matches.push(m); else left.push(m);
  }
  const ok = (m: Match) => (m.listing.status === "checked" ? 0 : 1);
  matches.sort((a, b) => b.score - a.score || ok(a) - ok(b) || (a.days ?? 1e4) - (b.days ?? 1e4) || a.listing.id.localeCompare(b.listing.id));
  return { matches, left };
}

const FREE = /\b(no|without( any)?|never (pay|charge)( a| any)?|free of)\s+(application |processing |registration |hidden )?(fees?|charges?|payments?|costs?)\b/gi;
const MONEY = /(processing|application|registration|acceptance|training|clearance|form)\s+(fee|charge|payment)|\bpay\b[^.]{0,40}(₦|ngn|naira|\$)|(₦|ngn)\s?[\d,]+[^.]{0,40}\b(to (apply|register|confirm|secure)|fee)\b|gift ?card/i;
const SECRET = /\b(bvn|nin|atm card|card number|cvv|bank (details|login)|otp)\b/i;
/** The safety check on everything AI finds. Returns the reason to hide it, or null when it can be shown. */
export function safety(page: { url?: string; text: string }, trusted: string[]): string | null {
  let host = "";
  try { const u = new URL(page.url ?? ""); if (u.protocol === "https:") host = u.hostname.replace(/^www\./, ""); } catch {}
  if (!host) return "It has no official page we can open.";
  if (!trusted.some((t) => host === t || host.endsWith(`.${t}`))) return "The website isn’t on our trusted list.";
  // "We pay you ₦60,000 a month" is good news, so take it out before looking for fees.
  const text = page.text.replace(FREE, "").replace(/\b(we|they|the (company|organisation|fellowship|programme))( will| also)? pays?\b(?:(?!\b(fees?|charges?|payments?|processing|application|registration|acceptance|training|clearance|form|you (must|will|need|have))\b)[^.])*/gi, "");
  if (MONEY.test(text)) return "The page seems to ask people to pay.";
  if (SECRET.test(text)) return "The page asks for bank or identity details.";
  return null;
}

/** Two weeks, three days and one day before it closes. Days that have passed are left out. */
export const reminders = (closes: string, today: string) => [14, 3, 1].map((before) => ({ before, on: addDays(closes, -before) })).filter((r) => r.on > today);
export const leftText = (days: number | null) => (days === null ? "No deadline given" : days === 0 ? "Closes today" : days === 1 ? "1 day left" : `${days} days left`);

/** A calendar file with the deadline and its alarms. It works in Google, Apple and Outlook calendars. */
export function calendarFile(l: Pick<Listing, "id" | "title" | "org" | "url">, closes: string, now = new Date()) {
  const esc = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  // Lines may be at most 75 bytes, so longer ones carry on after a space.
  const fold = (s: string) => { const out: string[] = []; let cur = "", n = 0; for (const c of s) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { out.push(cur); cur = " "; n = 1; } cur += c; n += b; } return [...out, cur].join("\r\n"); };
  const d = (iso: string) => iso.replaceAll("-", "");
  const alarm = (n: number) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(`${l.title} closes soon`)}`, `TRIGGER:-P${n}D`, "END:VALARM"];
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cubbes Academy//Opportunities//EN", "BEGIN:VEVENT", `UID:${l.id}@academy.cubbes`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${d(closes)}`, `DTEND;VALUE=DATE:${d(addDays(closes, 1))}`, `SUMMARY:${esc(`Closes today: ${l.title}, ${l.org}`)}`, `DESCRIPTION:${esc(`Official page: ${l.url}`)}`, ...alarm(14), ...alarm(3), ...alarm(1), "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
