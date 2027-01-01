import { CAREER_TASKS, TRACKS } from "@/content/tracks";
import { PARTS, type PartId } from "@/content/course";
import type { Learner, Task } from "./store";

export const trackOf = (l: Learner) => (l.track ? TRACKS[l.track] : undefined);
export const nextPart = (l: Learner) => PARTS.find((p) => !l.done[p.id]);
export const doneCount = (l: Learner) => PARTS.filter((p) => l.done[p.id]).length;
export const finished = (l: Learner) => doneCount(l) === PARTS.length;

/** What must be finished before this part makes sense. */
const NEEDS: Partial<Record<PartId, PartId[]>> = { p1: ["l1"], l4: ["l1"], p2: ["l1", "l2", "l3", "p1", "l4", "l5"] };
export const missingFor = (l: Learner, id: PartId) => PARTS.filter((p) => NEEDS[id]?.includes(p.id) && !l.done[p.id]);

export const careerOf = (l: Learner) => l.career || l.compare.first || l.picks[0];
export const draftList = (career: string): Task[] => (CAREER_TASKS[career] ?? []).map((text) => ({ text }));
export const firstName = (l: Learner) => l.name.trim().split(/\s+/)[0] ?? "";
export const niceDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
