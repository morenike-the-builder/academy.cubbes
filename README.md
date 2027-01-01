# Cubbes Academy

Free courses for Nigerian students and recent graduates. Next.js, TypeScript and Tailwind, installable on a phone.

## Run it

```
npm install
npm run dev        # http://localhost:3000
```

Node 20.9 or later. There are no keys or environment variables to set.

| Command | What it does |
|---|---|
| `npm test` | Checks the course content and the feedback rules |
| `npm run build && npm run test:e2e` | Takes the whole course in all three departments, on phone and computer sizes, with accessibility and offline checks. Run `npx playwright install chromium` once first |
| `npm run preview:build` | Builds the app as plain files in `dist-preview`, for sharing a test version |

## Where things are

- `content/` holds every word of the course. `tracks.ts` has one entry per department.
- `components/lessons/` holds the five lessons and two projects. `frame.tsx` is the shared lesson layout.
- `components/screens/` holds the other pages.
- `lib/store.ts` saves the learner's work. `lib/feedback.ts` checks it.
- `public/sw.js` makes lessons work without data. Change `CACHE` when you change that file.

**To add a department:** add an entry to `TRACKS` in `content/tracks.ts`, its id to `TrackId` in `content/types.ts`, and 12 tasks for each of its careers to `CAREER_TASKS`. `npm test` tells you what is missing.

## What isn't built yet

- **Accounts.** Work is saved in the browser on one device. To move it to a server, replace the reading and saving in `lib/store.ts`.
- **Cubbes AI.** Feedback follows written rules. It finds what is missing, but it can't judge quality. To connect Cubbes AI, call it from a server route and keep `lib/feedback.ts` as the fallback when there is no data.
- **Certificates that employers can check.** These need accounts.
- **Counting votes** for the next courses.
- **Get and Keep Your First Client, Get Your First Internship and Say It Clearly.** Their pages say "Opening soon".

## Before launch

- People who work in each job must check the tasks and answers. They were written with AI.
- Replace the photos in `public/photos` with the full-size originals from Pexels.
