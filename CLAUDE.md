# DocsGather

Client document-collection portal for small accounting, audit and company-secretarial firms in Malaysia and Singapore. A firm sends each client one private link with a checklist; the client uploads without an account; the firm reviews item by item; reminders go out by email and WhatsApp until the checklist is complete.

## Current state

The repo is a **front-end prototype** (Next.js App Router, static export, Tailwind v4). All data lives in the browser:

- `src/lib/store.ts`: zustand store persisted to localStorage. Every mutation the real backend must support is an action here.
- `src/lib/files.ts`: file bytes in IndexedDB, zip export with JSZip.
- `src/lib/seed.ts`: demo firm, clients, templates and requests.
- `src/lib/i18n.ts`: client-page strings in English, Malay and Chinese.

Read the Next.js docs in `node_modules/next/dist/docs/` before changing framework code; this Next.js version differs from older ones (see `AGENTS.md`).

## Data model (keep these names in the database)

firm, staff_user, client, template, template_item, request, request_item, upload, event (audit trail).

- A request is created from a template for one client and copies the template's items.
- request_item.status: pending → submitted → approved | rejected (rejected goes back to submitted when the client re-uploads).
- Every change writes an event row: who (firm, client, system), what, when.

## Production plan (next phase)

1. Supabase: Postgres + row-level security so a firm can only ever read its own rows; Supabase Auth for staff (email magic link); private Storage bucket in the Singapore region.
2. Client access by unguessable token in the URL, no client account. Token scoped to one request, revocable, with an expiry.
3. Files: upload straight to Storage with signed upload URLs; download only through short-lived signed URLs; virus scan on upload; 25 MB limit per file.
4. Reminders: scheduled job (Supabase cron or Inngest) on the firm's reminder days; stop when all required items are submitted or approved. Email through Resend, WhatsApp through the WhatsApp Business Cloud API with approved templates.
5. Billing: Stripe subscriptions, plans Solo RM79, Team RM199, Firm RM399 per month; seats limit staff users, never requests.
6. Deploy on Vercel.

## Rules

- Write tests first for row-level security: one firm must never read another firm's clients, requests or files.
- Never log file contents or tokens.
- Keep client pages fast and usable on a phone; most clients open them from WhatsApp.
- Plain, friendly wording on client pages, in all three languages.
