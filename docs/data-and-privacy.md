# Data and privacy

Jamaica's Data Protection Act, 2020 applies. Keep it simple: collect as little as possible.

## What the app never asks for

Name, TRN, phone, email, address, bank details, ID numbers, photos of documents.

## Milestones 1–4

Nothing is stored on a server. Answers live in the browser (memory or the phone's local storage) and the person can clear them with "Start over".

The AI guide gets: the checked content, the person's matcher answers (sector, parish, size band, purpose, stage, readiness ticks) and their chat messages. If someone types personal details into the chat, the server strips obvious ones (phone numbers, emails, TRN-like numbers) before sending, and the guide asks them not to share personal details. Chats are not saved.

## Milestone 5: anonymous shared answers

Only when the person ticks "Share my answers anonymously".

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
| hurricane_affected | yes / no / skip |
| matched_programmes | list of programme ids |
| readiness_gaps | list of checklist ids marked "Not yet" |

No IP address, no device id, no free text.

## Who sees what

- **Business owners:** only their own answers, on their own phone.
- **DBJ and partner accounts** (invite only): grouped counts from a server function. Any group under 5 is hidden, and percentages of hidden groups are hidden, so nothing can be worked out by subtraction.
- **Public repo:** code and content only. Never data.

## Before real users

- Ryan to check with DBJ (or a privacy adviser) whether registration with Jamaica's Office of the Information Commissioner is needed, and add a privacy notice in `content/site.yaml` → `privacy`.
