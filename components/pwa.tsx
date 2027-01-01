"use client";
import { useEffect, useState } from "react";
import { startAccounts } from "@/lib/account";
import { Button } from "./ui";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let waiting: InstallEvent | null = null;
const CHANGED = "academy-install";

/** Registers the offline worker and keeps the browser's install prompt for later. */
export function Pwa() {
  useEffect(() => {
    startAccounts();
    const keep = (e: Event) => { e.preventDefault(); waiting = e as InstallEvent; window.dispatchEvent(new Event(CHANGED)); };
    window.addEventListener("beforeinstallprompt", keep);
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => window.removeEventListener("beforeinstallprompt", keep);
  }, []);
  return null;
}

export function InstallButton() {
  const [can, setCan] = useState(false);
  useEffect(() => {
    const look = () => setCan(!!waiting);
    look();
    window.addEventListener(CHANGED, look);
    return () => window.removeEventListener(CHANGED, look);
  }, []);
  if (!can) return <p className="text-body">On iPhone, tap Share, then Add to Home Screen. On Android, open your browser’s menu and tap Install app or Add to Home screen.</p>;
  return <Button look="line" full onClick={async () => { await waiting?.prompt(); waiting = null; setCan(false); }}>Install the app</Button>;
}
