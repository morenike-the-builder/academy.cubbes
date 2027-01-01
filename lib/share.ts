"use client";

/** Draws a shareable picture on the device. Nothing is uploaded. */
export async function shareCard(opts: { title: string; lines?: string[]; cubes?: { ai: number; rest: number }; foot: string; file: string }) {
  await document.fonts.ready;
  const W = 1080, H = 1350, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  const font = (px: number, w = 600) => (x.font = `${w} ${px}px "Familjen Grotesk", Arial, sans-serif`);
  const wrap = (text: string, top: number, px: number, lh: number, w = 600) => {
    font(px, w);
    let line = "", y = top;
    for (const word of text.split(" ")) {
      if (x.measureText(line + word).width > W - 176 && line) { x.fillText(line.trim(), 88, y); line = ""; y += px * lh; }
      line += word + " ";
    }
    x.fillText(line.trim(), 88, y);
    return y + px * lh;
  };
  const cube = (cx: number, cy: number, s: number, [t, l, r]: string[]) => {
    const face = (fill: string, pts: number[][]) => { x.fillStyle = fill; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(cx + a * s, cy + b * s) : x.moveTo(cx + a * s, cy + b * s))); x.fill(); };
    face(t, [[0, 0], [12, 6], [0, 12], [-12, 6]]); face(l, [[-12, 6], [0, 12], [0, 24], [-12, 18]]); face(r, [[12, 6], [0, 12], [0, 24], [12, 18]]);
  };
  x.fillStyle = "#2463EB"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#FFFFFF"; x.textBaseline = "top"; font(44, 700); x.fillText("Cubbes Academy", 88, 92);
  let y = wrap(opts.title, 230, 86, 1.08) + 48;
  for (const line of opts.lines ?? []) { cube(112, y + 4, 2, ["#8FE7EC", "#25CBD6", "#149AA3"]); x.fillStyle = "#FFFFFF"; font(52); x.fillText(line, 168, y); y += 86; }
  if (opts.cubes) {
    const all = opts.cubes.ai + opts.cubes.rest;
    for (let i = 0; i < all; i++) cube(128 + (i % 8) * 112, y + Math.floor(i / 8) * 116, 3.6, i < opts.cubes.ai ? ["#FFFFFF", "#DAE4FC", "#B9CDF9"] : ["#8FE7EC", "#25CBD6", "#149AA3"]);
  }
  x.fillStyle = "#FFFFFF"; x.fillRect(88, H - 250, W - 176, 2);
  wrap(opts.foot, H - 210, 44, 1.25, 500);

  const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no image"))), "image/png"));
  const file = new File([blob], opts.file, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return "shared" as const; }
    catch (e) { if ((e as Error).name === "AbortError") return "cancelled" as const; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = opts.file; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return "saved" as const;
}

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
