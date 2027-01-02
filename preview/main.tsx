import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { InternScreen, PartScreen, type PartPath } from "@/components/lessons/parts";
import { Check, Result } from "@/components/screens/check";
import { Course, Courses } from "@/components/screens/courses";
import { Home } from "@/components/screens/home";
import { Hustle } from "@/components/screens/hustle";
import { Landing } from "@/components/screens/landing";
import { Certificate, Profile, Work } from "@/components/screens/work";
import { AboutMe, Opportunities, Opportunity, SavedOpportunities } from "@/components/screens/opportunities";
import { Review } from "@/components/screens/review";
import { Privacy } from "@/components/screens/privacy";
import { usePathname } from "./shims";

const SCREENS: Record<string, () => React.ReactNode> = { "/": Landing, "/check": Check, "/result": Result, "/home": Home, "/hustle": Hustle, "/courses": Courses, "/work": Work, "/certificate": () => <Certificate />, "/profile": Profile, "/privacy": Privacy, "/opportunities": Opportunities, "/opportunities/about": AboutMe, "/opportunities/saved": SavedOpportunities, "/team/opportunities": Review };
function App() {
  const p = usePathname();
  useEffect(() => { window.scrollTo(0, 0); }, [p]);
  if (/^\/(learn\/[1-5]|project\/[12])$/.test(p)) return <PartScreen key={p} path={p.slice(1) as PartPath} />;
  if (p.startsWith("/internship/")) return <InternScreen key={p} part={p.slice(12)} />;
  if (p.startsWith("/courses/")) return <Course slug={p.slice(9)} />;
  if (p.startsWith("/opportunities/") && !SCREENS[p]) return <Opportunity key={p} id={p.slice(15)} />;
  const S = SCREENS[p] ?? Home;
  // Only in the test version, so the trial game is easy to find.
  return <>{(p === "/" || p === "/home") && <a href="#hustle" className="flex min-h-13 items-center justify-center bg-teal px-4 py-3 text-center font-semibold underline underline-offset-4">New to try: play ₦20,000 Hustle</a>}<S key={p} /></>;
}
createRoot(document.getElementById("app")!).render(<App />);
