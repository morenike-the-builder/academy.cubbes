"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useLearner } from "@/lib/store";
import { useAccount } from "@/lib/account";
import { OPPORTUNITIES } from "@/lib/listings";
import { ACCOUNTS } from "@/lib/supabase";
import { Icon, Logo, cx, type IconName } from "./ui";

const TABS: { href: string; name: string; icon: IconName }[] = [
  { href: "/home", name: "Home", icon: "home" },
  { href: "/courses", name: "Courses", icon: "courses" },
  ...(OPPORTUNITIES ? [{ href: "/opportunities", name: "Opportunities", icon: "opp" as const }] : []),
  { href: "/work", name: "My work", icon: "work" },
  // The picture at the top also opens the profile, so the phone menu has room for four.
  ...(OPPORTUNITIES ? [] : [{ href: "/profile", name: "Profile", icon: "me" as const }]),
];

/** Header and menu for the signed-in style pages. */
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { learner, ready, saveFailed } = useLearner();
  const on = (href: string) => path === href || path.startsWith(`${href}/`);
  const initials = learner.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-white">
        <div className="wrap flex items-center gap-8 py-2.5">
          <Link href="/" aria-label="Cubbes Academy, front page" className="flex min-h-11 items-center"><Logo h={24} /></Link>
          <nav aria-label="Main" className="hidden gap-1 md:flex">
            {TABS.filter((t) => t.href !== "/profile").map((t) => (
              <Link key={t.href} href={t.href} aria-current={on(t.href) ? "page" : undefined} className={cx("flex min-h-11 items-center rounded-[10px] px-3.5 font-semibold", on(t.href) ? "bg-tint text-ink" : "hover:bg-soft")}>{t.name}</Link>
            ))}
          </nav>
          <Link href="/profile" aria-label="Profile" className="ml-auto flex size-11 items-center justify-center rounded-[10px] bg-ink font-semibold text-white">{ready && initials ? initials : <Icon name="me" />}</Link>
        </div>
      </header>
      {saveFailed && <p role="alert" className="bg-aqua px-5 py-3 text-center text-base font-semibold">Your browser isn’t letting us save. Your work will be lost when you close this page.</p>}
      <main className="flex-1 pb-12">{children}</main>
      <nav aria-label="Main" className="safe-b sticky bottom-0 z-10 grid grid-cols-4 border-t border-line bg-white px-2 pt-2 md:hidden">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={on(t.href) ? "page" : undefined} className={cx("flex min-h-12 flex-col items-center gap-0.5 text-sm font-semibold", on(t.href) ? "text-blue" : "text-body")}>
            <span className={cx("flex h-7 w-14 items-center justify-center rounded-[10px]", on(t.href) && "bg-tint")}><Icon name={t.icon} size={21} /></span>{t.name}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function PublicHeader() {
  const { learner, ready } = useLearner();
  const { who } = useAccount();
  return (
    <header className="border-b border-line">
      <div className="wrap flex items-center gap-4 py-3.5 md:gap-8">
        <Link href="/" aria-label="Cubbes Academy, front page" className="flex min-h-11 items-center"><Logo /></Link>
        <nav aria-label="Main" className="hidden gap-7 font-medium md:flex">
          <Link href="/courses" className="flex min-h-11 items-center hover:text-blue">Courses</Link>
          <Link href="/check" className="flex min-h-11 items-center hover:text-blue">Career Check</Link>
        </nav>
        {ACCOUNTS && !who ? <Link href="/signin" className="ml-auto flex min-h-11 items-center px-1 font-semibold hover:text-blue">Sign in</Link> : <span className="ml-auto" />}
        <Link href={ready && learner.checked ? "/home" : "/check"} className="flex min-h-11 items-center rounded-[10px] border-2 border-ink px-4 font-semibold hover:bg-soft">{ready && learner.checked ? "My lessons" : "Start"}</Link>
      </div>
    </header>
  );
}

export const Loading = () => <div role="status" className="wrap py-16 text-body">Opening your work…</div>;
