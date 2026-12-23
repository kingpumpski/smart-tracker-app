# P.O.G Smart Tracker Architecture

## Foundations

The application uses Next.js App Router, React, TypeScript, Tailwind CSS, Supabase, TanStack Query, Zustand, React Hook Form and Zod.

Critical authorization and financial behavior will remain in server-side services and database policies. Browser code never holds secret credentials or acts as the authority for payment or status transitions.

## Module boundaries

- `src/app`: routes, layouts and route handlers
- `src/components`: accessible reusable presentation components
- `src/lib/auth`: permission and session helpers
- `src/lib/supabase`: browser and server Supabase clients
- `src/lib/tracking`: centralized package and repacking search normalization
- `src/server`: trusted business services (to be added with later phases)
- `supabase/migrations`: versioned PostgreSQL and RLS changes
- `supabase/functions`: server-side Edge Functions and webhooks
- `docs`: architecture, operations and deployment documentation

## Environment separation

Use separate Supabase projects and credentials for development, testing, staging and production. Never test destructive migrations against production data.

## Security baseline

- Supabase authentication controls sessions.
- RLS protects customer, warehouse and financial records.
- Server-side permission checks supplement RLS.
- Service-role credentials are never exposed to browser code.
- Payment verification and financial state changes will be idempotent and server-authoritative.
