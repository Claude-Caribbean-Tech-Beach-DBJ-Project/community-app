# The AI helper and coach

Plain-language help to get a file loan-ready. It drafts from the person's own material and explains; it doesn't decide, and it never makes numbers up.

## What it does

1. **Read this for me:** a photo of a receipt book, sales or expense notebook, invoice, quote or bank statement page (account number covered first; the app reminds them) → a draft table (date, what, amount, in or out). Only what's visible. Anything unclear is left blank and marked "check this". The person corrects and approves it before it's saved to their file (on the phone).
2. **Talk it through:** typed or spoken answers (spoken = the microphone on the phone's keyboard, which turns speech into text) to three questions (What will the money buy? What does it cost? How will the business pay it back?) → a one-page "plan for the money" in their own words. They edit and approve it.
3. **Ask a question:** explains terms (collateral, guarantee, moratorium, AFI, MFI), their options and next steps, from content only.

## What it gets

- The rules in `content/guide-rules.md` (Ryan edits these in plain English)
- The checked content: `programmes.yaml`, `lenders.yaml`, `readiness.yaml`, `collateral.yaml`
- The person's answers and checklist status
- Only the one photo or text they tapped to send (never audio)

## What it never does

- Invent a number, programme, rate, lender or requirement.
- Mark a checklist item Documented. Only the person adding proof does that.
- Say they'll be approved, or tell them which loan to take.
- Ask for or repeat personal details.

## Technical

- Server-only routes under `app/api/ai/`, model from `ANTHROPIC_MODEL`. Photos use Claude's image input. No audio: speech arrives as text from the phone's keyboard microphone, so there's no second (paid) transcription service and no voice recordings leave the phone. No web search tool in version 1.
- Structured output for tables (rows with date, description, amount, direction, confidence); rows below the confidence bar are left blank for the person.
- Limits: 20 AI actions a session; a daily app-wide cap (`AI_DAILY_LIMIT`, default 500). When reached, show the DBJ contact from `content/site.yaml`.
- If the API fails: "The helper is resting. Your file and checklist still work."
- Every AI result shows: "AI helper. It can make mistakes. Check before you use it."

## The coach (built Dec 2026)

- Page `/coach`, with "Ask the coach" buttons on My file and every lesson. Server route `app/api/coach/route.ts`.
- **What it's sent:** the rules (`content/guide-rules.md`) and every checked content file (`lib/coachPrompt.ts`, cached so repeat questions cost about a tenth), the owner's profile as **ids only** (`lib/coach.ts → ownerContext`, which drops anything that isn't a known id), and the chat with personal details stripped (`stripPersonal`).
- **Limits:** 20 questions a visit, 800 characters a message, 30 an hour per device, `AI_DAILY_LIMIT` a day (best effort, in server memory), replies up to 4,000 tokens at low effort. **The hard cap is the spend limit on the Anthropic workspace.**
- **Safety:** on the models that support it, refused requests fall back server-side (`fallbacks: "default"`); a refusal shows a friendly "can't help with that" note. Errors or a missing key show "The coach is resting" plus DBJ's contact.
- **Model:** `ANTHROPIC_MODEL` (default `claude-sonnet-5-5` in `.env.example`; `claude-opus-5-5` is stronger and about twice the cost).
- **Checking it:** `tests/coach.test.ts` (automatic) and `tests/coach-check.md` (12 questions, by hand).
