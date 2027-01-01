// A stand-in for Supabase, for tests only. Sign-in is simplified. The database rules are the real ones.
import { createServer } from "node:http";
import { database } from "./database.mjs";
const { db, as } = await database();
const codes = new Map(), tokens = new Map(), refresh = new Map();
const json = (res, status, body) => { res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "*" }); res.end(body === undefined ? "" : JSON.stringify(body)); };
const fail = (res, status, code) => json(res, status, { code, error_code: code, msg: code, message: code });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const user = (u) => ({ id: u.id, aud: "authenticated", role: "authenticated", email: u.email, user_metadata: u.meta, app_metadata: {}, identities: [], created_at: new Date().toISOString() });
const session = (u) => { const exp = Math.floor(Date.now() / 1000) + 3600; const a = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: u.id, exp, n: Math.random() })}.x`, r = `r${Math.random()}`; tokens.set(a, u.id); refresh.set(r, u.id); return { access_token: a, refresh_token: r, token_type: "bearer", expires_in: 3600, expires_at: exp, user: user(u) }; };
const byEmail = async (e) => (await db.query("select * from auth.users where email = $1", [String(e).toLowerCase()])).rows[0];
const byId = async (id) => (await db.query("select * from auth.users where id = $1", [id])).rows[0];
const sendCode = (email) => codes.set(String(email).toLowerCase(), String(Math.floor(1e5 + Math.random() * 9e5)));
const pgError = (res, e) => json(res, e.code === "42501" ? 403 : 400, { code: e.code, message: e.message });

createServer(async (req, res) => {
  if (req.method === "OPTIONS") return json(res, 200, {});
  const url = new URL(req.url, "http://x"), p = url.pathname, q = url.searchParams;
  let raw = ""; for await (const c of req) raw += c;
  const body = raw ? JSON.parse(raw) : {}, uid = tokens.get((req.headers.authorization ?? "").slice(7));
  try {
    if (p === "/") return json(res, 200, { ok: true });
    if (p === "/test/code") return json(res, 200, { code: codes.get(q.get("email").toLowerCase()) ?? null });
    if (p === "/test/row") return json(res, 200, (await db.query("select l.data, l.rev from public.learners l join auth.users u on u.id = l.user_id where u.email = $1", [q.get("email").toLowerCase()])).rows[0] ?? null);
    if (p === "/test/user") return json(res, 200, { exists: !!(await byEmail(q.get("email"))) });
    if (p === "/auth/v1/signup") {
      if (body.password.length < 8) return fail(res, 422, "weak_password");
      const old = await byEmail(body.email);
      if (!old) { await db.query("insert into auth.users (email, password, meta) values ($1, $2, $3)", [body.email.toLowerCase(), body.password, body.data ?? {}]); sendCode(body.email); }
      return json(res, 200, user(old ? { id: crypto.randomUUID(), email: body.email, meta: {} } : await byEmail(body.email)));
    }
    if (p === "/auth/v1/resend") { const u = await byEmail(body.email); if (u && !u.confirmed) sendCode(body.email); return json(res, 200, {}); }
    if (p === "/auth/v1/recover") { if (await byEmail(body.email)) sendCode(body.email); return json(res, 200, {}); }
    if (p === "/auth/v1/verify") { const u = await byEmail(body.email); if (!u || codes.get(u.email) !== body.token) return fail(res, 403, "otp_expired"); codes.delete(u.email); await db.query("update auth.users set confirmed = true where id = $1", [u.id]); return json(res, 200, session(u)); }
    if (p === "/auth/v1/token") {
      if (q.get("grant_type") === "refresh_token") { const u = await byId(refresh.get(body.refresh_token)); return u ? json(res, 200, session(u)) : fail(res, 400, "refresh_token_not_found"); }
      const u = await byEmail(body.email);
      if (!u || u.password !== body.password) return fail(res, 400, "invalid_credentials");
      return u.confirmed ? json(res, 200, session(u)) : fail(res, 400, "email_not_confirmed");
    }
    if (p === "/auth/v1/user") { const u = await byId(uid); if (!u) return fail(res, 401, "bad_jwt"); if (req.method === "PUT") { if (body.password === u.password) return fail(res, 422, "same_password"); await db.query("update auth.users set password = $1 where id = $2", [body.password, uid]); } return json(res, 200, user(u)); }
    if (p === "/auth/v1/logout") return json(res, 204);
    if (p === "/rest/v1/rpc/delete_my_account") { await as(uid, "select public.delete_my_account()"); return json(res, 204); }
    if (p === "/rest/v1/learners") {
      const id = q.get("user_id")?.replace("eq.", "");
      const one = (r) => json(res, 200, r.rows);
      if (req.method === "GET") return one(await as(uid, "select data, rev from public.learners where user_id = $1", [id]));
      if (req.method === "POST") return one(await as(uid, "insert into public.learners (user_id, data) values ($1, $2) returning rev", [body.user_id, body.data]));
      if (req.method === "PATCH") { const rev = q.get("rev")?.replace("eq.", ""); return one(await as(uid, `update public.learners set data = $2, rev = $3 where user_id = $1 ${rev ? "and rev = $4" : ""} returning rev`, rev ? [id, body.data, body.rev, rev] : [id, body.data, body.rev])); }
    }
    json(res, 404, { message: `not in the stand-in: ${p}` });
  } catch (e) { pgError(res, e); }
}).listen(3199, () => console.log("stand-in ready"));
