import { CAREER_TASKS, TRACKS } from "@/content/tracks";
import { ALL_PARTS, partsOf, type CourseId, type PartId } from "@/content/course";
import type { Learner, Task } from "./store";

export const trackOf = (l: Learner) => (l.track ? TRACKS[l.track] : undefined);
export const nextPart = (l: Learner, course: CourseId = "path") => partsOf(course).find((p) => !l.done[p.id]);
export const doneCount = (l: Learner, course: CourseId = "path") => partsOf(course).filter((p) => l.done[p.id]).length;
export const finished = (l: Learner, course: CourseId = "path") => doneCount(l, course) === partsOf(course).length;
/** True once a learner has done anything in a course. */
export const started = (l: Learner, course: CourseId) => (course === "path" ? !!l.track : partsOf(course).some((p) => l.done[p.id] || l.step[p.id]));

/** What must be finished before this part makes sense. */
const NEEDS: Partial<Record<PartId, PartId[]>> = { p1: ["l1"], l4: ["l1"], p2: ["l1", "l2", "l3", "p1", "l4", "l5"], ip1: ["i2"], i4: ["i3"], ip2: ["ip1", "i4"] };
export const missingFor = (l: Learner, id: PartId) => ALL_PARTS.filter((p) => NEEDS[id]?.includes(p.id) && !l.done[p.id]);

export const careerOf = (l: Learner) => l.career || l.compare.first || l.picks[0];
export const draftList = (career: string): Task[] => (CAREER_TASKS[career] ?? []).map((text) => ({ text }));
export const firstName = (l: Learner) => l.name.trim().split(/\s+/)[0] ?? "";
export const niceDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
