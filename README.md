# DocsGather (prototype)

Collect every client document without chasing. A client document portal for accounting, audit and company-secretarial firms.

This is a **clickable prototype**. Everything runs in the browser: demo data is kept in `localStorage` and uploaded files in IndexedDB. There is no server, no login and nothing leaves the visitor's browser. Use it to demo the idea to design-partner firms.

## What's in it

| Page | Path | What it shows |
| --- | --- | --- |
| Landing page | `/` | Positioning, how it works, pricing |
| Firm dashboard | `/app/` | All requests, progress, items to review, overdue |
| Request review | `/app/request/?id=…` | Approve or send back each item, reminder preview, activity log, zip download |
| New request | `/app/send/` | Pick a template, choose clients, bulk send |
| Templates | `/app/templates/` | Build and edit checklists |
| Settings | `/app/settings/` | Firm name, reminder days, email/WhatsApp channels |
| Client page | `/r/?t=demo` | What a client sees: checklist, uploads, English / Malay / Chinese |

"Reset demo data" at the bottom of the sidebar restores the sample firm and clients.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel, choose **Add New → Project**, import the repo, and keep the defaults (framework: Next.js).
3. Deploy. The app is a static export, so it needs no environment variables.

## Next phase: the real MVP

See `CLAUDE.md` for the production plan (Supabase auth, storage and database; Resend email; WhatsApp Cloud API; Stripe billing).
