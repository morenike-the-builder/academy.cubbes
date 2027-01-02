"use client";
import Link from "next/link";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";

export const asset = (path: string) => (process.env.NEXT_PUBLIC_ASSET_BASE ?? "") + path;
/** The one-page test version can't share, download or install, so it hides those buttons. */
export const IS_PREVIEW = process.env.NEXT_PUBLIC_ASSET_BASE === ".";
export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

const ICONS = {
  home: "M4 10l8-6 8 6v10h-5v-6H9v6H4z", courses: "M4 5h16v11H4zM8 20h8M12 16v4", work: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  me: "M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 20c1-4 4-6 8-6s7 2 8 6", check: "M5 12l5 5 9-10", right: "M9 5l7 7-7 7", left: "M15 5l-7 7 7 7",
  close: "M6 6l12 12M18 6L6 18", share: "M12 15V4M8 8l4-4 4 4M5 13v7h14v-7", lock: "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3", plus: "M12 5v14M5 12h14",
  opp: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M15.5 8.5l-2 5-5 2 2-5z", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0", bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4", out: "M9 5H5v14h14v-4M13 5h6v6M19 5l-9 9",
};
export type IconName = keyof typeof ICONS;
export function Icon({ name, size = 22, weight = 2 }: { name: IconName; size?: number; weight?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={ICONS[name]} />
    </svg>
  );
}

const CUBE = {
  blue: ["#6E97F2", "#2463EB", "#1B49B8"], teal: ["#8FE7EC", "#25CBD6", "#149AA3"], ink: ["#5B6A82", "#36455C", "#192434"],
  pale: ["#EDF2FE", "#DAE4FC", "#C2D2F8"], paleteal: ["#DCF7F9", "#B4ECF0", "#93DDE3"], white: ["#FFFFFF", "#DAE4FC", "#B9CDF9"],
};
export type CubeColor = keyof typeof CUBE;
export const BOX_CUBE = { ai: "blue", both: "teal", person: "ink" } as const;
export function Cube({ color = "blue", size = 30 }: { color?: CubeColor; size?: number }) {
  const [t, l, r] = CUBE[color];
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" className="shrink-0">
      <path d="M12 0l12 6-12 6L0 6z" fill={t} /><path d="M0 6l12 6v12L0 18z" fill={l} /><path d="M24 6l-12 6v12l12-6z" fill={r} />
    </svg>
  );
}

export function Logo({ white = false, h = 26 }: { white?: boolean; h?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/logo.png")} alt="Cubbes" height={h} style={{ height: h, width: "auto", filter: white ? "brightness(0) invert(1)" : undefined }} />
      <span className={cx("rounded-md px-2 text-[13px] font-bold leading-[26px] tracking-[0.06em]", white ? "bg-white text-blue" : "bg-blue text-white")}>ACADEMY</span>
    </span>
  );
}

const LOOK = {
  main: "bg-blue text-white hover:bg-ink disabled:bg-mist disabled:text-body",
  line: "border-[1.5px] border-blue bg-white text-blue hover:bg-soft",
  white: "bg-white text-blue hover:bg-soft",
  text: "text-blue underline-offset-4 hover:underline !px-0",
};
type Look = keyof typeof LOOK;
const btn = (look: Look, full?: boolean) => cx("inline-flex min-h-13 items-center justify-center gap-2.5 rounded-[10px] px-6 text-center font-semibold transition-colors", LOOK[look], full && "w-full");
export const Button = ({ look = "main", full, className, ...p }: ComponentProps<"button"> & { look?: Look; full?: boolean }) => <button type="button" {...p} className={cx(btn(look, full), className)} />;
export const LinkButton = ({ look = "main", full, className, ...p }: ComponentProps<typeof Link> & { look?: Look; full?: boolean }) => <Link {...p} className={cx(btn(look, full), className)} />;

export const Panel = ({ children, className }: { children: ReactNode; className?: string }) => <section className={cx("rounded-xl bg-soft p-5 md:p-6", className)}>{children}</section>;

export function Chip({ on, children, ...p }: ComponentProps<"button"> & { on: boolean }) {
  return (
    <button type="button" aria-pressed={on} {...p} className={cx("min-h-12 rounded-[10px] border-[1.5px] px-4 py-2 text-left font-semibold leading-snug transition-colors", on ? "border-blue bg-blue text-white" : "border-body bg-white hover:bg-tint", p.className)}>
      {children}
    </button>
  );
}
export function Choice({ on, children, ...p }: ComponentProps<"button"> & { on: boolean }) {
  return (
    <button type="button" aria-pressed={on} {...p} className={cx("flex min-h-16 w-full items-center rounded-[10px] border-2 px-5 py-3.5 text-left font-semibold leading-snug transition-colors", on ? "border-blue bg-tint" : "border-line bg-white hover:border-blue")}>
      {children}
    </button>
  );
}

const FIELD = "w-full rounded-[10px] border-[1.5px] border-body bg-white px-3.5 py-3 font-normal leading-normal text-ink";
export function Field({ label, hint, className, ...p }: ComponentProps<"input"> & { label: string; hint?: string }) {
  const id = useId();
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="font-semibold">{label}</label>
      {hint && <span id={`${id}h`} className="text-base text-body">{hint}</span>}
      <input id={id} aria-describedby={hint ? `${id}h` : undefined} {...p} className={cx(FIELD, "min-h-13")} />
    </div>
  );
}
export function Area({ label, hint, className, rows = 4, ...p }: ComponentProps<"textarea"> & { label: string; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="font-semibold">{label}</label>
      {hint && <span id={`${id}h`} className="text-base text-body">{hint}</span>}
      <textarea id={id} rows={rows} aria-describedby={hint ? `${id}h` : undefined} {...p} className={cx(FIELD, "resize-y")} />
    </div>
  );
}

/** Spoken by screen readers when it changes. */
export const Note = ({ tone = "tint", children }: { tone?: "tint" | "aqua"; children: ReactNode }) => (
  <div aria-live="polite" className={cx("rounded-xl px-5 py-4", tone === "aqua" ? "bg-aqua" : "bg-tint")}>{children}</div>
);

export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} className="m-auto mb-0 w-full max-w-xl rounded-t-2xl bg-white p-0 text-ink backdrop:bg-ink/50 md:mb-auto md:rounded-2xl">
      <div className="safe-b flex flex-col gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-m-2.5 flex size-11 items-center justify-center"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export const HelpList = ({ help }: { help: { hint: string; mistake: string; check: string } }) => (
  <dl className="flex flex-col gap-3">
    {([["Hint", help.hint], ["Common mistake", help.mistake], ["Check your work", help.check]] as const).map(([a, b]) => (
      <div key={a}><dt className="font-semibold text-blue">{a}</dt><dd>{b}</dd></div>
    ))}
  </dl>
);

export function Photo({ name, alt, className, eager }: { name: string; alt: string; className?: string; eager?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={asset(`/photos/${name}`)} alt={alt} loading={eager ? "eager" : "lazy"} className={cx("block w-full rounded-[14px] object-cover", className)} />;
}
