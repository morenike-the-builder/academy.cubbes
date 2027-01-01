import type { Box, DayTask, SortTask, Track } from "@/content/types";
import { BOX_ORDER, LAST_QUESTIONS } from "@/content/course";
import type { Learner, Task } from "./store";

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
