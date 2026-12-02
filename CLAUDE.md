# Community App (TechBeach × DBJ): build brief

Read this file at the start of every session. Details live in `docs/` and `content/`.

## What we're building

A mobile-first web app that helps Jamaican micro, small and medium businesses (MSMEs) find financing they can actually get. A business owner answers a few plain questions and leaves with:

1. **Loan matches:** DBJ-backed programmes and the kinds of lenders that offer them, with why each fits and a link to the source.
2. **A readiness check:** what documents and habits a lender will look for, what they already have, and what to do next.
3. **Lenders near me:** DBJ partner lenders (Approved Financial Institutions and Microfinance Institutions) by parish.
4. **An AI guide:** a Claude-powered helper that explains loans, terms and next steps in plain language, using only the app's checked content.

It started at the Claude Community workshop at TechBeach (Dec 2026) and is shared openly with the host, the Development Bank of Jamaica (DBJ).

Two audiences:

- **Business owners** (main user): on their phones, often first-time borrowers. Plain language, no jargon, nothing to install.
- **DBJ and partners:** see **grouped, anonymous** results (what businesses ask for, which parishes, what's missing on readiness) to spot gaps. Never an individual's answers.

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

- Never copy code, wording, data or keys from other projects (including Problem Solver's Blueprint). Write everything fresh here.
- No real applicant data in the repo, ever. Use made-up sample businesses for demos and tests, clearly marked SAMPLE.
- Keys only in `.env.local` and Vercel. `.env.example` lists names with no values.

## Rules of the product (non-negotiable)

1. **Not an official DBJ service unless DBJ says so.** Every page says it's a community project built at TechBeach. Don't use DBJ's logo or imply endorsement until DBJ approves it in writing. Wording in `content/site.yaml`.
2. **Facts come from content, with a source.** Every programme, lender, amount, rate and requirement lives in `content/` with a source link and a "last checked" date. The app never invents a programme, number or lender. If something isn't in content, it says "we don't have that yet" and points to DBJ.
3. **Matches are a starting point, not a decision.** The app never says someone is approved, eligible for sure, or will get a loan. Lenders make the decision. Show "Possible fit" with the reasons, and what to check with the lender.
4. **The AI guide stays inside the content.** It answers from `content/` and the user's own answers only. No web search in version 1. No financial advice to take a specific loan; it explains options and questions to ask. Rules in `content/guide-rules.md`.
5. **Privacy (Jamaica Data Protection Act, 2020).** No sign-in needed to use the matcher, readiness check or lender finder. Don't ask for name, TRN, phone, email or bank details. Answers stay on the phone unless the person ticks "Share my answers anonymously to help improve support for businesses". Shared answers are stored without anything that identifies the person, and DBJ/partners see only groups of 5 or more. Never send personal details to the AI.
6. **The words are content, not code.** All user-facing wording loads from `content/`. Ryan (and DBJ) edit wording there.
7. **Mobile first.** Every screen works at 390px wide on a basic Android phone on mobile data. Keep pages light.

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
- `docs/ai-guide.md`: how the AI guide works
- `content/`: all wording and facts (see `content/README.md`). Everything is **DRAFT** until checked with DBJ.

## Current milestone

**Milestone 0: Setup.** Nothing is built yet. This folder holds the plan and draft content.

Update this section when the focus changes.
