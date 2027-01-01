"use client";
import { useSyncExternalStore } from "react";
import type { User } from "@supabase/supabase-js";
import { asLearner, hasWork, merge, sameWork } from "./merge";
import { EMPTY, clearDevice, getLearner, onChange, replaceLearner, update, type Learner } from "./store";
import { ACCOUNTS, supabase } from "./supabase";

type Who = { id: string; email: string };
export type SaveState = "saved" | "saving" | "offline" | "expired" | "error";
type State = { who: Who | null; save: SaveState; choice: { device: Learner; account: Learner } | null };

const WHO = "cubbes-academy-account";
const START: State = { who: null, save: "saved", choice: null };
let state = START;
const listeners = new Set<() => void>();
const set = (s: Partial<State>) => { state = { ...state, ...s }; listeners.forEach((f) => f()); };
const subscribe = (f: () => void) => { listeners.add(f); return () => void listeners.delete(f); };
export const useAccount = () => useSyncExternalStore(subscribe, () => state, () => START);

const store = {
  get(k: string) { try { return JSON.parse(localStorage.getItem(k) ?? "null"); } catch { return null; } },
  set(k: string, v: unknown) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
/** Work left by someone whose session ended before it was saved. Given back only to them. */
const held = (id: string) => `cubbes-academy-held-${id}`;

/* ---------- Saving ---------- */
let running: Promise<boolean> | null = null;
let again = false;
let timer: ReturnType<typeof setTimeout> | undefined;
const later = (ms = 1500) => { clearTimeout(timer); timer = setTimeout(() => void sync(), ms); };

/** Joins this device's work with the account's copy. Returns true when both are the same. */
export function sync(): Promise<boolean> {
  if (!state.who || state.choice || state.save === "expired") return Promise.resolve(false);
  if (running) { again = true; return running; }
  set({ save: "saving" });
  running = once(state.who.id)
    .then((ok) => { set({ save: ok ? "saved" : "error" }); return ok; })
    .catch(() => { set({ save: navigator.onLine ? "error" : "offline" }); return false; })
    .finally(() => { running = null; if (again) { again = false; later(300); } });
  return running;
}

const COLUMNS = "data,rev";
async function readRow(id: string) {
  const db = await supabase();
  const { data, error } = await db.from("learners").select(COLUMNS).eq("user_id", id).maybeSingle();
  if (error) throw error;
  return data as { data: unknown; rev: number } | null;
}
async function once(id: string): Promise<boolean> {
  const db = await supabase();
  for (let i = 0; i < 4; i++) {
    const row = await readRow(id);
    if (state.who?.id !== id) return false; // signed out while we waited
    const cloud = asLearner(row?.data);
    if (cloud) {
      const joined = merge(getLearner(), cloud);
      if (!sameWork(joined, getLearner())) replaceLearner(joined);
    }
    const mine = getLearner();
    if (row && sameWork(mine, row.data)) return true;
    // `rev` stops two devices from writing over each other.
    const res = row
      ? await db.from("learners").update({ data: mine, rev: row.rev + 1 }).eq("user_id", id).eq("rev", row.rev).select("rev")
      : await db.from("learners").insert({ user_id: id, data: mine }).select("rev");
    if (res.error && res.error.code !== "23505") throw res.error;
    if (!res.error && res.data?.length) { if (getLearner() !== mine) again = true; return true; }
  }
  return false;
}

/* ---------- Signing in and out ---------- */
let linking: string | null = null;
/** Connects a signed-in person to the work on this device. */
async function link(user: User) {
  if (state.choice || linking === user.id) return;
  const before = state.who;
  if (before?.id === user.id) { if (state.save === "expired") set({ save: "saved" }); await sync(); return; }
  linking = user.id;
  try {
    const row = await readRow(user.id);
    if (before) { store.set(held(before.id), getLearner()); clearDevice(); } // someone else's work: keep it apart
    const mine = asLearner(store.get(held(user.id)));
    let account = asLearner(row?.data) ?? EMPTY;
    if (mine) { account = merge(mine, account); store.set(held(user.id), null); }
    const device = getLearner();
    const who = { id: user.id, email: user.email ?? "" };
    store.set(WHO, who);
    if (hasWork(device) && hasWork(account) && !sameWork(device, account)) { set({ who, choice: { device, account } }); return; }
    if (!hasWork(device)) replaceLearner(device.name && !account.name ? merge(account, device) : account);
    set({ who, save: "saving" });
    const name = String(user.user_metadata?.full_name ?? "").slice(0, 120);
    if (name && !getLearner().name) update({ name });
    await sync();
  } catch {
    set({ save: navigator.onLine ? "error" : "offline" });
  } finally {
    linking = null;
  }
}
/** The learner had work in both places and picked one. Returns false if it couldn't be saved. */
export async function choose(which: "device" | "account") {
  const c = state.choice, id = state.who?.id;
  if (!c || !id) return true;
  if (which === "account") replaceLearner(c.account);
  else {
    // Give every field a new time so this copy wins, then put it in place of the account's copy.
    const now = Date.now(), at: Learner["at"] = {};
    for (const k of Object.keys(EMPTY)) at[k] = now;
    const mine = { ...c.device, at };
    try {
      const db = await supabase();
      const { data: row } = await db.from("learners").select("rev").eq("user_id", id).maybeSingle();
      const { data, error } = await db.from("learners").update({ data: mine, rev: (row?.rev ?? 1) + 1 }).eq("user_id", id).select("rev");
      if (error || !data?.length) return false;
    } catch { return false; }
    replaceLearner(mine);
  }
  set({ choice: null });
  await sync();
  return true;
}

function forget() {
  clearTimeout(timer);
  store.set(WHO, null);
  clearDevice();
  set({ who: null, save: "saved", choice: null });
}
/** Returns false, and stays signed in, if some work isn't saved yet. */
export async function signOut(force = false) {
  if (!force && !(await sync())) return false;
  if (!force && again) { again = false; if (!(await sync())) return false; }
  const db = await supabase();
  forget();
  await db.auth.signOut({ scope: "local" }).catch(() => {});
  return true;
}
export async function deleteAccount() {
  const db = await supabase();
  const { error } = await db.rpc("delete_my_account");
  if (error) return false;
  forget();
  await db.auth.signOut({ scope: "local" }).catch(() => {});
  return true;
}

let started = false;
let listening = false;
/** Called once when the app opens. Guests never load the account code. */
export function startAccounts() {
  if (!ACCOUNTS || started) return;
  started = true;
  const who = store.get(WHO) as Who | null;
  if (who?.id) set({ who });
  onChange(() => { if (state.who) later(); });
  const now = () => { if (state.who && document.visibilityState === "visible") void (listening ? sync() : connect()); };
  window.addEventListener("online", now);
  window.addEventListener("offline", () => state.who && set({ save: "offline" }));
  document.addEventListener("visibilitychange", () => (document.visibilityState === "hidden" ? state.who && void sync() : now()));
  if (who?.id || /access_token=|error_description=/.test(location.hash)) void connect();
}
/** Loads the account code and listens for sign-in. */
export async function connect() {
  try {
    const db = await supabase();
    if (listening) return db;
    listening = true;
    db.auth.onAuthStateChange((event, session) => {
      // Supabase asks us not to call it from inside this function, so wait a moment.
      setTimeout(() => {
        if (session?.user) void link(session.user);
        else if (state.who && (event === "SIGNED_OUT" || event === "INITIAL_SESSION") && navigator.onLine) set({ save: "expired" });
      }, 0);
    });
    return db;
  } catch {
    if (state.who) set({ save: "offline" });
    return null;
  }
}

/* ---------- Messages people can act on ---------- */
export function problem(e: unknown): string {
  const err = e as { code?: string; name?: string; status?: number } | null;
  if (!navigator.onLine || err?.name === "AuthRetryableFetchError") return "We couldn’t connect. Check your data and try again.";
  switch (err?.code) {
    case "invalid_credentials": return "That email and password don’t match. Try again, or reset your password.";
    case "otp_expired": return "That code is wrong or has expired. Check the latest email, or ask for a new code.";
    case "weak_password": return "That password is too easy to guess. Use a longer one.";
    case "same_password": return "That’s your old password. Choose a new one.";
    case "email_address_invalid": case "validation_failed": return "Check your email address. Something in it isn’t right.";
    case "over_email_send_rate_limit": return "We’ve sent too many emails. Wait a few minutes, then ask again.";
    case "over_request_rate_limit": return "Too many tries. Wait a few minutes, then try again.";
    case "signup_disabled": return "New accounts are closed right now. You can keep learning without one.";
    default: return "Something went wrong on our side. Please try again.";
  }
}
