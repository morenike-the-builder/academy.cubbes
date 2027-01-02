import type { Mood, Who } from "@/content/hustle";

export const SKY: Record<Mood, [string, string, string]> = { // sky, building, ground
  morning: ["#CFEFFB", "#F3D9A8", "#E8C88E"], noon: ["#A9E2F7", "#F6DDAE", "#EBCB90"], evening: ["#5B6CC4", "#8D6F8F", "#6B5578"],
  dark: ["#151E33", "#222C47", "#1A2238"], sunset: ["#FFB38A", "#D98B73", "#B96F62"],
};
const LOOKS: Record<Exclude<Who, "none">, { skin: string; top: string; hair: string }> = {
  seun: { skin: "#7A4A2E", top: "#F2B632", hair: "flat" }, birthday: { skin: "#8B5636", top: "#FFFFFF", hair: "low" },
  musa: { skin: "#5E3823", top: "#3FA66B", hair: "cap" }, amaka: { skin: "#8B5636", top: "#E4577A", hair: "puff" },
};
function Person({ x, skin, top, hair, flip, seated }: { x: number; skin: string; top: string; hair: string; flip?: boolean; seated?: boolean }) {
  return (
    <g transform={`translate(${x} 92) scale(${flip ? -1 : 1} 1)`}>
      <path d={seated ? "M-30 110 C-30 62 -20 50 0 50 C20 50 30 62 30 110Z" : "M-32 170 C-32 66 -22 50 0 50 C22 50 32 66 32 170Z"} fill={top} /><rect x="-8" y="36" width="16" height="20" rx="8" fill={skin} />
      {hair === "puff" && <><circle cx="-17" cy="-5" r="14" fill="#1B1210" /><circle cx="17" cy="-5" r="14" fill="#1B1210" /></>}
      <circle cy="18" r="24" fill={skin} />
      {hair === "low" && <path d="M-24 15 A24 24 0 0 1 24 15 C14 3 -14 3 -24 15Z" fill="#1B1210" />}
      {hair === "flat" && <path d="M-24 14 V-10 Q-24 -18 -14 -18 H14 Q24 -18 24 -10 V14 C14 4 -14 4 -24 14Z" fill="#1B1210" />}
      {hair === "puff" && <path d="M-24 15 A24 24 0 0 1 24 15 C12 2 -12 2 -24 15Z" fill="#1B1210" />}
      {hair === "cap" && <path d="M-22 6 L-18 -16 Q0 -22 18 -16 L22 6 Q0 -2 -22 6Z" fill="#FFFFFF" stroke="#3FA66B" strokeWidth="3" />}
      <circle cx="-2" cy="18" r="2.6" fill="#1B1210" /><circle cx="13" cy="18" r="2.6" fill="#1B1210" /><path d="M-1 28 Q6 34 13 27" fill="none" stroke="#1B1210" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}
const Bottle = ({ x, y }: { x: number; y: number }) => <g transform={`translate(${x} ${y})`}><rect x="-3" y="-27" width="6" height="6" rx="1.5" fill="#FFFFFF" /><path d="M-3 -22 H3 V-18 Q8 -15 8 -10 V0 H-8 V-10 Q-8 -15 -3 -18Z" fill="#A3123F" /><rect x="-8" y="-9" width="16" height="5" fill="#FFD9E2" /></g>;

/** The stall. Each bottle drawn stands for five. */
export function Scene({ mood, who, bottles = 30, alone }: { mood: Mood; who: Who; bottles?: number; alone?: boolean }) {
  const [sky, wall, ground] = SKY[mood], lit = mood === "evening" || mood === "sunset", n = Math.min(14, Math.ceil(bottles / 5));
  return (
    <svg viewBox="0 0 400 260" aria-hidden className="block h-auto w-full" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="260" fill={sky} />
      {mood === "dark" ? <><circle cx="345" cy="38" r="15" fill="#E9EDF8" />{[[40, 30], [120, 18], [220, 34], [290, 16]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="1.8" fill="#E9EDF8" />)}</> : <circle cx={mood === "sunset" ? 330 : 345} cy={mood === "sunset" ? 62 : 40} r="22" fill={mood === "evening" ? "#F4E6C8" : "#FFD34D"} />}
      <path d="M0 62 H250 V210 H0Z" fill={wall} /><rect y="54" width="258" height="12" fill="#000" opacity=".14" />
      {[0, 1].flatMap((r) => [0, 1, 2, 3].map((c) => <g key={`${r}${c}`}><rect x={18 + c * 58} y={80 + r * 46} width="34" height="28" rx="2" fill={mood === "dark" ? "#10172A" : lit && (r + c) % 3 ? "#FFE28A" : "#5F8FA8"} /><path d={`M${35 + c * 58} ${80 + r * 46} v28`} stroke={wall} strokeWidth="3" /></g>))}
      <path d="M0 62 h250" stroke="#fff" strokeOpacity=".25" strokeWidth="2" /><path d="M14 150 Q70 166 126 150" stroke="#fff" strokeOpacity=".5" fill="none" strokeWidth="1.5" />
      {["#25CBD6", "#FFFFFF", "#F2B632"].map((f, i) => <rect key={f} x={34 + i * 28} y={154 + (i === 1 ? 4 : 1)} width="17" height="20" rx="2" fill={f} />)}
      <rect y="208" width="400" height="52" fill={ground} />
      {mood === "dark" && <><circle cx="222" cy="164" r="92" fill="#FFD34D" opacity=".1" /><circle cx="222" cy="164" r="56" fill="#FFD34D" opacity=".14" /></>}
      <Person seated x={118} skin="#6B3F27" top="#2463EB" hair="low" />
      {who !== "none" && !alone && <Person x={322} flip {...LOOKS[who]} />}
      <rect x="42" y="176" width="200" height="12" rx="3" fill="#FFFFFF" /><path d="M48 188 H236 V242 H48Z" fill="#25CBD6" /><path d="M48 188 H236 V198 Q224 208 212.500 198 Q200.800 208 189 198 Q177.300 208 165.500 198 Q153.800 208 142 198 Q130.300 208 118.500 198 Q106.800 208 95 198 Q83.300 208 71.500 198 Q59.800 208 48 198Z" fill="#FFFFFF" />
      <text x="142" y="230" textAnchor="middle" fontSize="21" fontWeight="700" fill="#192434" fontFamily="inherit">ZOBO</text>
      {Array.from({ length: n }, (_, i) => <Bottle key={i} x={60 + (i % 7) * 27} y={i < 7 ? 177 : 166} />).reverse()}
      {mood === "dark" && <g transform="translate(222 176)"><rect x="-7" y="-20" width="14" height="18" rx="3" fill="#FFE28A" /><rect x="-9" y="-3" width="18" height="4" rx="2" fill="#F2B632" /><path d="M-6 -20 Q0 -30 6 -20" fill="none" stroke="#F2B632" strokeWidth="2" /></g>}
    </svg>
  );
}
