// A real Postgres in memory with our own migration in it, set up the way Supabase sets up roles and auth.uid().
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
const dir = new URL("../../supabase/migrations/", import.meta.url);
export async function database() {
  const db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, password text, confirmed boolean default false, meta jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    grant usage on schema public, auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;`);
  for (const f of readdirSync(dir).sort()) await db.exec(readFileSync(new URL(f, dir), "utf8"));
  /** Runs one query as a signed-in person, or as a stranger when uid is null. */
  const as = (uid, sql, params = []) => db.transaction(async (t) => {
    await t.query("select set_config('request.uid', $1, true)", [uid ?? ""]);
    await t.exec(`set local role ${uid ? "authenticated" : "anon"}`);
    return t.query(sql, params);
  });
  return { db, as };
}
