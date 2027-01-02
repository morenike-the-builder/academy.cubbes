import { expect, test } from "@playwright/test";
import { careerCheck, shot, sound, tap } from "../e2e/helpers";

// The live site's settings, with the real listings. The clock is fixed because real deadlines pass.
test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date("2027-01-02T12:00:00+01:00")); });

test("a visitor sees real opportunities without answering anything", async ({ page: p }, i) => {
  const S = (n: string) => shot(p, `${i.project.name}-live-${n}`);
  await p.goto("/"); await p.getByText("Femi Bewaji Foundation").waitFor(); await sound(p, "front"); await S("front");
  await p.getByRole("link", { name: "See all opportunities" }).click();
  await p.getByRole("heading", { name: "9 open now" }).waitFor(); await expect(p.getByText("sample listings")).toHaveCount(0); await expect(p.getByText("Checked by Cubbes", { exact: true })).toHaveCount(5); await sound(p, "list"); await S("list");
  await tap(p, "Internships"); await p.getByRole("link", { name: "See 2027 internship programme" }).click();
  await p.getByText("A person opened the official page on 2 January.").waitFor(); await expect(p.getByText("may not fit you")).toHaveCount(0); await sound(p, "detail"); await S("detail");
  await expect(p.getByRole("link", { name: "Open the official page" })).toHaveAttribute("href", /^https:\/\/renaissanceafricacom/);
  await tap(p, "Something wrong? Tell us"); await p.getByText("your report stays on this device").waitFor(); await tap(p, "Report it");
  await p.getByRole("link", { name: "Back to opportunities" }).click(); await p.getByRole("heading", { name: "8 open now" }).waitFor();
});
test("a 300 level student gets the ones that fit", async ({ page: p }, i) => {
  await careerCheck(p, "Accounting", false); await p.goto("/opportunities/about");
  for (const c of ["Internships", "Scholarships", "Fellowships", "Lagos", "Online"]) await tap(p, c);
  await tap(p, "See my matches"); await p.getByRole("heading", { level: 1, name: "7 that may fit you" }).waitFor();
  await expect(p.getByText("Master’s scholarship in France")).toHaveCount(0); await p.getByRole("checkbox").click(); await p.getByRole("heading", { level: 1, name: "5 that may fit you" }).waitFor(); await p.getByRole("checkbox").click();
  await sound(p, "matches"); await shot(p, `${i.project.name}-live-matches`);
});
test("closed listings disappear", async ({ page: p }) => {
  await p.clock.setFixedTime(new Date("2027-01-26T12:00:00+01:00")); await p.goto("/opportunities"); await p.getByRole("heading", { name: "3 open now" }).waitFor();
  await p.clock.setFixedTime(new Date("2027-04-01T12:00:00+01:00")); await p.reload(); await p.getByText("Nothing is open right now").waitFor(); await sound(p, "empty");
});
test("the team page stays shut until it has a sign-in", async ({ page: p }) => { await p.goto("/team/opportunities"); await p.getByText("This page isn’t open yet").waitFor(); });
