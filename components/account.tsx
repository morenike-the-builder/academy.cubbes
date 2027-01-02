"use client";
import Link from "next/link";
import { useState } from "react";
import { ALL_PARTS } from "@/content/course";
import { choose, deleteAccount, signOut, sync, useAccount } from "@/lib/account";
import { useLearner, type Learner } from "@/lib/store";
import { ACCOUNTS } from "@/lib/supabase";
import { Button, Choice, Dialog, Icon, LinkButton, Note, Panel } from "./ui";

/** Tells learners where their work is, and offers guests an account. */
export function SaveCard({ guestOnly = false }: { guestOnly?: boolean }) {
  const { who, save } = useAccount();
  const { ready } = useLearner();
  if (!ready || (guestOnly && (who || !ACCOUNTS))) return null;
  if (!ACCOUNTS) return <Panel><p className="flex items-center gap-2 font-semibold"><Icon name="check" size={20} weight={3} />Your work is saved on this device</p><p className="mt-1 text-base text-body">Don’t clear your browser data, or you’ll lose it.</p></Panel>;
  if (!who) return <Panel className="flex flex-col gap-3 !bg-aqua"><h2 className="text-2xl">Keep your work safe</h2><p>It’s only on this device now. Create a free account to open it on any phone or computer.</p><LinkButton href="/join" full>Create my account</LinkButton><p className="text-base">Have one already? <Link href="/signin" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Sign in</Link></p></Panel>;
  return <Panel><SaveLine /><p className="mt-1 text-base text-body">{save === "offline" ? "Keep going. We’ll save to your account when you have data." : save === "expired" ? "Your work is safe on this device until you do." : "Sign in on any device to open it."}</p>{save === "expired" && <LinkButton href="/signin" look="line" full className="mt-3">Sign in</LinkButton>}{save === "error" && <Button look="line" full className="mt-3" onClick={() => void sync()}>Try again</Button>}</Panel>;
}
const LINE = { saved: "Saved to your account", saving: "Saving to your account…", offline: "You’re offline", expired: "Sign in again to save your work", error: "We couldn’t save to your account" };
const SaveLine = () => { const { save } = useAccount(); return <p role="status" className="flex items-center gap-2 font-semibold">{save === "saved" && <Icon name="check" size={20} weight={3} />}{LINE[save]}</p>; };

export function AccountPanel() {
  const { who } = useAccount();
  const [ask, setAsk] = useState<"out" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  if (!ACCOUNTS) return null;
  if (!who) return <SaveCard />;
  const run = async (f: () => Promise<boolean>, fail: string) => { setBusy(true); setMsg(""); const ok = await f().catch(() => false); setBusy(false); if (ok) setAsk(null); else setMsg(fail); return ok; };
  return (
    <>
      <Panel className="flex flex-col items-start gap-3"><h2 className="text-2xl">Your account</h2><p className="max-w-full break-words">{who.email}</p><SaveLine /><div className="flex flex-wrap gap-3">
        <Button look="line" disabled={busy} onClick={async () => { if (!(await run(() => signOut(), ""))) setAsk("out"); }}>Sign out</Button><Button look="line" onClick={() => { setMsg(""); setAsk("delete"); }}>Delete my account</Button></div></Panel>
      <Dialog open={ask === "out"} onClose={() => setAsk(null)} title="Some work isn’t saved yet"><p>If you sign out now, your latest changes will be lost. Connect to the internet first to keep them.</p><div className="flex flex-wrap gap-3"><Button onClick={() => setAsk(null)}>Stay signed in</Button><Button look="line" onClick={() => void run(() => signOut(true), "We couldn’t sign you out. Try again.")}>Sign out anyway</Button></div></Dialog>
      <Dialog open={ask === "delete"} onClose={() => setAsk(null)} title="Delete your account?"><p>Your account, lessons, projects and certificate will be deleted for good. You can’t undo this.</p>{msg && <Note>{msg}</Note>}<div className="flex flex-wrap gap-3"><Button disabled={busy} onClick={() => void run(deleteAccount, "We couldn’t delete it. Check your data and try again.")}>{busy ? "Deleting…" : "Delete my account"}</Button><Button look="line" onClick={() => setAsk(null)}>Keep my account</Button></div></Dialog>
    </>
  );
}

const sum = (l: Learner) => { const n = ALL_PARTS.filter((p) => l.done[p.id]).length; return `${l.department ?? "No department chosen"}. ${n} ${n === 1 ? "part" : "parts"} finished.`; };
/** Shown when someone signs in and both places hold work. We never pick for them. */
export function ChooseWork() {
  const { choice } = useAccount();
  const [pick, setPick] = useState<"device" | "account" | null>(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState(false);
  if (!choice) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white" role="dialog" aria-modal="true" aria-labelledby="choose">
      <div className="mx-auto flex max-w-xl flex-col gap-5 px-5 py-14"><h2 id="choose" className="display">Which work do you want to keep?</h2><p>There’s work on this device and in your account. Choose one. The other will be removed.</p>
        <Choice on={pick === "account"} onClick={() => setPick("account")}><span><span className="block">The work in my account</span><span className="font-normal">{sum(choice.account)}</span></span></Choice>
        <Choice on={pick === "device"} onClick={() => setPick("device")}><span><span className="block">The work on this device</span><span className="font-normal">{sum(choice.device)}</span></span></Choice>
        {bad && <Note>We couldn’t save that. Check your data and try again.</Note>}
        <Button disabled={!pick || busy} onClick={async () => { setBusy(true); setBad(false); setBad(!(await choose(pick!))); setBusy(false); }}>{busy ? "Saving…" : "Keep this one"}</Button></div>
    </div>
  );
}
