import type { Box, DayTask, SortTask, Track } from "@/content/types";
import { BOX_ORDER, LAST_QUESTIONS } from "@/content/course";
import type { Learner, Place, Sent, Task } from "./store";

/**
 * Feedback that follows written rules. It can tell when something is missing.
 * It can't judge quality. That part is for Cubbes AI, once it is connected.
 */
export const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);
export const wordCount = (text: string) => words(text).length;

export function overlap(a: string, b: string) {
  const set = (t: string) => new Set(words(t.toLowerCase().replace(/[^a-z\s]/g, "")).filter((w) => w.length > 3));
  const A = set(a), B = set(b);
  if (!A.size || !B.size) return 0;
  const same = [...A].filter((w) => B.has(w)).length;
  return same / Math.min(A.size, B.size);
}

export function checkCompare(c: Learner["compare"], names: string[]) {
  const [first, second] = names;
  const out: string[] = [];
  if (wordCount(c.a) < 20) out.push(`Say more about ${first}. What would I see this person doing at 11 am?`);
  if (wordCount(c.b) < 20) out.push(`Say more about ${second}. What would I see this person doing at 11 am?`);
  if (!c.aSource.trim() || !c.bSource.trim()) out.push("Where did you find your facts? Add a link or a person’s name for each career.");
  if (!out.length && overlap(c.a, c.b) > 0.7) out.push("These could be the same job. What is one thing only the second person does?");
  if (!c.first) out.push("Choose the career you want to test first.");
  if (wordCount(c.why) < 5) out.push("Why does that one suit you, and not just anyone?");
  return out;
}

export function checkAiList(track: Track, picked: number[], missing?: number) {
  const wrong = track.aiWrong.map((w) => w.index);
  const found = wrong.filter((i) => picked.includes(i)).length + (missing === 0 ? 1 : 0);
  const extra = picked.filter((i) => !wrong.includes(i)).length;
  return { found, extra, all: found === 3 && extra === 0 };
}

export const scoreSort = (tasks: SortTask[], picked: Record<string, Box>) => tasks.filter((t) => picked[t.task] === t.box).length;

export function checkMessage(day: DayTask, text: string) {
  const out: string[] = [];
  const n = wordCount(text);
  if (n < 12) out.push("Write a little more, so the reader can act without calling you.");
  if (day.kind === "write") {
    if (n > day.maxWords) out.push(`It’s ${n} words. Cut it to ${day.maxWords} or fewer.`);
    for (const a of day.avoid) if (a.words.some((w) => new RegExp(`\\b${w}\\b`, "i").test(text))) out.push(a.say);
  }
  return out;
}

export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

export function checkSkills(plan: Learner["plan"], now = today()) {
  const out: string[] = [];
  const picked = BOX_ORDER.filter((b) => plan.skills[b]?.name.trim());
  if (picked.length < 3) out.push("Choose one skill from each box.");
  for (const b of picked) {
    const s = plan.skills[b]!;
    if (wordCount(s.how) < 3) out.push(`Say how you’ll practise “${s.name}”.`);
    if (!s.by) out.push(`Choose a date for “${s.name}”.`);
    else if (s.by < now) out.push(`The date for “${s.name}” has passed. Choose a new one.`);
  }
  return out;
}

export const checkAnswer = (department: string, i: number, text: string) =>
  wordCount(text) < 8 ? LAST_QUESTIONS(department)[i].nudge : null;

/** The numbers on the career card come from the learner's own list. */
export function cardNumbers(list: Task[] = []) {
  const total = list.length;
  const ai = list.filter((t) => t.box === "ai").length;
  return { total, ai, rest: total - ai };
}

/* ---------- Get Your First Internship ---------- */
const NUMBER = /\d|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|every|daily|weekly|monthly|once|twice)\b/i;
const VAGUE = /\b(hard[- ]?working|passionate|team player|self[- ]?motivated|dynamic|results[- ]driven|go[- ]getter|fast learner)\b/i;
/** One line of proof: an action, a size, and no opinions. */
export function checkProof(text: string) {
  if (wordCount(text) < 6) return "Say a little more. What did you do, and how did it end?";
  const vague = text.match(VAGUE);
  if (vague) return `Take out “${vague[0]}”. Say what you did that shows it.`;
  if (/^(i was|i am|i'm|i’m|was|responsible|in charge|my duties|duties)\b/i.test(text.trim())) return "Start with what you did, such as “Organised” or “Collected”.";
  if (!NUMBER.test(text)) return "Add a number. How many people? How often? For how long?";
  return null;
}
/** What they study: what they typed here, or the department from the Career Check. */
export const studyOf = (l: Pick<Learner, "cv" | "department">) => l.cv.study ?? (l.department && l.department !== "Another course" ? l.department : "");
export function checkCv(l: Pick<Learner, "name" | "cv" | "intern" | "department" | "level">) {
  const c = l.cv, out: string[] = [];
  if (wordCount(l.name) < 2) out.push("Write your first name and surname.");
  if (c.phone.replace(/\D/g, "").length < 10) out.push("Check your phone number. It looks too short.");
  if (!/^\S+@\S+\.\S+$/.test(c.email.trim())) out.push("Check your email address.");
  if (!c.town.trim()) out.push("Say which town or city you’re in.");
  if (!studyOf(l).trim() || !l.level) out.push("Add your course and your level.");
  if (!c.school.trim()) out.push("Add your school.");
  if (!l.intern.work.trim() || !l.intern.from.trim()) out.push("Say what work you want, and when you can start.");
  const good = l.intern.proofs.filter((p) => p?.trim());
  if (good.length < 3) out.push("You need three lines about what you’ve done.");
  else if (good.some((p) => checkProof(p))) out.push("One of your three lines needs work. Look for the note under it.");
  if (wordCount(c.skills) < 3) out.push("Add two or three skills you could show someone.");
  return out;
}
export function checkPitch(to: string, text: string) {
  const out: string[] = [], n = wordCount(text), t = text.toLowerCase();
  if (n < 30) out.push("It’s too short to answer. Say who you are, why this place, and what you’ve done.");
  if (n > 120) out.push(`It’s ${n} words. Cut it to 120 or fewer, so it fits on a phone.`);
  // "Clearwell" is enough to count as naming Clearwell Drinks.
  const names = words(to.toLowerCase().replace(/[^a-z0-9\s]/g, " ")).filter((w) => w.length > 2 && !/^(the|and|ltd|limited|plc|nigeria|company)$/.test(w));
  if (names.length && !names.some((w) => t.includes(w))) out.push(`Name ${to.trim()}, and say one thing they do.`);
  const vague = text.match(VAGUE) ?? text.match(/reputable (organi[sz]ation|company|firm)|any available (opportunity|position)|to whom it may concern/i);
  if (vague) out.push(`Take out “${vague[0]}”. It could go to any company.`);
  if (!text.includes("?")) out.push("End with one easy question, such as “May I send you my CV?”");
  return out;
}
export const followUp = (on: string) => new Date(Date.parse(`${on}T00:00:00Z`) + 7 * 864e5).toISOString().slice(0, 10);
export function checkSent(sent: Sent[], now = today()) {
  const out: string[] = [], full = sent.filter((s) => s.to && s.on);
  if (new Set(full.map((s) => s.to.trim().toLowerCase())).size < 3) out.push("Send to three different places, and write the date for each one.");
  if (full.some((s) => s.on > now)) out.push("One date hasn’t come yet. Write the day you really sent it.");
  return out;
}
export const goodPlaces = (p: Place[]) => p.filter((x) => x.name.trim() && x.how.trim()).length;
