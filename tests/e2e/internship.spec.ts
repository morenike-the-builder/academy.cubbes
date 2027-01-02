import { expect, test } from "@playwright/test";
import { DRAFT, HALIMA, OFFERS, QUESTIONS } from "../../content/internship";
import { shot, sound, tap } from "./helpers";

test("a student with no account or Career Check finishes Get Your First Internship", async ({ page: p }, info) => {
  const errors: string[] = []; p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const S = (n: string) => shot(p, `${info.project.name}-intern-${n}`);
  const go = p.locator("footer").getByRole("button").last(), next = () => go.click();
  const title = (n: string | RegExp) => p.getByRole("heading", { level: 1, name: n }).waitFor();
  const on = () => p.getByRole("link", { name: /^Next:/ }).click();

  await p.goto("/courses/first-internship"); await p.getByText("You’ll finish with a CV like this.").waitFor(); await sound(p, "course"); await S("course");
  await p.getByRole("link", { name: "Start lesson 1" }).click();
  await title("You’re the one choosing"); await next(); await expect(go).toBeDisabled();
  await tap(p, /^Tobi/, false); await p.getByText("it could go to any company").waitFor(); await expect(go).toBeDisabled(); await tap(p, /^Halima/, false); await sound(p, "inbox"); await S("inbox"); await next(); await next();
  await p.getByText("Halima Yusuf").waitFor(); await sound(p, "sample cv"); await next();
  await p.getByLabel("What work do you want?").fill("an audit internship"); await p.getByLabel("When can you start?").fill("June"); await p.getByLabel("For how long?").fill("three months"); await sound(p, "aim"); await next(); await on();

  await title("Turn what you’ve done into proof"); await next(); await tap(p, /^Collected lab coat/, false); await next();
  await tap(p, "A class project"); await p.getByText("What did you make, test or find out?").waitFor();
  await p.getByLabel("Line 1").fill("I was responsible for the class money all year"); await next(); await p.getByText("Start with what you did").waitFor();
  for (let i = 0; i < 3; i++) await p.getByLabel(`Line ${i + 1}`).fill(HALIMA.proofs[i]); await sound(p, "proof"); await S("proof"); await next();
  await title("Read them as a stranger"); await tap(p, "Move line 2 to the top"); await expect(p.getByRole("main").getByRole("listitem").first()).toHaveText(HALIMA.proofs[1]); await next(); await on();

  await title("Find places to apply"); await next();
  for (let i = 0; i < OFFERS.length; i++) await p.getByRole("group", { name: `Offer ${i + 1}` }).getByRole("button", { name: OFFERS[i].ok ? "Looks normal" : "Walk away" }).click();
  await p.getByText("5 of 5 right.").waitFor(); await sound(p, "offers"); await S("offers"); await next(); await expect(go).toBeDisabled();
  const place = async (n: string) => { await p.getByLabel("Name of the place").fill(n); await p.getByLabel("How you’ll reach them").fill("Call the office"); await p.keyboard.press("Enter"); };
  await p.getByRole("button", { name: "Add Mango & Reed" }).click(); await place("Ade & Co"); await place("Ade & Co"); await expect(go).toBeDisabled(); await place("City Clinic"); await sound(p, "places"); await S("places"); await next(); await on();

  await title("Your one-page CV"); await next(); await p.getByText("Almost there").waitFor();
  for (const [k, v] of [["Your full name", "Tomi Adebayo"], ["Phone number", "0803 000 0000"], ["Email", "tomi@example.com"], ["Town or city", "Ibadan"], ["Your course", "Accounting"], ["Your school", "University of Ibadan"], ["Skills", "Excel, bookkeeping and Yoruba"]]) await p.getByLabel(k, { exact: true }).fill(v);
  await tap(p, "300 level"); await sound(p, "cv form"); await S("cv-form"); await next(); await title("Read it once more"); await p.getByText("Accounting student looking for an audit internship for three months from June").waitFor(); await next();
  await expect(go).toBeDisabled(); await place("Radio One"); await place("Green School"); await next(); await title("Your CV is ready"); await on();

  await title("Write a message they’ll answer"); await next();
  await tap(p, DRAFT[0].text); await tap(p, DRAFT[1].text); await expect(go).toBeDisabled(); await tap(p, DRAFT[0].text); await tap(p, DRAFT[4].text); await sound(p, "cut"); await S("cut"); await next();
  await tap(p, "City Clinic"); await p.getByLabel("Your message").fill("Hello"); await next(); await p.getByText("Name City Clinic, and say one thing they do.").waitFor();
  await p.getByLabel("Your message").fill(HALIMA.message.replace("Clearwell Drinks", "City Clinic")); await sound(p, "message"); await S("message"); await next(); await title("Side by side"); await next(); await on();

  await title("Get ready for the interview"); await next();
  for (const q of QUESTIONS) await p.getByLabel(q.q).fill(q.halima); await sound(p, "questions"); await S("questions"); await next(); await next();
  await expect(go).toBeDisabled(); await p.getByRole("checkbox").last().click(); await sound(p, "before"); await next(); await on();

  await title("Apply to three places"); await sound(p, "apply"); await next(); await next(); await p.getByText("Send to three different places").waitFor();
  const day = new Date(Date.now() - 8 * 864e5).toISOString().slice(0, 10), names = ["City Clinic", "Ade & Co", "Radio One"];
  for (let i = 0; i < 3; i++) { await p.getByRole("group", { name: `Application ${i + 1}` }).getByRole("button", { name: names[i] }).click(); await p.getByLabel("When you sent it").nth(i).fill(day); }
  await sound(p, "sent"); await S("sent"); await next(); await p.getByText("You have 2 more.").waitFor(); await next(); await title("You’ve applied to three places"); await sound(p, "done"); await S("done");

  await p.getByRole("link", { name: "See my certificate" }).click(); await p.getByText("with a one-page CV and three applications").waitFor(); await sound(p, "certificate");
  await p.goto("/home"); await p.getByText("Time to follow up").waitFor(); await sound(p, "home"); await S("home");
  await p.goto("/work"); await p.getByRole("button", { name: /My one-page CV/ }).click(); await p.getByRole("link", { name: "Open my CV" }).click(); await title("Your CV"); await p.getByText("Accounting, 300 level. University of Ibadan.").waitFor(); await sound(p, "cv"); await S("cv");
  await p.emulateMedia({ media: "print" }); await expect(p.getByRole("button", { name: "Save as PDF" })).toBeHidden(); await expect(p.getByText("0803 000 0000")).toBeVisible();
  if (info.project.name === "computer" && process.env.SHOTS) await p.pdf({ path: `${process.env.SHOTS}/cv.pdf`, format: "A4", preferCSSPageSize: true });
  expect(errors).toEqual([]);
});
test("later parts say what to do first", async ({ page: p }) => { await p.goto("/internship/project-2"); await p.getByText("A few things first").waitFor(); await sound(p, "locked"); await p.goto("/internship/4"); await p.getByText("One thing first").waitFor(); });
