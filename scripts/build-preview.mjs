// Builds the whole app as plain files that open anywhere: dist-preview/index.html
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
const out = "dist-preview";
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/fonts`, { recursive: true });
const empty = new URL("../preview/empty.ts", import.meta.url).pathname;
const shim = new URL("../preview/shims.tsx", import.meta.url).pathname;
await build({
  entryPoints: ["preview/main.tsx"], bundle: true, minify: true, outfile: `${out}/app.js`, jsx: "automatic", target: "es2022",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_ASSET_BASE": '"."', "process.env.NEXT_PUBLIC_SUPABASE_URL": '""', "process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": '""', "process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN": '""', "process.env.NEXT_PUBLIC_OPPORTUNITIES": '"sample"' }, tsconfig: "tsconfig.json",
  plugins: [{ name: "next-stand-ins", setup: (b) => { b.onResolve({ filter: /^next\/(link|navigation)$/ }, () => ({ path: shim })); b.onResolve({ filter: /^@supabase\// }, () => ({ path: empty })); } }],
});
execFileSync("npx", ["@tailwindcss/cli", "-i", "app/globals.css", "-o", `${out}/tw.css`, "--minify"], { stdio: "inherit" });
let css = "";
for (const w of [400, 500, 600, 700]) for (const [s, range] of [["latin", "U+0-FF,U+131,U+152-153,U+2BB-2BC,U+2C6,U+2DA,U+2DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215"], ["latin-ext", "U+100-130,U+1E80-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0"]]) {
  const f = `familjen-grotesk-${s}-${w}-normal.woff2`;
  cpSync(`node_modules/@fontsource/familjen-grotesk/files/${f}`, `${out}/fonts/${f}`);
  css += `@font-face{font-family:"Familjen Grotesk";font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2");unicode-range:${range}}`;
}
writeFileSync(`${out}/app.css`, css + readFileSync(`${out}/tw.css`, "utf8"));
rmSync(`${out}/tw.css`);
cpSync("public/photos", `${out}/photos`, { recursive: true });
cpSync("public/logo.png", `${out}/logo.png`);
writeFileSync(`${out}/index.html`, `<!DOCTYPE html>
<html lang="en-NG"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Cubbes Academy: test version</title><meta name="claude:search" content="A working test version of Cubbes Academy, a free course app for Nigerian students and recent graduates. You take a seven-question Career Check, then the Find Your Path course: five short lessons, two projects, a career card and a certificate. An Opportunities section shows sample internships, scholarships and fellowships that fit you. White pages with blue and teal, large type and photos."><style>html{color-scheme:light}</style><link rel="stylesheet" href="app.css"></head>
<body><div id="app"></div><script src="app.js"></script></body></html>`);
