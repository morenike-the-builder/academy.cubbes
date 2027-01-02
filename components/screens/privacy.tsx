"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { PublicHeader } from "../shell";

const S = ({ t, children }: { t: string; children: ReactNode }) => <section className="border-t border-line pt-5"><h2 className="mb-2 text-2xl">{t}</h2>{children}</section>;
export function Privacy() {
  return (
    <><PublicHeader /><main className="mx-auto flex max-w-3xl flex-col gap-7 px-5 py-12"><h1 className="display">What we keep about you</h1>
      <S t="If you don’t have an account"><p>Your answers stay in your browser, on your device. We can’t see them.</p></S>
      <S t="If you have an account"><p>We keep your name, your email, your course and level, and everything you write in lessons, projects and Opportunities, including your CV details such as your phone number. We use this to save your progress, open your work on any device, make your certificate, and see which lessons need fixing.</p></S>
      <S t="Opportunities"><p>We use your course, level, skills and goals to choose what to show you. We don’t send them to the organisations. When you open an official page or apply, you’re on their website, and their rules apply.</p></S>
      <S t="Notes about other people"><p>In lesson 4 you write down what someone told you about their job. Don’t write their phone number, their salary or anything they told you in confidence.</p></S>
      <S t="Who can see it"><p>Other learners can’t see your work. The Cubbes team can, when they need it to fix a problem or improve a course. Your data is stored by Supabase, the company that runs our database. If you use Google to sign in, Google knows that you signed in here.</p></S>
      <S t="How to delete it"><p>Open <Link href="/profile" className="font-semibold text-blue underline underline-offset-4">your profile</Link>. You can download your work, delete your work, or delete your whole account. When you delete your account, we remove it and everything in it.</p></S>
    </main></>
  );
}
