# The AI guide

A plain-language helper for business owners. It explains; it doesn't decide.

## What it gets

- The rules in `content/guide-rules.md` (Ryan edits these in plain English)
- The checked content: `programmes.yaml`, `lenders.yaml`, `readiness.yaml`
- The person's matcher answers and readiness ticks, if they've done them
- The conversation so far

## What it does

- Explains a matched programme: what it's for, key terms as written in content, what to ask the lender.
- Explains words like collateral, moratorium, guarantee, AFI, MFI.
- Helps plan next steps from the readiness check.
- Helps them prepare for the lender visit: questions to ask, what to bring.

## What it never does

- Invent a programme, number, rate, lender or requirement. If it's not in content: "I don't have that. DBJ or the lender can tell you."
- Say they will be approved or are definitely eligible.
- Recommend taking a specific loan, or compare lenders' rates it doesn't have.
- Ask for or repeat personal details.

## Technical

- `app/api/guide/route.ts`, server only, streaming.
- Model from `ANTHROPIC_MODEL`. No web search tool in version 1.
- Limits: 20 messages a session; a daily app-wide cap (`GUIDE_DAILY_LIMIT`, default 500). When reached, show the DBJ contact from `content/site.yaml`.
- If the API fails: "The guide is resting. Your matches and checklist still work."
- Every reply area shows: "AI guide. It can make mistakes. Check with the lender."
