"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { connect, problem, useAccount } from "@/lib/account";
import { useLearner } from "@/lib/store";
import { ACCOUNTS, GOOGLE } from "@/lib/supabase";
import { Button, Field, LinkButton, Logo, Note } from "../ui";

type Db = NonNullable<Awaited<ReturnType<typeof connect>>>;
const OFFLINE = { name: "AuthRetryableFetchError" };

/** Runs one request at a time and turns errors into plain words. */
function useRun() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = async (f: (db: Db) => Promise<unknown>) => {
    if (busy) return false;
    setBusy(true); setError("");
    try {
      const db = await connect();
      if (!db) throw OFFLINE;
      const e = await f(db);
      if (e) throw e;
      return true;
    } catch (e) { setError(problem(e)); return false; } finally { setBusy(false); }
  };
  return { busy, error, run, setError };
}

function Page({ title, sub, children }: { title: string; sub?: ReactNode; children: ReactNode }) {
  const head = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } window.scrollTo(0, 0); head.current?.focus({ preventScroll: true }); }, [title]);
  return (
    <div className="min-h-dvh"><header className="border-b border-line"><div className="wrap flex py-2.5"><Link href="/" aria-label="Cubbes Academy, front page" className="flex min-h-11 items-center"><Logo h={24} /></Link></div></header>
      <main className="mx-auto flex max-w-xl flex-col gap-6 px-5 pb-16 pt-9"><div><h1 ref={head} tabIndex={-1} className="display outline-none">{title}</h1>{sub && <p className="mt-3">{sub}</p>}</div>
        {ACCOUNTS ? children : <><p>Accounts aren’t open yet. You can take the whole course without one.</p><LinkButton href="/home">Go to my lessons</LinkButton></>}</main></div>
  );
}
/** Sends people on once they're signed in. */
function useDone() {
  const { who, save } = useAccount();
  const router = useRouter();
  const on = !!who && save !== "expired";
  return { on, go: () => router.replace("/home"), who };
}

function Password({ value, onChange, fresh }: { value: string; onChange: (v: string) => void; fresh?: boolean }) {
  const [show, setShow] = useState(false);
  return <div><Field label={fresh ? "New password" : "Password"} hint={fresh ? "At least 8 characters. A short sentence works well." : undefined} type={show ? "text" : "password"} name="password" autoComplete={fresh ? "new-password" : "current-password"} minLength={fresh ? 8 : undefined} maxLength={72} required value={value} onChange={(e) => onChange(e.target.value)} /><button type="button" aria-pressed={show} onClick={() => setShow(!show)} className="min-h-11 text-base font-semibold text-blue">{show ? "Hide password" : "Show password"}</button></div>;
}
const Email = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <Field label="Email" type="email" name="email" autoComplete="email" inputMode="email" required value={value} onChange={(e) => onChange(e.target.value)} />;
const Code = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <Field label="Code from the email" name="code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}" title="The code has only numbers" required value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))} />;
const Problem = ({ text }: { text: string }) => <div role="alert">{text && <Note>{text}</Note>}</div>;

