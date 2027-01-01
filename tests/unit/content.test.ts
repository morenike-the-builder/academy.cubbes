import { describe, expect, it } from "vitest";
import { CAREERS, QUESTIONS, matchCareers } from "@/content/careers";
import { CAREER_TASKS, TRACK_LIST } from "@/content/tracks";
import { checkMessage, wordCount } from "@/lib/feedback";

describe.each(TRACK_LIST)("$department", (t) => {
  it("has five careers, each with an ordinary Tuesday", () => {
    expect(t.careers).toHaveLength(5);
    for (const c of t.careers) expect(c.tuesday, c.name).toBeTruthy();
  });
  it("has 12 different tasks, and a list of 12 for every career", () => {
    expect(new Set(t.tasks).size).toBe(12);
    for (const c of t.careers) expect(new Set(CAREER_TASKS[c.name]).size, c.name).toBe(12);
  });
  it("has an AI list with two wrong items", () => {
    expect(t.aiList).toHaveLength(8);
    expect(t.aiWrong).toHaveLength(2);
    for (const w of t.aiWrong) expect(t.aiList[w.index]).toBeTruthy();
  });
  it("has five tasks to sort that use all three boxes", () => {
    expect(t.sort).toHaveLength(5);
    expect(new Set(t.sort.map((s) => s.box)).size).toBe(3);
  });
  it("has a one-day task whose example passes our own checks", () => {
    expect(checkMessage(t.day, t.day.example)).toEqual([]);
    if (t.day.kind === "match") for (const i of t.day.items) expect(t.day.choices).toContain(i.answer);
    else expect(wordCount(t.day.example)).toBeLessThanOrEqual(t.day.maxWords);
  });
});

it("Career Check always gives three different careers", () => {
  for (const d of Object.keys(CAREERS)) for (let k = 0; k < 4 ** 5; k++) {
    const answers = QUESTIONS.map((_, i) => Math.floor(k / 4 ** i) % 4);
    expect(new Set(matchCareers(d, answers).map((c) => c.name)).size).toBe(3);
  }
});
