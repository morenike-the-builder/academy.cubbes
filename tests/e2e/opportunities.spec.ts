import { expect, test, type Page } from "@playwright/test";
import { careerCheck, shot, sound, tap } from "./helpers";

async function setUp(p: Page) {
  await careerCheck(p, "Accounting", false);
  await p.goto("/home"); await p.getByRole("link", { name: "Opportunities" }).filter({ visible: true }).click();
  await p.getByRole("link", { name: "Show the ones that fit me" }).click(); await p.getByRole("heading", { name: "Tell us about you" }).waitFor();
  await expect(p.getByRole("button", { name: "See my matches" })).toBeDisabled();
  for (const c of ["Excel", "Internships", "Scholarships", "Fellowships", "Lagos", "Online", "June to August"]) await tap(p, c);
}
const ready = async (p: Page) => { await setUp(p); await tap(p, "See my matches"); await p.getByRole("heading", { level: 1, name: /that may fit you/ }).waitFor(); };

test("a student finds, saves and prepares for an opportunity", async ({ page: p }, i) => {
  const errors: string[] = []; p.on("pageerror", (e) => errors.push(e.message));
  const S = (n: string) => shot(p, `${i.project.name}-opp-${n}`);
  await careerCheck(p, "Accounting", false); await p.goto("/opportunities"); await p.getByRole("link", { name: "Show the ones that fit me" }).waitFor(); await sound(p, "start"); await S("start");
  await setUp(p); await p.getByLabel("Another skill").fill("Bookkeeping with Sage"); await p.keyboard.press("Enter"); await sound(p, "about"); await S("about");
  await tap(p, "See my matches"); await p.getByRole("heading", { level: 1, name: "5 that may fit you" }).waitFor(); await sound(p, "matches"); await S("matches");
  await expect(p.getByRole("heading", { level: 3 }).first()).toHaveText("Audit internship");
  await expect(p.getByText("Site internship")).toHaveCount(0); await p.getByRole("button", { name: /We left out/ }).click(); await p.getByText("are for other courses").waitFor();
  await p.getByRole("checkbox").click(); await p.getByRole("heading", { level: 1, name: "3 that may fit you" }).waitFor(); await expect(p.getByText("Found by AI")).toHaveCount(0); await p.getByRole("checkbox").click();
  await p.getByRole("link", { name: "See Audit internship" }).click(); await p.getByText("They want Accounting students.").waitFor(); await sound(p, "detail"); await S("detail");
  await tap(p, "Save this"); await tap(p, "Saved"); await tap(p, "Save this");
  await p.getByRole("checkbox", { name: "Ask a lecturer for a reference letter" }).click(); await p.getByText("1 of 4").waitFor();
  const [file] = await Promise.all([p.waitForEvent("download"), tap(p, "Add to my calendar")]); expect(file.suggestedFilename()).toBe("audit-internship.ics");
  await p.goto("/home"); await p.getByText("Closing soon").waitFor(); await p.getByText("Closes in 12 days").waitFor(); await sound(p, "home"); await S("home");
  await p.goto("/opportunities/saved"); await p.getByText("Next: update your CV.").waitFor(); await p.getByText("closes in three days").waitFor(); await sound(p, "saved"); await S("saved");
  await tap(p, "Applied"); await p.getByText("Tell us when you hear back").waitFor(); await p.goto("/home"); await expect(p.getByText("Closing soon")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("a listing AI found carries warnings, and a report hides it", async ({ page: p }, i) => {
  await ready(p); await p.getByRole("link", { name: "See Part-time trainee" }).click();
  await p.getByText("Nobody on our team has checked this yet.").waitFor(); await p.getByText("AI thinks it closes").filter({ visible: true }).first().waitFor(); await p.getByText("We couldn’t confirm which levels can apply.").waitFor(); await sound(p, "found"); await shot(p, `${i.project.name}-opp-found`);
  await tap(p, "Something wrong? Tell us"); await tap(p, "Report it"); await p.getByText("Thank you for telling us").waitFor(); await p.getByRole("link", { name: "Back to opportunities" }).click();
  await expect(p.getByText("Part-time trainee")).toHaveCount(0);
});
test("the team approves only after five checks", async ({ page: p }, i) => {
  await p.goto("/team/opportunities"); await p.getByRole("heading", { name: "Community media fellowship" }).waitFor(); await sound(p, "review"); await shot(p, `${i.project.name}-opp-review`);
  const ok = p.getByRole("button", { name: "Approve", exact: true }); await expect(ok).toBeDisabled();
  for (let k = 0; k < 5; k++) await p.getByRole("checkbox").nth(k).click(); await ok.click(); await p.getByText(/Approved\. Students now see/).waitFor();
  await p.getByRole("button", { name: /Graduate trainee programme/ }).click(); await p.getByText("The page seems to ask people to pay.").waitFor(); await expect(ok).toBeDisabled(); await tap(p, "Remove it"); await p.getByText(/Removed\. Students can’t see/).waitFor();
});
test("links to hidden listings are safe, and the choice survives a reload", async ({ page: p }) => {
  await ready(p); await tap(p, "Save Undergraduate scholarship"); await p.reload(); await p.getByRole("link", { name: "Saved (1)" }).waitFor();
  await p.goto("/opportunities/graduate-trainee"); await p.getByText("This one isn’t available").waitFor(); await sound(p, "gone");
  await p.goto("/opportunities/nothing-here"); await p.getByText("This one isn’t available").waitFor();
});
