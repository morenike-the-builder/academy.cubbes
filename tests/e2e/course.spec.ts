import { expect, test } from "@playwright/test";
import { TRACK_LIST } from "../../content/tracks";
import { BOXES } from "../../content/course";
import { careerCheck, shot, sound, tap } from "./helpers";

for (const t of TRACK_LIST) test(`a ${t.department} student finishes the whole course`, async ({ page: p }, info) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const S = (n: string) => shot(p, `${info.project.name}-${t.id}-${n}`);
  const next = () => p.locator("footer").getByRole("button").last().click();
  const title = (n: string | RegExp) => p.getByRole("heading", { level: 1, name: n }).waitFor();

  await careerCheck(p, t.department); await sound(p, "result"); await S("result");
  await tap(p, "Start Find Your Path"); await title(/Welcome/); await sound(p, "home"); await S("home");

  // Lesson 1
  await p.getByRole("link", { name: "Start", exact: true }).click(); await title("Careers you haven’t heard of"); await sound(p, "l1"); await next();
  const [a, b] = [t.careers[1].name, t.careers[2].name];
  await expect(p.locator("footer").getByRole("button").last()).toBeDisabled();
  await tap(p, new RegExp(`^${a}`), false); await tap(p, new RegExp(`^${b}`), false); await sound(p, "l1 pick"); await S("l1-pick"); await next();
  await p.getByLabel(a).fill("check records and ask people questions"); await p.getByLabel(b).fill("meet people and explain things"); await next();
  await p.getByText(t.licence).waitFor(); await next(); await title("You have two careers to test");
  await p.getByRole("link", { name: /^Next:/ }).click();

  // Lesson 2
  await title("What a job is made of"); await next();
  for (let i = 1; i < 7; i++) { await p.getByLabel(`Task ${i}`, { exact: true }).fill(`Do thing ${i}`); await p.keyboard.press("Enter"); }
  await sound(p, "l2 tasks"); await S("l2-tasks"); await next(); await title("Here is our list"); await next();
  for (const w of t.aiWrong) await tap(p, t.aiList[w.index]);
  await tap(p, "The work with people"); await tap(p, "Check my answers"); await p.getByText("You found all three").waitFor(); await sound(p, "l2 ai"); await S("l2-ai"); await next(); await sound(p, "l2 answers"); await next();
  await p.getByRole("link", { name: /^Next:/ }).click();

  // Lesson 3
  await title("Who does it: AI, you, or both?"); await S("l3"); await next();
  for (const s of t.sort) await p.getByRole("group", { name: `Who does it: ${s.task}` }).getByRole("button", { name: BOXES[s.box].short, exact: true }).click();
  await p.getByText("5 of 5 match ours").waitFor(); await sound(p, "l3 sort"); await S("l3-sort"); await next();
  await tap(p, "Ask AI to decide."); await expect(p.locator("footer").getByRole("button").last()).toBeDisabled(); await tap(p, t.quick.best); await next();
  await p.getByRole("link", { name: /^Next:/ }).click();

  // Week 1 project: an empty page must not pass
  await title("Compare two careers"); await sound(p, "p1"); await S("p1"); await next(); await next(); await p.getByText("Almost there").waitFor();
  await p.getByLabel(a, { exact: true }).fill(t.studyExample.first); await p.getByLabel(b, { exact: true }).fill(t.studyExample.second);
  await p.getByLabel(`Where you found this: ${a}`).fill("Mr Ade"); await p.getByLabel(`Where you found this: ${b}`).fill("Mrs Obi");
  await tap(p, b); await p.getByLabel("Because…").fill("I like explaining things to people"); await sound(p, "p1 page"); await S("p1-page"); await next();
  await title("Your page is complete"); await next(); await title("Week 1 is done"); await p.getByRole("link", { name: /^Next:/ }).click();

  // Lesson 4
  await title("Ask someone who does the job"); await next(); await title(`12 tasks: ${b}`);
  const groups = p.getByRole("group", { name: /^Who does it/ }); await expect(groups).toHaveCount(12);
  for (let i = 0; i < 12; i++) await groups.nth(i).getByRole("button").nth(i < 5 ? 0 : i < 9 ? 1 : 2).click();
  await sound(p, "l4 list"); await S("l4-list"); await next(); await sound(p, "l4 ready"); await next();
  await tap(p, "I’m still waiting for a reply"); await sound(p, "l4 questions"); await S("l4-questions"); await next(); await next();
  await p.getByRole("link", { name: /^Next:/ }).click();

  // Lesson 5
  await title("Try it for one day"); await next();
  if (t.day.kind === "match") for (const i of t.day.items) await p.getByRole("group", { name: i.label }).getByRole("button", { name: i.answer, exact: true }).click();
  await sound(p, "l5 task"); await S("l5-task"); await next();
  await next(); await p.getByText("Almost there").waitFor();
  await p.getByLabel(t.day.messagePrompt).fill(t.day.example); await next(); await title("Compare it with ours"); await sound(p, "l5 compare"); await next();
  for (const q of ["Which part did you enjoy?", "Which part made you want to stop?", "Would you do this again tomorrow?"]) await p.getByLabel(q).fill("The writing");
  await next(); await p.getByRole("link", { name: /^Next:/ }).click();

  // Week 2 project
  await title("Make your skills plan"); await next(); await next(); await p.getByText("Choose one skill from each box.").waitFor();
  const day = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  for (const k of ["ai", "both", "person"] as const) await tap(p, t.skills[k][0].name);
  const dates = p.getByLabel("By when"); for (let i = 0; i < 3; i++) await dates.nth(i).fill(day);
  await sound(p, "p2 skills"); await S("p2-skills"); await next(); await title("Three last questions");
  const boxes = p.getByRole("textbox"); await next(); await p.getByText("Which task, exactly?").waitFor();
  for (let i = 0; i < 3; i++) await boxes.nth(i).fill("On Tuesday I will practise one small thing with a friend after class");
  await next(); await title("You finished the course"); await p.getByText("AI will do 5 of 12 tasks in the job I want").waitFor(); await sound(p, "p2 done"); await S("done");

  // What they keep
  await p.getByRole("link", { name: "See my certificate" }).click(); await p.getByLabel("Your full name").fill("Tomi Adebayo"); await p.keyboard.press("Tab"); await p.getByText("Tomi Adebayo").waitFor(); await sound(p, "certificate"); await S("certificate");
  await p.goto("/work"); await p.getByRole("button", { name: /Two careers, compared/ }).click(); await p.getByText("Source: Mr Ade").waitFor(); await sound(p, "work"); await p.keyboard.press("Escape"); await S("work");
  for (const k of ["/", "/home", "/courses", "/courses/find-your-path", "/courses/first-client", "/profile"]) { await p.goto(k); await p.waitForLoadState("networkidle"); await sound(p, k); await S(`page${k.replaceAll("/", "-")}`); }
  expect(errors).toEqual([]);
});
