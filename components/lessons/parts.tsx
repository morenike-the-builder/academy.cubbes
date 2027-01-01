"use client";
import { Lesson1, Lesson2, Lesson3, Project1 } from "./week1";
import { Lesson4, Lesson5, Project2 } from "./week2";

const ALL = { "learn/1": Lesson1, "learn/2": Lesson2, "learn/3": Lesson3, "learn/4": Lesson4, "learn/5": Lesson5, "project/1": Project1, "project/2": Project2 };
export type PartPath = keyof typeof ALL;
export function PartScreen({ path }: { path: PartPath }) { const C = ALL[path]; return <C />; }
