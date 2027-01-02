"use client";
import { useSyncExternalStore } from "react";
import type { Box, TrackId } from "@/content/types";
import type { PartId } from "@/content/course";

export type Task = { text: string; box?: Box };
export type SavedStatus = "Preparing" | "Applied" | "Interview" | "Accepted" | "Not this time";
/** Keeps the name and deadline, so a saved listing still makes sense if we remove it. */
export type Saved = { title: string; org: string; closes?: string; status: SavedStatus; ticks: number[] };
export type SkillPick = { name: string; how: string; by: string };

export type Place = { name: string; how: string };
export type Sent = { to: string; on: string };

/** Everything we keep for one learner. Saved on their device until accounts exist. */
export type Learner = {
  version: 1;
  name: string;
  department?: string;
  level?: string;
  track?: TrackId;
  answers: (number | undefined)[];
  goal?: number;
  hours: number;
  checked: boolean;
  done: Partial<Record<PartId, string>>;
  step: Partial<Record<PartId, number>>;
  picks: string[];
  because: Record<string, string>;
  myTasks: string[];
  aiWrong: number[];
  aiMissing?: number;
  sort: Record<string, Box>;
  quick?: number;
  career?: string;
  lists: Record<string, Task[]>;
  interview: { notes: string[]; waiting: boolean; changed: string };
  day: { answers: Record<string, string>; message: string; shown: boolean; reflect: string[] };
  compare: { ticks: boolean[]; a: string; aSource: string; b: string; bSource: string; first: string; why: string };
  plan: { skills: Partial<Record<Box, SkillPick>>; answers: string[] };
  votes: string[];
  /** Get Your First Internship. Kept apart so work on one part never overwrites another. */
  intern: { pick?: number; work: string; from: string; months: string; quiz?: number; proofs: string[]; offers: Record<number, boolean>; cut: number[]; ready: number[] };
  cv: { phone: string; email: string; town: string; study?: string; school: string; finish: string; skills: string; referee: string };
  places: Place[];
  pitch: { to: string; text: string };
  answers3: string[];
  sent: Sent[];
  /** What we match opportunities on. Written by the learner. */
  about: { ready: boolean; school: string; kinds: string[]; places: string[]; times: string[]; skills: string[]; story: string };
  saved: Record<string, Saved>;
  reported: string[];
  /** When each field last changed, so work from two devices can be joined. */
  at: Record<string, number>;
  /** When the learner last deleted everything. Older work is ignored. */
  resetAt: number;
};

// Every field is listed, even the empty ones, because joining work from two devices goes through this list.
export const EMPTY: { [K in keyof Required<Learner>]: Learner[K] } = {
  version: 1, name: "", department: undefined, level: undefined, track: undefined, goal: undefined, aiMissing: undefined, quick: undefined, career: undefined, answers: [], hours: 1, checked: false, done: {}, step: {}, picks: [], because: {}, myTasks: [], aiWrong: [],
  sort: {}, lists: {}, interview: { notes: [], waiting: false, changed: "" }, day: { answers: {}, message: "", shown: false, reflect: [] },
  compare: { ticks: [], a: "", aSource: "", b: "", bSource: "", first: "", why: "" }, plan: { skills: {}, answers: [] }, votes: [], intern: { work: "", from: "", months: "", proofs: [], offers: {}, cut: [], ready: [] }, cv: { phone: "", email: "", town: "", school: "", finish: "", skills: "", referee: "" }, places: [], pitch: { to: "", text: "" }, answers3: [], sent: [], about: { ready: false, school: "", kinds: [], places: [], times: [], skills: [], story: "" }, saved: {}, reported: [], at: {}, resetAt: 0,
};

export const KEY = "cubbes-academy";
const listeners = new Set<() => void>();
let current: Learner = EMPTY;
let loaded = false;
let saveFailed = false;

function read(): Learner {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const data = JSON.parse(raw);
    return data?.version === 1 ? { ...EMPTY, ...data } : EMPTY;
  } catch {
    return EMPTY;
  }
}
function snapshot() {
  if (!loaded) {
    current = read();
    loaded = true;
  }
  return current;
}
const emit = () => listeners.forEach((l) => l());
function subscribe(listener: () => void) {
  listeners.add(listener);
  const other = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    current = read();
    emit();
  };
  window.addEventListener("storage", other);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", other);
  };
}

function write(next: Learner) {
  current = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
    saveFailed = false;
  } catch {
    saveFailed = true; // private mode or full storage: keep working in memory and tell the learner
  }
  emit();
}
const changed = new Set<() => void>();
/** Runs after the learner changes something here, but not when work arrives from their account. */
export function onChange(f: () => void) {
  changed.add(f);
  return () => void changed.delete(f);
}

export function update(change: Partial<Learner> | ((l: Learner) => Partial<Learner>)) {
  const before = snapshot();
  const part = typeof change === "function" ? change(before) : change;
  const now = Math.max(Date.now(), before.resetAt + 1, ...Object.values(before.at));
  const at = { ...before.at };
  for (const k of Object.keys(part)) at[k] = now;
  write({ ...before, ...part, at });
  changed.forEach((f) => f());
}
export const getLearner = snapshot;
/** Puts work from an account on this device. */
export const replaceLearner = (next: Learner) => write(next);
/** Deletes the work itself, on every device that uses this account. */
export function reset() {
  write({ ...EMPTY, resetAt: Math.max(Date.now(), ...Object.values(snapshot().at)) });
  changed.forEach((f) => f());
}
/** Clears this device only. The account keeps its copy. */
export function clearDevice() {
  current = EMPTY;
  try {
    window.localStorage.removeItem(KEY);
  } catch {}
  emit();
}
export function finish(id: PartId) {
  update((l) => ({ done: { ...l.done, [id]: l.done[id] ?? new Date().toISOString() }, step: { ...l.step, [id]: 0 } }));
}

const noop = () => () => {};
/** `ready` is false on the server and during hydration, so saved work never flashes as empty. */
export function useLearner() {
  const learner = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return { learner, ready, saveFailed };
}
