import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { PartScreen, type PartPath } from "@/components/lessons/parts";
import { Check, Result } from "@/components/screens/check";
import { Course, Courses } from "@/components/screens/courses";
import { Home } from "@/components/screens/home";
import { Landing } from "@/components/screens/landing";
import { Certificate, Profile, Work } from "@/components/screens/work";
import { Privacy } from "@/components/screens/privacy";
import { usePathname } from "./shims";

const SCREENS: Record<string, () => React.ReactNode> = { "/": Landing, "/check": Check, "/result": Result, "/home": Home, "/courses": Courses, "/work": Work, "/certificate": Certificate, "/profile": Profile, "/privacy": Privacy };
function App() {
  const p = usePathname();
  useEffect(() => { window.scrollTo(0, 0); }, [p]);
  if (/^\/(learn\/[1-5]|project\/[12])$/.test(p)) return <PartScreen key={p} path={p.slice(1) as PartPath} />;
  if (p.startsWith("/courses/")) return <Course slug={p.slice(9)} />;
  const S = SCREENS[p] ?? Home;
  return <S key={p} />;
}
createRoot(document.getElementById("app")!).render(<App />);
