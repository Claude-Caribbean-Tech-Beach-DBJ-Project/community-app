# Build plan

Goal: a business owner walks into a lender **loan-ready**, and DBJ sees where businesses get stuck. Version 1 is for the TechBeach demo with DBJ, then a small test with 5–10 real business owners.

Each milestone ends with something Ryan can open on his phone. Commit and deploy at the end of every milestone. **Milestones 1–3 need no sign-in, no database and no AI**, so the demo can be ready fast. The demo story: a SAMPLE owner checks what she has, sees her honest options, and gets a one-page summary for the lender.

## Milestone 0: Setup

- Check the Mac has Git and Node.js (LTS). Guide Ryan through installing anything missing.
- Create the Next.js app with TypeScript and Tailwind **in this folder**. Keep `CLAUDE.md`, `START-HERE.md`, `docs/`, `content/`, `LICENSE` and `README.md` (rewrite the README's top in plain words; keep the MIT license).
- Add `.env.example` (names only).
- Connect Vercel to the GitHub repo (Ryan does this on vercel.com; walk him through it).
- A home page with `content/site.yaml` → `home` and the community-project note from `site.yaml` → `disclaimer`.

**Done when:** the home page is live on a Vercel address and opens on Ryan's phone.

## Status (Dec 2, 2026)

Built and live: Milestone 0, Milestone 1 (My loan-ready file), the **lender summary** (Milestone 3's one-page PDF), **Learn the basics + Local help** (new), and the **AI coach** (part of Milestone 4), and **My money** (guided draft financials: monthly in & out, 12-month cash flow, owns & owes, payment check; page 2 of the lender summary). Also built: **Milestone 2, My options** (`/options`: get formal first, up to 3 possible fits with reasons from the owner's answers, collateral help, grants; lenders by parish; "the option I'm asking about" on the summary; `/lenders`). Still to do: the AI helper's photo reading and plan drafting, and Milestone 5.

## Milestone 1: My loan-ready file

- A few questions first (`content/questions.yaml`: parish, kind of business, how long trading, rough sales, what the money is for, hurricane impact, amount, collateral), one per screen, big tap targets, Back.
- Then the checklist from `content/readiness.yaml`, grouped (the business, money records, the plan, you). For each item: **Have proof** (add a photo or file), **Have it, no proof yet**, or **Not yet**. ID, TRN and tax letters offer no photo at all (`photo_proof: false`): just **Have it** or **Not yet**, with a note to bring the original to the lender.
  - Have proof → **Documented**. Anything else they have → **Self-reported**. Only they can add proof (rule 3 in CLAUDE.md).
- A simple progress picture ("7 of 12 ready, 4 documented") and the **next 3 steps**, each with where to get help (from `readiness.yaml`).
- Everything saved on the phone (browser storage: IndexedDB for photos). "Start over" clears it all. Nothing goes to a server.
- Tests (Vitest) for the scoring and next-steps rules, with SAMPLE businesses in `tests/`.

**Done when:** Ryan fills in a SAMPLE file on his phone, adds a photo as proof, closes the browser, comes back and it's all there.

## Milestone 2: My options

- Rules in code (`lib/options.ts`), driven by `content/programmes.yaml` → `fits` and the answers from Milestone 1:
  - **Get formal first** when they aren't registered or have no business bank account (most lenders need these).
  - **Grants** (`grants` in programmes.yaml) when one is open and fits; closed ones show "closed, watch for the next round". Show any `check` line with the match.
  - **Microfinance** for smaller amounts.
  - **DBJ-funded loans** (ORBIT, M5, general) when they fit.
- **Collateral help** (`content/collateral.yaml`): if they said no or some collateral, explain DBJ's Credit Enhancement Fund guarantee, and help them list things they own that a lender might accept (equipment, vehicles, stock, money owed to them).
- Up to 3 **Possible fits**, each with why it fits (from their answers), key terms exactly as written in content, source link and "last checked", and what to ask the lender. Never "approved" or "eligible".
- **Lenders near me:** pick a parish → partner lenders from `content/lenders.yaml`, filtered to the chosen option.

**Done when:** SAMPLE owners (an informal hair salon, a hurricane-hit farmer, a growing manufacturer) each get different, sensible, sourced options.

## Milestone 3: My lender summary

- One page built from their file and options: business basics (from their answers), what they need and why, the checklist with **Documented / Self-reported / Not yet** for each item, the option they're asking about, and questions they want answered.
- Clear footer: prepared by the owner with a community tool; not a DBJ document; the lender decides.
- **Save as PDF / Share** (the phone's share sheet, WhatsApp works). The photos stay on the phone; the summary lists them as "available on request".

**Done when:** a SAMPLE summary looks like something a loan officer would be glad to receive, on one page.

## Milestone 4: AI helper

See `docs/ai-guide.md` and `content/guide-rules.md`. Needs the Anthropic API key (Ryan adds it to `.env.local` and Vercel).

- **Read this for me:** a photo of a receipt book, sales notebook or bank statement page (with a reminder to cover the account number first) → a draft sales and expense table they check and correct. Only numbers visible in the photo; unclear ones left blank for them. Never ID documents.
- **Talk it through:** a typed answer, or spoken through the phone keyboard's microphone (no audio is sent) → a one-page "plan for the money" (what it buys, the cost, how sales cover repayments) in their words, which they edit and approve.
- **Ask a question:** plain-language answers about terms, options and next steps, from content only.
- Limits: 20 AI actions a session, a daily app-wide cap (`AI_DAILY_LIMIT`), a friendly message when reached. Label everywhere: "AI helper. It can make mistakes. Check before you use it."

**Done when:** a photo of a SAMPLE sales notebook becomes a table Ryan only needs to correct, and the plan reads like the owner wrote it.

## Milestone 5: Where businesses get stuck (for DBJ and partners)

- Supabase project (Ryan creates it; walk him through it).
- At the end of the summary: "Share my answers anonymously to help DBJ improve support." Saved without name, contact, IP, photos or free text: parish, sector, size band, stage, purpose, hurricane impact, which options matched, and which checklist items were Documented / Self-reported / Not yet.
- A private **Insights** page for invited DBJ/partner accounts (Supabase email sign-in): most common missing items, by parish and sector; how many didn't know about collateral support; demand by purpose and amount. Groups under 5 hidden, and percentages of hidden groups hidden. CSV of the grouped table only.

**Done when:** a DBJ test account sees grouped numbers from SAMPLE data and can't see any single answer.

## Later (not in version 1)

- An optional account so a file can move between phones
- Send the summary straight to a chosen lender (needs DBJ and lender agreement)
- Patois-friendly wording and full voice mode
- A content editor so DBJ can update programmes without GitHub
