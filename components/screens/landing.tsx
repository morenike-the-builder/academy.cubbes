"use client";
import Link from "next/link";
import { useState } from "react";
import { CAREERS } from "@/content/careers";
import { COURSES } from "@/content/course";
import { useLearner } from "@/lib/store";
import { PublicHeader } from "../shell";
import { LinkButton, Logo, Photo } from "../ui";
import { OpenNow } from "./opportunities";

export function CourseRows() {
  return (
    <ul className="border-b-2 border-ink">
      {COURSES.map((c) => (
        <li key={c.id} className="border-t-2 border-ink">
          <Link href={`/courses/${c.slug}`} className="grid items-center gap-x-10 gap-y-4 py-8 hover:text-blue md:grid-cols-[1.15fr_1fr_11rem]">
            <h3 className="text-[2rem] leading-[1.05] md:text-[2.6rem]">{c.name}</h3>
            <span className="flex flex-col gap-2 text-ink">
              <span>{c.text}</span>
              <span className="text-body">You’ll make: {c.make[0].toLowerCase() + c.make.slice(1)}.</span>
              <span className="font-semibold text-blue">{c.open ? "Free. Open now." : "Free. Opening soon."}</span>
            </span>
            <Photo name={c.photo} alt="" className="hidden h-36 md:block" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const WEEK = [["Tuesday", "Lesson", "15 min"], ["Thursday", "Lesson", "15 min"], ["Friday", "Lesson", "15 min"], ["Saturday", "Project", "1 hr 15 min"]];

export function Landing() {
  const { learner, ready } = useLearner();
  const [dep, setDep] = useState("Accounting");
  const back = ready && learner.checked;
  return (
    <>
      <PublicHeader />
      <main>
        <section className="wrap pb-16 pt-12 md:pb-24 md:pt-[4.5rem]">
          <h1 className="hero">Pick a skill.<br className="md:hidden" /> <span className="my-[0.45em] inline-block -rotate-4 rounded-lg bg-teal px-[0.5em] pb-[0.42em] pt-[0.36em] align-[0.42em] text-[0.36em] leading-none tracking-[-0.02em] md:my-0">Every course is free</span><br /> Make something real.</h1>
          <div className="mt-10 grid grid-cols-[1.9fr_1fr] items-start gap-5 md:mt-14 md:grid-cols-[4fr_5.4fr_2.6fr]">
            <div className="col-span-2 flex flex-col items-start gap-6 md:col-span-1 md:pr-5">
              <p className="text-2xl leading-snug">For Nigerian students and recent graduates who want to find direction, earn, or get work.</p>
              <LinkButton href={back ? "/home" : "/check"} className="w-full md:w-auto">{back ? "Continue your course" : "Take the Career Check"}</LinkButton>
              <Link href="/courses" className="flex min-h-12 items-center font-semibold underline decoration-2 underline-offset-[5px]">See the courses</Link>
              <Link href="/opportunities" className="-mt-4 flex min-h-12 items-center font-semibold underline decoration-2 underline-offset-[5px]">See internships and scholarships</Link>
            </div>
            <Photo eager name="study.jpg" alt="Two students working together on a laptop" className="h-72 object-[75%_center] md:h-[27rem]" />
            <Photo eager name="friends.jpg" alt="Two young men in traditional caps looking at a phone" className="h-52 object-[50%_30%] md:h-80" />
          </div>
        </section>

        <section className="bg-blue py-16 text-white md:py-28">
          <div className="wrap">
            <h2 className="text-[2.9rem] leading-none md:text-[4.75rem]">
              <label htmlFor="dep">What could you do with</label><br />
              <select id="dep" value={dep} onChange={(e) => setDep(e.target.value)} className="mt-3 max-w-full border-b-4 border-teal bg-blue pb-1 font-semibold [font-size:inherit] [letter-spacing:inherit]">
                {Object.keys(CAREERS).slice(0, 7).map((d) => <option key={d} className="text-lg">{d}</option>)}
              </select>
            </h2>
            <ul aria-live="polite" className="mt-12">
              {CAREERS[dep].slice(0, 3).map((c) => (
                <li key={c.name} className="grid gap-x-10 gap-y-1 border-t border-tint py-6 md:grid-cols-2 md:items-baseline">
                  <span className="text-[2.1rem] font-semibold leading-tight tracking-[-0.03em] md:text-[2.75rem]">{c.name}</span><span className="text-xl">{c.does}</span>
                </li>
              ))}
            </ul>
            <LinkButton look="white" href="/check" className="mt-6 w-full md:w-auto">Find which ones fit me</LinkButton>
          </div>
        </section>

        <section className="wrap py-16 md:py-28">
          <h2 className="mb-12 max-w-4xl text-[2.9rem] leading-none md:text-[4.75rem]">You finish each course with something to show.</h2>
          <CourseRows />
        </section>

        <OpenNow />

        <section className="wrap grid items-center gap-10 pb-20 md:grid-cols-[5fr_7fr] md:gap-16 md:pb-28">
          <Photo name="phone.jpg" alt="A young woman in NYSC uniform using her phone" className="h-96 md:h-[34rem]" />
          <div>
            <h2 className="mb-8 text-[2.9rem] leading-none md:text-[4.75rem]">Two hours a week is enough.</h2>
            <ul>{WEEK.map(([d, k, t]) => <li key={d} className="flex items-baseline gap-4 border-t border-line py-4"><span className="w-28 text-body">{d}</span><span className="flex-1 text-2xl font-semibold">{k}</span><span>{t}</span></li>)}</ul>
          </div>
        </section>
      </main>
      <footer className="bg-ink py-14 text-white">
        <div className="wrap flex flex-col gap-6"><Logo white /><p className="max-w-xl text-line">Free courses for university students and recent graduates. Certificates are professional skills certificates, not academic degrees.</p><Link href="/privacy" className="flex min-h-11 items-center self-start underline underline-offset-4">What we keep about you</Link></div>
      </footer>
    </>
  );
}
