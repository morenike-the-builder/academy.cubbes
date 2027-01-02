# Cubbes Academy

Free courses for Nigerian students and recent graduates. Next.js, TypeScript and Tailwind, installable on a phone.

## Run it

```
npm install
npm run dev        # http://localhost:3000
```

Node 20.9 or later. The app runs without any keys, but accounts stay hidden until you add them (see below).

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

## Turn on accounts

Students can learn without an account. With one, their work opens on any device. Accounts use [Supabase](https://supabase.com).

1. **Create a project** in Supabase.
2. **Set up the database.** Open the SQL editor, paste `supabase/migrations/20270101000000_learners.sql` and run it once.
3. **Connect an email service** under Authentication, SMTP settings. Supabase's own email only reaches your team, so students won't get their codes without this step.
4. **Change two email templates** under Authentication. Paste `supabase/email/confirm-signup.html` into Confirm signup and `supabase/email/reset-password.html` into Reset password. The app asks for a code, and the standard templates send a link.
5. **Set the minimum password length to 8**, and keep "Confirm email" on.
6. **Set the site address** under Authentication, URL configuration: your live address, and `https://YOUR-ADDRESS/home` as a redirect address.
7. **Add the keys in Vercel** under Settings, Environment Variables: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Then deploy again. Use the publishable key, never a secret one.

**Continue with Google (optional):** turn on Google in Supabase, then set `NEXT_PUBLIC_GOOGLE_SIGN_IN` to `on` in Vercel and deploy again.

How it works: the browser talks to Supabase directly, and the rules in the migration let each person reach only their own row. `lib/account.ts` handles signing in and saving, and `lib/merge.ts` joins work from two devices. `supabase/reports.sql` has ready-made questions, such as how many people finish each part.

The tests run our real migration in a local Postgres. Sign-in is a simplified stand-in (`tests/mock`), so try it once against a real project before launch. For `npm run test:e2e`, build with `NEXT_PUBLIC_SUPABASE_URL=http://localhost:3199` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=test`.

## Opportunities

Students see real internships, scholarships, fellowships and first jobs, and the ones that fit their course and level. The listings are in `content/listings.ts`.

**To add or check one:** open the organisation's own page, then edit that file. A new listing starts as "Found by AI". When a person has confirmed the page, set `status: "checked"` and `checkedAt` to that day. Listings disappear after they close, so add new ones every week or two.

Tests use made-up listings (`NEXT_PUBLIC_OPPORTUNITIES=sample`). Never set that on the live site.

- `lib/opportunities.ts` decides who can apply, puts matches in order, and hides unsafe listings: no official page, a website off our trusted list, or a page that asks for money, a BVN or a NIN. It doesn't use age, religion or state of origin.
- "Checked by Cubbes" means a person opened the official page and confirmed it. "Found by AI" means nobody has. The approval page at `/team/opportunities` works with sample listings only.
- A report hides a listing on that student's device. The team can't see reports yet.
- Saved deadlines show on Home from two weeks before, and students can add them to their calendar.

Still to do: a database for listings, a team sign-in for the approval page, AI that finds listings and reads CVs, the daily check, and email reminders.

## What isn't built yet

- **Cubbes AI.** Feedback follows written rules. It finds what is missing, but it can't judge quality. To connect Cubbes AI, call it from a server route and keep `lib/feedback.ts` as the fallback when there is no data.
- **Certificates that employers can check.** The certificate shows what the learner's own browser saved, so a checkable link needs a check on the server first.
- **Get and Keep Your First Client, Get Your First Internship and Say It Clearly.** Their pages say "Opening soon".

## Before launch

- Cubbes must review `/privacy`. It was written with AI and hasn't been checked by a lawyer. It also needs a contact address.
- People who work in each job must check the tasks and answers. They were written with AI.
- Replace the photos in `public/photos` with the full-size originals from Pexels.
