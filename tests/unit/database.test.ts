import { beforeAll, describe, expect, it } from "vitest";
import { database } from "../mock/database.mjs";

let as: (uid: string | null, sql: string, p?: unknown[]) => Promise<{ rows: Record<string, unknown>[]; affectedRows?: number }>, db: { query: (s: string, p?: unknown[]) => Promise<{ rows: { id: string; n: number }[] }> };
let ada: string, obi: string;
beforeAll(async () => {
  ({ as, db } = (await database()) as never);
  [ada, obi] = (await db.query("insert into auth.users (email) values ('ada@x.ng'), ('obi@x.ng') returning id")).rows.map((r) => r.id);
  await as(ada, "insert into public.learners (user_id, data) values ($1, $2)", [ada, { version: 1, name: "Ada" }]);
}, 60_000);

describe("the database protects each learner", () => {
  it("shows people only their own work", async () => {
    expect((await as(ada, "select * from public.learners")).rows).toHaveLength(1);
    expect((await as(obi, "select * from public.learners")).rows).toHaveLength(0);
  });
  it("shows strangers nothing", () => expect(as(null, "select * from public.learners")).rejects.toThrow(/permission denied/));
  it("stops people changing someone else's work", async () => {
    expect((await as(obi, "update public.learners set data = '{}' where user_id = $1 returning rev", [ada])).rows).toHaveLength(0);
  });
  it("stops people saving work under someone else's name", async () => {
    const other = (await db.query("insert into auth.users (email) values ('eve@x.ng') returning id")).rows[0].id;
    await expect(as(obi, "insert into public.learners (user_id, data) values ($1, '{}')", [other])).rejects.toThrow(/row-level security/);
    await as(obi, "insert into public.learners (user_id, data) values ($1, '{}')", [obi]);
    await expect(as(obi, "update public.learners set user_id = $1", [other])).rejects.toThrow(/row-level security/);
  });
  it("refuses very large or wrong data", async () => {
    await expect(as(ada, "update public.learners set data = $1", [{ x: "a".repeat(200_001) }])).rejects.toThrow(/learners_data_size/);
    await expect(as(ada, "update public.learners set data = '[]'")).rejects.toThrow(/learners_data_is_object/);
  });
  it("lets people delete only their own account", async () => {
    await expect(as(null, "select public.delete_my_account()")).rejects.toThrow(/permission denied/);
    await as(obi, "select public.delete_my_account()");
    expect((await db.query("select count(*)::int as n from auth.users where id = $1", [obi])).rows[0].n).toBe(0);
    expect((await db.query("select count(*)::int as n from public.learners")).rows[0].n).toBe(1);
  });
});
it("every report in reports.sql runs", async () => {
  const { readFileSync } = await import("node:fs");
  const all = readFileSync("supabase/reports.sql", "utf8").replace(/--.*$/gm, "").split(";").filter((s) => s.trim());
  expect(all).toHaveLength(4);
  for (const q of all) expect(Array.isArray((await db.query(q)).rows)).toBe(true);
});
