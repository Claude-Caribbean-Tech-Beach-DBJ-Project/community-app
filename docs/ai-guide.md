# The AI helper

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
