# Build plan

Version 1 is for the TechBeach demo with DBJ, then a small test with 5–10 real business owners. Each milestone ends with something Ryan can open on his phone. Commit and deploy at the end of every milestone.

Milestones 1–4 need **no sign-in and no database**, so the demo can be ready fast.

## Milestone 0: Setup

- Check the Mac has Git and Node.js (LTS). Guide Ryan through installing anything missing.
- Create the Next.js app with TypeScript and Tailwind **in this folder**. Keep `CLAUDE.md`, `START-HERE.md`, `docs/`, `content/`, `LICENSE` and `README.md` (rewrite the README's top in plain words; keep the MIT license).
- Add `.env.example` (names only).
- Connect Vercel to the GitHub repo (Ryan does this on vercel.com; walk him through it).
- A home page with the line from `content/site.yaml` → `home.headline` and the community-project note from `site.yaml` → `disclaimer`.

**Done when:** the home page is live on a Vercel address and opens on Ryan's phone.

## Milestone 1: Loan matcher

- The questions in `content/questions.yaml`, one per screen, with big tap targets and Back.
- Matching rules in code (`lib/match.ts`), driven by each programme's `fits` in `content/programmes.yaml`: sector, size (revenue), stage, purpose, parish, hurricane impact.
- Results: up to 3 **Possible fits**, each with why it fits (from their answers), key terms as written in content, the source link and "last checked" date, and "What to ask the lender". If nothing fits: the general DBJ route and the readiness check.
- Answers stay in the browser only (no saving yet).
- Tests for the matching rules (Vitest), with SAMPLE businesses in `tests/`.

**Done when:** Ryan answers as a sample farmer, a sample hair salon and a sample manufacturer, and gets sensible, sourced matches on his phone.

## Milestone 2: Readiness check

- The checklist in `content/readiness.yaml`: tap Have it / Working on it / Not yet.
- Shows a simple readiness picture ("6 of 10 ready") and the next 3 steps with where to get help.
- Printable / shareable as a page they can screenshot or save as PDF. Nothing is stored.

**Done when:** a sample owner can see exactly what to gather before visiting a lender.

## Milestone 3: Lenders near me

- Pick a parish (the 14 in `content/lenders.yaml` → `parishes`).
- List partner lenders from `content/lenders.yaml` that serve that parish, with type (bank, credit union, microfinance), which programmes they offer (if known), phone and website.
- From a loan match, "Find a lender for this" opens the list filtered to that programme.

**Done when:** picking a parish shows the right lenders, each with a working link.

## Milestone 4: AI guide

- "Ask the guide" on results and on its own page. See `docs/ai-guide.md` and `content/guide-rules.md`.
- Server-only call to Claude. Sends the checked content and the person's answers (never personal details). Replies stream.
- Limits: 20 messages a session, a daily cap for the whole app, and a friendly message when reached.
- Clear label: "AI guide. It can make mistakes; check with the lender."

**Done when:** the guide explains a match and the readiness steps in plain words, and says "I don't know, ask DBJ or the lender" for anything not in content.

## Milestone 5: Shared insights for DBJ and partners

- Supabase project (Ryan creates it; walk him through it).
- Opt-in "Share my answers anonymously" at the end of the matcher. Saved without name, contact or IP, only: parish, sector, size band, purpose, which programmes matched, readiness gaps, date.
- A private **Insights** page for DBJ/partner accounts (Supabase email sign-in, invite only): counts by parish, sector, purpose and readiness gap. Groups under 5 hidden. CSV download of the grouped table only.

**Done when:** a DBJ test account sees grouped numbers and can't see any single answer.

## Later (not in version 1)

- Patois-friendly wording and voice input
- WhatsApp sharing of results
- Lender referral or appointment booking (needs DBJ and lender agreement)
- A content editor so DBJ can update programmes without GitHub
