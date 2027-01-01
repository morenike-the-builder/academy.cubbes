"use client";
import { useSyncExternalStore } from "react";
import type { Box, TrackId } from "@/content/types";
import type { PartId } from "@/content/course";

export type Task = { text: string; box?: Box };
export type SkillPick = { name: string; how: string; by: string };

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
};

export const EMPTY: Learner = {
  version: 1, name: "", answers: [], hours: 1, checked: false, done: {}, step: {}, picks: [], because: {}, myTasks: [], aiWrong: [],
  sort: {}, lists: {}, interview: { notes: [], waiting: false, changed: "" }, day: { answers: {}, message: "", shown: false, reflect: [] },
  compare: { ticks: [], a: "", aSource: "", b: "", bSource: "", first: "", why: "" }, plan: { skills: {}, answers: [] }, votes: [],
};

const KEY = "cubbes-academy";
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

export function update(change: Partial<Learner> | ((l: Learner) => Partial<Learner>)) {
  const before = snapshot();
  current = { ...before, ...(typeof change === "function" ? change(before) : change) };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
    saveFailed = false;
  } catch {
    saveFailed = true; // private mode or full storage: keep working in memory and tell the learner
  }
  emit();
}
export function reset() {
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
