"use client";
import { Lesson1, Lesson2, Lesson3, Project1 } from "./week1";
import { CvPage, Intern1, Intern2, Intern3, Intern4, Intern5, InternProject1, InternProject2 } from "./internship";
import { Certificate } from "../screens/work";
import { Lesson4, Lesson5, Project2 } from "./week2";

const ALL = { "learn/1": Lesson1, "learn/2": Lesson2, "learn/3": Lesson3, "learn/4": Lesson4, "learn/5": Lesson5, "project/1": Project1, "project/2": Project2 };
export type PartPath = keyof typeof ALL;
export function PartScreen({ path }: { path: PartPath }) { const C = ALL[path]; return <C />; }

const INTERN: Record<string, () => React.ReactNode> = { "1": Intern1, "2": Intern2, "3": Intern3, "project-1": InternProject1, "4": Intern4, "5": Intern5, "project-2": InternProject2, cv: CvPage, certificate: () => <Certificate course="intern" /> };
export function InternScreen({ part }: { part: string }) { const C = INTERN[part]; return C ? <C /> : null; }