function Google({ r }: { r: ReturnType<typeof useRun> }) {
  if (!GOOGLE) return null;
  return <><Button look="line" full disabled={r.busy} onClick={() => void r.run(async (db) => (await db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/home` } })).error)}>Continue with Google</Button><p className="text-center text-body">or use your email</p></>;
}

/** Sends the code again, no more than once a minute. */
function Resend({ send }: { send: () => Promise<boolean> }) {
  const [wait, setWait] = useState(60);
  const [sent, setSent] = useState(false);
  useEffect(() => { if (!wait) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  return <div><Button look="text" disabled={wait > 0} className="disabled:!bg-transparent" onClick={async () => { const ok = await send(); setSent(ok); setWait(60); }}>{wait ? `Send a new code in ${wait} seconds` : "Send a new code"}</Button><p aria-live="polite">{sent && "We’ve sent a new code. The old one won’t work now."}</p></div>;
}

function Confirm({ email, r, back }: { email: string; r: ReturnType<typeof useRun>; back: () => void }) {
  const [code, setCode] = useState("");
  const submit = (e: FormEvent) => { e.preventDefault(); void r.run(async (db) => (await db.auth.verifyOtp({ email, token: code, type: "email" })).error); };
  return <form onSubmit={submit} className="flex flex-col gap-5"><Code value={code} onChange={setCode} /><Problem text={r.error} /><Button type="submit" full disabled={r.busy}>{r.busy ? "Checking…" : "Finish"}</Button>
    <Resend send={() => r.run(async (db) => (await db.auth.resend({ type: "signup", email })).error)} />
    <p>Can’t find it? Look in your spam folder. If you already have an account with this email, no code will come. <Link href="/signin" className="font-semibold text-blue underline underline-offset-4">Sign in</Link> instead.</p><Button look="text" className="self-start" onClick={back}>Use a different email</Button></form>;
}

export function Join() {
  const { learner } = useLearner();
  const done = useDone();
  const r = useRun();
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const full = name ?? learner.name;
  useEffect(() => { if (done.on) done.go(); });
  if (sent) return <Page title="Check your email" sub={<>We sent a code to <strong className="break-words font-semibold">{email}</strong>.</>}><Confirm email={email} r={r} back={() => { r.setError(""); setSent(false); }} /></Page>;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await r.run(async (db) => (await db.auth.signUp({ email: email.trim(), password, options: { data: { full_name: full.trim() } } })).error);
    if (ok) { setEmail(email.trim()); setSent(true); }
  };
  return (
    <Page title="Create your account" sub="It’s free. Your lessons and projects will open on any device.">
      <Google r={r} />
      <form onSubmit={submit} className="flex flex-col gap-5"><Field label="Full name" hint="This goes on your certificate." name="name" autoComplete="name" maxLength={120} required value={full} onChange={(e) => setName(e.target.value)} /><Email value={email} onChange={setEmail} /><Password fresh value={password} onChange={setPassword} /><Problem text={r.error} /><Button type="submit" full disabled={r.busy}>{r.busy ? "Creating…" : "Create my account"}</Button></form>
      <p className="text-base text-body">We keep your name, email and course work. <Link href="/privacy" className="font-semibold text-blue underline underline-offset-4">See what we keep and why</Link></p>
      <p>Have an account? <Link href="/signin" className="inline-flex min-h-11 items-center font-semibold text-blue underline underline-offset-4">Sign in</Link></p>
    </Page>
  );
}

export function SignIn() {
  const done = useDone();
  const r = useRun();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState(false);
  useEffect(() => { if (done.on) done.go(); });
  if (confirm) return <Page title="Check your email" sub={<>Your account needs one more step. We sent a code to <strong className="break-words font-semibold">{email}</strong>.</>}><Confirm email={email} r={r} back={() => setConfirm(false)} /></Page>;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void r.run(async (db) => {
      const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
      if (error?.code !== "email_not_confirmed") return error;
      const again = await db.auth.resend({ type: "signup", email: email.trim() });
      if (!again.error) { setEmail(email.trim()); setConfirm(true); }
      return again.error;
    });
  };
  return (
    <Page title="Welcome back">
      <Google r={r} />
      <form onSubmit={submit} className="flex flex-col gap-5"><Email value={email} onChange={setEmail} /><Password value={password} onChange={setPassword} /><Problem text={r.error} /><Button type="submit" full disabled={r.busy}>{r.busy ? "Signing in…" : "Sign in"}</Button></form>
      <div><Link href="/reset" className="inline-flex min-h-11 items-center font-semibold text-blue underline underline-offset-4">I forgot my password</Link><p>New here? <Link href="/join" className="inline-flex min-h-11 items-center font-semibold text-blue underline underline-offset-4">Create an account</Link></p></div>
    </Page>
  );
}

export function Reset() {
  const router = useRouter();
  const r = useRun();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [checked, setChecked] = useState(false);
  const send = () => r.run(async (db) => (await db.auth.resetPasswordForEmail(email.trim())).error);
  if (!sent) return (
    <Page title="Reset your password" sub="We’ll email you a code."><form onSubmit={async (e) => { e.preventDefault(); if (await send()) setSent(true); }} className="flex flex-col gap-5"><Email value={email} onChange={setEmail} /><Problem text={r.error} /><Button type="submit" full disabled={r.busy}>{r.busy ? "Sending…" : "Send me a code"}</Button></form><Link href="/signin" className="inline-flex min-h-11 items-center self-start font-semibold text-blue underline underline-offset-4">Back to sign in</Link></Page>
  );
  const save = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await r.run(async (db) => {
      // The code works once. If only the new password is refused, don't ask for the code again.
      if (!checked) { const { error } = await db.auth.verifyOtp({ email: email.trim(), token: code, type: "recovery" }); if (error) return error; setChecked(true); }
      return (await db.auth.updateUser({ password })).error;
    });
    if (ok) router.replace("/home");
  };
  return (
    <Page title="Choose a new password" sub={<>If <strong className="break-words font-semibold">{email.trim()}</strong> has an account, we’ve sent a code to it.</>}>
      <form onSubmit={save} className="flex flex-col gap-5">{!checked && <Code value={code} onChange={setCode} />}<Password fresh value={password} onChange={setPassword} /><Problem text={r.error} /><Button type="submit" full disabled={r.busy}>{r.busy ? "Saving…" : "Save my new password"}</Button></form>{!checked && <Resend send={send} />}
    </Page>
  );
}
