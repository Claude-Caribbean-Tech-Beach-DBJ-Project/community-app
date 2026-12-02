# Data and privacy

Jamaica's Data Protection Act, 2020 applies. Keep it simple: collect as little as possible, and keep the person's file on their own phone.

## What the app never asks for

Name, TRN, phone, email, home address, bank account numbers, ID numbers. The checklist can say "you'll need your TRN for the lender", but the app never collects it.

## The loan-ready file (Milestones 1–3)

- Answers, checklist status, photos added as proof, and the lender summary are stored **in the browser on the phone** (IndexedDB). Nothing goes to our server.
- "Start over" deletes everything. The app says plainly that clearing the browser or changing phones loses the file, and suggests saving the summary as a PDF.
- Photos never leave the phone unless the person shares the summary themselves, or taps "Read this for me" (below).
- **My money (draft financials):** the numbers the owner types (sales, costs, what the business owns and owes) are stored on the phone with the rest of the file, and appear on page 2 of the lender summary only when they print or share it. Every view is marked DRAFT, not verified.
- No photos at all for ID, TRN or tax letters (`photo_proof: false` in `readiness.yaml`). Those items can only be ticked "Have it" (Self-reported), with a note to bring the original to the lender. So the phone never holds pictures of ID cards or TRN documents because of this app.

## The AI coach (live)

- Only when the person sends a question. The server sends Claude: the rules and checked content, the person's answers and checklist as ids (turned into the app's own words on the server), which items have proof (ids only, never the photos), lessons done, rounded totals from their draft financials (numbers only, e.g. monthly sales, what's left in the slowest month), and the chat with phone numbers, emails and TRN-like numbers removed.
- Nothing is saved: the chat lives in the page's memory and is gone when they leave. The server keeps no chat log; errors are logged without the conversation.
- A per-device hourly limit uses the request's IP address in the server's memory only, for that hour. It is never stored or logged.

## The AI helper (later: reading photos)

- Only on a tap. The server sends Claude: the checked content, their answers, and the one photo or typed text they chose. Nothing is saved on the server afterwards (no chat log, no photo).
- Allowed photos: receipts, sales or expense notebooks, invoices, quotes, bank statement pages. **Before a bank statement photo, the app asks them to cover the account number** (a finger or a slip of paper is fine). The app asks them not to send ID cards or TRN letters, and the AI ignores account, ID and TRN numbers if it sees them.
- Before sending, the server strips obvious personal details from typed text (phone numbers, emails, TRN-like numbers).
- **No audio is sent anywhere.** People who'd rather talk use the microphone on their phone's keyboard, which turns speech into text on the phone. The app only ever receives text.

## Milestone 5: anonymous shared answers

Only when the person ticks "Share my answers anonymously to help DBJ improve support".

Table `shared_answers` (Row Level Security on; no one can read rows directly):

| field | example |
|---|---|
| id | random |
| created_on | date only, no time |
| parish | St. Elizabeth |
| sector | agriculture |
| size_band | under $5M a year |
| stage | trading 1–3 years |
| purpose | equipment |
| amount_band | J$1–5 million |
| hurricane_affected | badly / some / no |
| knew_collateral_support | yes / no |
| options_shown | list of option ids |
| documented | list of checklist ids with proof |
| self_reported | list of checklist ids without proof |
| not_yet | list of checklist ids marked Not yet |

No IP address, no device id, no photos, no free text.

## Who sees what

- **Business owners:** only their own file, on their own phone.
- **DBJ and partner accounts** (invite only): grouped counts from a server function. Any group under 5 is hidden, and percentages of hidden groups are hidden, so nothing can be worked out by subtraction.
- **Lenders:** only what the owner chooses to hand them (the summary and any photos they share).
- **Public repo:** code and content only. Never data.

## Before real users

- Ryan to check with DBJ (or a privacy adviser) whether registration with Jamaica's Office of the Information Commissioner is needed, and add a privacy notice in `content/site.yaml` → `privacy`.
