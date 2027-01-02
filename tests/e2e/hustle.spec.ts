import { expect, test } from "@playwright/test";
import { DAYS } from "../../content/hustle";
import { shot, sound, tap } from "./helpers";
test("five days of ₦20,000 Hustle, one day at a time", async ({ page: p }, info) => {
  const S = (n: string) => shot(p, `${info.project.name}-hustle-${n}`), errors: string[] = []; p.on("pageerror", (e) => errors.push(e.message));
  await p.clock.install({ time: new Date("2027-01-04T09:00:00") });
  await p.goto("/hustle"); await p.getByLabel("Name your business").fill("Mama T Zobo"); await sound(p, "start"); await S("start"); await tap(p, "Open for business");
  for (let d = 0; d < 5; d++) {
    await p.getByRole("heading", { level: 1, name: DAYS[d].title }).waitFor(); await sound(p, `day ${d + 1}`); await S(`day${d + 1}`);
    await p.getByRole("main").getByRole("button").nth([1, 1, 1, 1, 2][d]).click();
    await p.getByRole("heading", { name: "How many bottles today?" }).waitFor(); await tap(p, "5 more"); if (!d) { await sound(p, "make"); await S("make"); } await tap(p, "Start selling");
    await p.clock.runFor(2500); await p.getByText("Tomorrow:").waitFor(); await sound(p, "night"); await S(`night${d + 1}`);
    if (d < 4) { await tap(p, "Close for today"); await p.getByText(`Day ${d + 2} opens at midnight.`).waitFor(); if (!d) { await sound(p, "wait"); await p.reload(); await p.getByText("Closed for today").waitFor(); } await p.clock.setSystemTime(new Date(`2027-01-0${5 + d}T09:00:00`)); await p.reload(); }
  }
  await tap(p, "See how you did"); await p.getByText("Mama T Zobo, after five days").waitFor(); await sound(p, "end"); await S("end"); expect(errors).toEqual([]);
  await p.goto("/home"); await p.getByText("₦20,000 Hustle").waitFor(); await sound(p, "home"); await S("home");
});
