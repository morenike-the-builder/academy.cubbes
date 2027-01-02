import { expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

export const tap = (p: Page, name: string | RegExp, exact = true) => p.getByRole("button", { name, exact }).first().click();
export async function sound(p: Page, where: string) {
  await expect(p, `${where} has a title`).toHaveTitle(/\S/); // it can arrive just after the page
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(wide, `${where} scrolls sideways`).toBeLessThanOrEqual(0);
  const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(r.violations.map((v) => `${where}: ${v.id} ${v.nodes[0].html.slice(0, 140)}`)).toEqual([]);
}
export const shot = (p: Page, name: string) => process.env.SHOTS ? p.screenshot({ path: `${process.env.SHOTS}/${name}.png`, fullPage: true }) : Promise.resolve();

export async function careerCheck(p: Page, department: string, check = true) {
  await p.goto("/check");
  await tap(p, department); await tap(p, "300 level");
  if (check) await sound(p, "check");
  await tap(p, "Next");
  for (let i = 2; i < 7; i++) { await p.getByText(`${i} of 7`).waitFor(); await p.getByRole("main").getByRole("button").first().click(); }
  await tap(p, "Get an internship"); await tap(p, "See my careers");
  await p.getByRole("heading", { name: "Three careers that fit you" }).waitFor();
}
