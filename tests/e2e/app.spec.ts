import { expect, test } from "@playwright/test";
import { careerCheck, shot, sound, tap } from "./helpers";

test("work is still there after closing the page", async ({ page: p }) => {
  await careerCheck(p, "Microbiology", false);
  await p.goto("/learn/1"); await tap(p, "Next"); await tap(p, /^Food safety officer/, false);
  await p.reload();
  await expect(p.getByRole("button", { name: /^Food safety officer/ })).toHaveAttribute("aria-pressed", "true");
});
test("a student whose department isn't written yet can choose an example", async ({ page: p }, i) => {
  await careerCheck(p, "Law", false);
  await p.getByText("Find Your Path isn’t written for Law yet").waitFor(); await sound(p, "law"); await shot(p, `${i.project.name}-law`);
  await expect(p.getByRole("button", { name: "Choose an example first" })).toBeDisabled();
  await tap(p, "Mass Communication"); await tap(p, "Start Find Your Path"); await p.getByRole("heading", { name: "Careers you haven’t heard of" }).waitFor();
});
test("locked parts explain what to do first", async ({ page: p }) => {
  await p.goto("/learn/3"); await p.getByText("Take the Career Check first").waitFor();
  await careerCheck(p, "Accounting", false);
  await p.goto("/project/2"); await p.getByText("A few things first").waitFor(); await sound(p, "locked");
});
test("deleting work asks first", async ({ page: p }) => {
  await careerCheck(p, "Accounting", false); await p.goto("/profile");
  await tap(p, "Delete my work"); await tap(p, "Keep my work"); await p.getByText("300 level").waitFor();
  await tap(p, "Delete my work"); await tap(p, "Delete it all"); await expect(p.getByText("300 level")).toHaveCount(0);
});
test("lessons work without data", async ({ page: p, context }) => {
  await careerCheck(p, "Accounting", false);
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await p.waitForTimeout(1500);
  await context.setOffline(true);
  await p.goto("/learn/2"); await p.getByRole("heading", { name: "What a job is made of" }).waitFor();
  await tap(p, "Next"); await p.getByLabel("Task 1", { exact: true }).fill("Match payments"); await p.keyboard.press("Enter");
  await p.getByRole("button", { name: "Save and close" }).click(); await p.getByRole("heading", { level: 1, name: /Welcome/ }).waitFor();
  await p.getByRole("link", { name: /Careers you haven’t heard of/ }).click(); await p.getByText("Ask what the person does on an ordinary Tuesday.").waitFor();
  // The naira sign lives in its own font file, so check that it was saved too.
  expect(await p.evaluate(async () => (await document.fonts.load('600 20px "Familjen Grotesk"', "₦")).length)).toBeGreaterThan(0);
});
