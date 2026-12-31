# P.O.G Smart Tracker

P.O.G Smart Tracker is a customer portal for following international shipments and submitting warehouse repacking requests. The frontend is built with the Next.js App Router, React, TypeScript, Tailwind CSS and Supabase.

## Customer pages

- `/` — logistics introduction and account entry points
- `/auth` — sign in or create an account
- `/dashboard` — shipment summary, recent packages and container progress
- `/dashboard/tracking` — search account-linked packages and view shipment events
- `/dashboard/repacking` — submit a repacking request and review recent requests

Dashboard routes require an authenticated Supabase session. Shipment visibility and request access are enforced by Supabase row-level security; frontend filtering is not an authorization boundary.

## Local development

Install dependencies and configure the public Supabase URL and publishable key in `.env.local`:

```bash
npm install
npm run dev
```

The database schema is defined in `supabase/migrations`. For a local Supabase environment, use the project scripts:

```bash
npm run supabase:start
npm run supabase:reset
```

## Validation

```bash
npm run lint
npm test
npm run build
```
