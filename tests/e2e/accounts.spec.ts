import { expect, test, type Browser, type Page } from "@playwright/test";
import { careerCheck, shot, sound, tap } from "./helpers";

const API = "http://localhost:3199";
const get = async (path: string, email: string) => (await fetch(`${API}/test/${path}?email=${encodeURIComponent(email)}`)).json();
const fresh = () => `s${Date.now()}${Math.floor(Math.random() * 1e6)}@example.com`;
const PASS = "three green mangoes";
async function code(email: string, not?: string) { let c: string | null = null; await expect.poll(async () => (c = (await get("code", email)).code) && c !== not).toBeTruthy(); return c!; }
async function join(p: Page, email: string) {
  await p.goto("/join"); await p.getByLabel("Full name").fill("Tomi Adebayo"); await p.getByLabel("Email").fill(email); await p.getByLabel("New password").fill(PASS);
  await tap(p, "Create my account"); await p.getByRole("heading", { name: "Check your email" }).waitFor();
  await p.getByLabel("Code from the email").fill(await code(email)); await tap(p, "Finish"); await p.waitForURL("**/home");
}
async function signIn(p: Page, email: string, pass = PASS) { await p.goto("/signin"); await p.getByLabel("Email").fill(email); await p.getByLabel("Password", { exact: true }).fill(pass); await tap(p, "Sign in"); }
const other = async (b: Browser) => (await b.newContext()).newPage();
const saved = (p: Page) => p.getByText("Saved to your account").first().waitFor();

test("a guest creates an account and opens the same work on another device", async ({ page: p, browser }, i) => {
  const email = fresh();
  await careerCheck(p, "Microbiology", false); await p.goto("/learn/1"); await tap(p, "Next"); await tap(p, /^Food safety officer/, false);
  await p.goto("/home"); await sound(p, "home guest"); await shot(p, `${i.project.name}-acc-home`); await p.getByRole("link", { name: "Create my account" }).click();
  await p.getByLabel("Full name").waitFor(); await sound(p, "join"); await shot(p, `${i.project.name}-acc-join`);
  await join(p, email); await saved(p); await sound(p, "home member");
  const row = await get("row", email); expect(row.data.picks).toEqual(["Food safety officer"]); expect(row.data.name).toBe("Tomi Adebayo"); expect(JSON.stringify(row)).not.toContain(PASS);
  const q = await other(browser); await signIn(q, email); await q.waitForURL("**/home"); await saved(q);
  await q.goto("/learn/1"); await expect(q.getByRole("button", { name: /^Food safety officer/ })).toHaveAttribute("aria-pressed", "true");
  // A change on the second device reaches the first.
  await tap(q, /^Science writer/, false); await expect.poll(async () => (await get("row", email)).data.picks.length).toBe(2);
  await p.reload(); await expect.poll(() => p.evaluate(() => JSON.parse(localStorage.getItem("cubbes-academy")!).picks.length)).toBe(2);
});
test("wrong code, wrong password and a taken email all explain themselves", async ({ page: p, browser }, i) => {
  const email = fresh();
  await p.goto("/join"); await p.getByLabel("Full name").fill("Ada Obi"); await p.getByLabel("Email").fill(email); await p.getByLabel("New password").fill(PASS); await tap(p, "Create my account");
  await p.getByLabel("Code from the email").fill("000000"); await tap(p, "Finish"); await p.getByText("That code is wrong or has expired").waitFor(); await sound(p, "code"); await shot(p, `${i.project.name}-acc-code`);
  const q = await other(browser); const old = await code(email);
  await signIn(q, email); await q.getByText("Your account needs one more step").waitFor(); await q.getByLabel("Code from the email").fill(await code(email, old)); await tap(q, "Finish"); await q.waitForURL("**/home");
  const r = await other(browser); await signIn(r, email, "not my password"); await r.getByText("don’t match").waitFor(); await sound(r, "signin"); await shot(r, `${i.project.name}-acc-signin`);
  await r.goto("/join"); await r.getByLabel("Full name").fill("Eve"); await r.getByLabel("Email").fill(email); await r.getByLabel("New password").fill("another password"); await tap(r, "Create my account"); await r.getByText("If you already have an account with this email").waitFor();
});
test("a forgotten password can be changed", async ({ page: p, browser }) => {
  const email = fresh(); await join(p, email); await saved(p);
  const q = await other(browser); await q.goto("/reset"); await q.getByLabel("Email").fill(email); await sound(q, "reset"); await tap(q, "Send me a code");
  await q.getByLabel("Code from the email").fill(await code(email)); await q.getByLabel("New password").fill(PASS); await tap(q, "Save my new password"); await q.getByText("That’s your old password").waitFor();
  await q.getByLabel("New password").fill("seven blue kettles"); await tap(q, "Save my new password"); await q.waitForURL("**/home");
  const r = await other(browser); await signIn(r, email, "seven blue kettles"); await r.waitForURL("**/home");
});
test("work done offline is saved when data comes back", async ({ page: p, context }) => {
  const email = fresh(); await join(p, email); await careerCheck(p, "Accounting", false);
  await expect.poll(async () => (await get("row", email))?.data.checked).toBe(true);
  await p.goto("/learn/1"); await tap(p, "Next"); await context.setOffline(true); await tap(p, /^Tax adviser/, false); await p.waitForTimeout(2500);
  expect((await get("row", email)).data.picks).toEqual([]);
  await context.setOffline(false); await expect.poll(async () => (await get("row", email)).data.picks).toEqual(["Tax adviser"]);
});
test("with work in both places, the learner chooses", async ({ page: p, browser }, i) => {
  const email = fresh(); await join(p, email); await careerCheck(p, "Accounting", false); await expect.poll(async () => (await get("row", email)).data.checked).toBe(true);
  for (const [pick, want] of [["The work in my account", "Accounting"], ["The work on this device", "Mass Communication"]] as const) {
    const q = await other(browser); await careerCheck(q, "Mass Communication", false); await signIn(q, email);
    await q.getByText("Which work do you want to keep?").waitFor(); await sound(q, "choose"); await shot(q, `${i.project.name}-acc-choose`);
    await q.getByRole("button", { name: pick }).click(); await tap(q, "Keep this one"); await q.getByText("Which work do you want to keep?").waitFor({ state: "detached" });
    await expect.poll(async () => (await get("row", email)).data.department).toBe(want);
    expect(await q.evaluate(() => JSON.parse(localStorage.getItem("cubbes-academy")!).department)).toBe(want);
  }
});
test("signing out clears a shared device, and deleting an account removes everything", async ({ page: p }) => {
  const email = fresh(); await join(p, email); await careerCheck(p, "Accounting", false); await p.goto("/profile"); await sound(p, "profile"); await tap(p, "Sign out");
  await p.getByRole("link", { name: "Create my account" }).waitFor(); expect(await p.evaluate(() => localStorage.getItem("cubbes-academy"))).toBeNull();
  expect((await get("row", email)).data.checked).toBe(true);
  await signIn(p, email); await p.waitForURL("**/home"); await p.goto("/profile"); await p.getByText(email).waitFor();
  await tap(p, "Delete my account"); await p.getByRole("dialog").getByRole("button", { name: "Delete my account" }).click();
  await p.getByRole("link", { name: "Create my account" }).waitFor();
  expect(await get("row", email)).toBeNull(); expect((await get("user", email)).exists).toBe(false);
});
test("the privacy page reads well", async ({ page: p }) => { await p.goto("/privacy"); await sound(p, "privacy"); });
