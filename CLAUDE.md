# Community App (TechBeach × DBJ): build brief

Read this file at the start of every session. Details live in `docs/` and `content/`.

## What we're building

A mobile-first web app that gets Jamaican micro and small businesses **loan-ready**: they walk into a lender with a complete file, not just a list of programmes.

**Why (the research, Dec 2026):** finance finders already exist in Jamaica (MIIC's MSME Resources Search Tool, DBJ's finance directory), so another one adds little. DBJ's managing director has said the real problem is that unsuccessful applicants don't give lenders enough financial information, send documents piecemeal, and often don't know DBJ offers collateral support. DBJ's Voucher for Technical Assistance, which used to prepare businesses for loan applications, was frozen in 2022. Collateral, informality and missing records are the walls. This app fills that gap. Sources in `docs/research.md`.

A business owner leaves with:

1. **My loan-ready file:** a checklist of what lenders ask for, what they have, and what's missing, with each item marked **Documented** (they have proof) or **Self-reported** (they say so, no proof yet).
2. **My options:** honest routes, not just loans: get formal first, a grant, microfinance, or a DBJ-funded loan, plus collateral help (DBJ's Credit Enhancement Fund, and things they own that could count as collateral).
3. **My lender summary:** a one-page summary to hand to any DBJ partner lender: what they need, what's attached, what's still coming. Plus lenders by parish.
4. **An AI helper:** turns photos of receipts and sales notebooks, and their typed or spoken answers (via the phone keyboard's microphone), into a simple sales and expense record and a one-page "plan for the money", and explains things in plain language, using only the app's checked content.

It started at the Claude Community workshop at TechBeach (Dec 2026) and is shared openly with the host, the Development Bank of Jamaica (DBJ).

Two audiences, helped at the same time:

- **Business owners** (main user): on their phones, often first-time borrowers, many informal. Plain language, no jargon, nothing to install.
- **DBJ and partner lenders:** better-prepared applicants, and **grouped, anonymous** results on where businesses get stuck (by parish, sector and missing item) to aim public education and support. Never an individual's answers.

## Who you're working with

Ryan is the product owner and is learning to build. He isn't a professional developer.

- Explain what you're doing and why in plain language before big steps, and summarize what changed after.
- Work in small steps. After each one, show Ryan how to see it working (in the preview or on his phone), then commit to Git with a clear message.
- Use Plan mode for anything that touches several files or the database. Get Ryan's OK on the plan first.
- Ask before anything that costs money, creates accounts, changes Vercel or Supabase settings, or deletes data.
- Never put secrets (API keys, database passwords) in code, commits, logs or chat. They go in `.env.local` (never committed) and in Vercel's environment variables.
- When something fails, say what happened in one or two sentences and what you'll try next.
- Give click-by-click steps for GitHub, Supabase and Vercel: which button, and what success looks like.
- Ryan pushes to GitHub himself (GitHub Desktop). Commit, then ask him to push.
- Run `npm test`, `npm run lint` and `npm run build` before every commit once those exist.

## This repo is public

The repository lives in the **Claude-Caribbean-Tech-Beach-DBJ-Project** organization and is public (MIT License), so DBJ and the community can read and reuse it.

- Never copy code, wording, data or keys from other projects (including Problem Solver's Blueprint). Write everything fresh here. Don't add PSB features or concepts (canvases, named AI characters, client reports, proposals, demos) even if asked casually; check with Ryan first, since anything here can be reused by anyone under the MIT License.
- No real applicant data in the repo, ever. Use made-up sample businesses for demos and tests, clearly marked SAMPLE.
- Keys only in `.env.local` and Vercel. `.env.example` lists names with no values.

## Rules of the product (non-negotiable)

1. **Not an official DBJ service unless DBJ says so.** Every page says it's a community project built at TechBeach. Don't use DBJ's logo or imply endorsement until DBJ approves it in writing. Wording in `content/site.yaml`.
2. **Facts come from content, with a source.** Every programme, lender, amount, rate and requirement lives in `content/` with a source link and a "last checked" date. The app never invents a programme, number or lender. If something isn't in content, it says "we don't have that yet" and points to DBJ.
3. **Honest about proof.** An item is Documented only when they've added the proof (a photo or file). Everything else is Self-reported. The app and the AI never mark something Documented for them, and the lender summary shows which is which.
4. **Matches are a starting point, not a decision.** The app never says someone is approved, eligible for sure, or will get a loan. Lenders make the decision. Show "Possible fit" with the reasons, and what to check with the lender.
5. **The AI stays inside the content and the person's own material.** It answers from `content/`, the person's answers and the records they choose to show it. No web search in version 1. It never invents numbers: a sales record is built only from what's in their photos or words, and anything unclear is left for them to fill in. No advice to take a specific loan. Rules in `content/guide-rules.md`.
6. **Privacy (Jamaica Data Protection Act, 2020).** No sign-in needed. The loan-ready file, its photos and records **stay on the phone** in version 1 (browser storage), never on our server. A photo goes to the AI only when they tap "Read this for me", and never ID documents or TRN letters. The app never offers a photo for ID, TRN or tax letters at all. No audio is ever sent. Don't ask for name, TRN, phone, email or bank details. Grouped results come only from people who tick "Share my answers anonymously", stored without anything that identifies them; DBJ/partners see groups of 5 or more only. Details in `docs/data-and-privacy.md`.
7. **The words are content, not code.** All user-facing wording loads from `content/`. Ryan (and DBJ) edit wording there.
8. **Mobile first.** Every screen works at 390px wide on a basic Android phone on mobile data. Keep pages light.

## Tech stack (same approach as before)

- **Next.js** (App Router) with **TypeScript**, styled with **Tailwind CSS**
- **Supabase** Postgres with Row Level Security, only for anonymous shared answers and the partner view (Milestone 5). Milestones 1–4 need no database.
- **Anthropic API** (Claude) for the AI guide, called only from the server. Model from the `ANTHROPIC_MODEL` environment variable.
- **Vercel** for hosting, deploying automatically from `main`.
- Content in `content/` (YAML and Markdown), loaded on the server.

Keep dependencies few.

## Where things are

- `START-HERE.md`: Ryan's steps and first prompts
- `docs/build-plan.md`: milestones
- `docs/data-and-privacy.md`: what's stored, who sees what
- `docs/ai-guide.md`: how the AI helper works
- `docs/research.md`: why we're building this, with sources
- `content/`: all wording and facts (see `content/README.md`). Everything is **DRAFT** until checked with DBJ.

## Current milestone

**Built and live on Vercel** (https://community-app-three-lime.vercel.app): My loan-ready file (`/start`, `/file/guide`, `/file`), My money draft financials (`/file/money`, `/file/money/guide`), the lender summary (`/file/summary`, page 2 = draft financials), My options (`/options`, `/lenders`), Learn the basics (`/learn`), Local help (`/help`) and the AI coach (`/coach`, `app/api/coach/route.ts`; also "Ask the coach about this" on every step). Bottom tab bar, celebrations (`lib/celebrate.ts`) and the warm look (colours in `app/globals.css`, icons in `components/icons.tsx`).

**Next:** check all content with DBJ before real users; then the AI helper's photo reading and plan drafting, or Milestone 5 (shared anonymous insights). See `docs/build-plan.md` → Status.

- Logic lives in `lib/` (readiness, summary, recommend, coach, financials, options, lenders) and is tested in `tests/`. The file lives on the phone (`lib/storage.ts`), shared by all screens through `lib/useLoanFile.ts`.
- The coach's hard cost cap is the spend limit on the Anthropic workspace; keys only in `.env.local` and Vercel.
- Coaching is built fresh for this app (no PSB code, no named character; Ryan's decision, Dec 2).
- The local dev server reads `content/` once at start: restart the preview after editing content.

Update this section when the focus changes.
