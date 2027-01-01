import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Accounts appear only when the project has its Supabase keys. Without them the app still works on one device. */
export const ACCOUNTS = !!url && !!key;
export const GOOGLE = ACCOUNTS && process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === "on";

let client: Promise<SupabaseClient> | undefined;
/** Loaded only when someone uses an account, so guests don't spend data on it. */
export function supabase() {
  client ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(url, key));
  client.catch(() => { client = undefined; });
  return client;
}
