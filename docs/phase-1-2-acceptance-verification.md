# Phase 1–2 Acceptance Verification and Hardening

Date: 2026-12-23

Repository: `kingpumpski/smart-tracker-app`

Working branch: `engineering/phase1-2-acceptance-hardening`

Base commit inspected: `6b8a310af834c3a8c7df87b8df8d6981d5a7571d`

## Why Phase 3 is not yet authorized

The six-phase project specification requires each phase's acceptance criteria to be met before moving forward. The existing Phase 2 report explicitly records that the local Supabase stack did not remain healthy, so the database-backed tracking workflows have not been demonstrated end-to-end. The reference Firebase application could be reached, but automated page extraction returned no readable application content; its workflows therefore still require a manual comparison by an operator.

## Findings from repository inspection

1. The initial permission catalog created role and permission records but did not populate the role-to-permission matrix.
2. New signups received a profile but were not automatically assigned the least-privileged Customer role.
3. Warehouse location rows had no customer/staff read policy, preventing authenticated users from reading configured warehouse addresses.
4. Profile self-update policies allowed the owner to submit updates to administrative profile fields such as `is_active`.
5. Regular tracking accepted fewer than six numeric digits, allowing malformed values to reach the RPC.
6. Repacking phone normalization rejected suffixes beginning with zero, although the project specification only requires the final nine digits.
7. Repacking search used an inner join to registered tracking items, excluding legitimate repacking requests that had not yet been physically received and registered.

## Changes made on this branch

- Added migration `202612230003_phase1_2_acceptance_hardening.sql`.
- Added explicit role-permission mappings for globally scoped staff roles. Warehouse Manager and Warehouse Staff intentionally receive no global package/warehouse permissions until warehouse-membership-scoped RLS is implemented.
- Assigned newly registered accounts the Customer role only; staff elevation remains a separately authorized administrative action.
- Added authenticated read policies for role/permission catalogs and active warehouse locations.
- Added a profile trigger preventing customers from changing their own account activation state.
- Tightened regular tracking input validation and added minimum-length handling.
- Corrected repacking phone normalization to accept a zero-prefixed nine-digit suffix.
- Added `search_repacking_requests(text)` so eligible requests are returned even before a tracking item is registered.
- Updated the tracking service to use the request-oriented search and to avoid inserting search history when no authenticated user is present.
- Expanded normalization tests for minimum lengths, separators, seven-digit fallback, zero-prefixed invalid tracking suffixes and zero-prefixed repacking phone suffixes.

## Verification status

GitHub Actions run #2 passed on commit `13ecf7ddcdee24898f3a62709cc8fa72fa904f55`: dependency installation, ESLint, unit tests and production build all completed successfully. The repository has not yet been run in a healthy local Supabase environment during this work. No claim is made that the new migration, RLS behavior or database functions have passed database runtime verification.

Required before merging:

1. Start a disposable local Supabase stack and confirm all required services are healthy.
2. Apply migrations from a clean local database and inspect the resulting schema/policies/functions.
3. Run `npm ci`, `npm run lint`, `npm test` and `npm run build`.
4. Add database tests for role assignment, permission mappings, profile self-protection and customer/warehouse isolation.
5. Test regular and repacking searches using multiple customers and duplicate suffixes.
6. Verify the customer experience against the reference application and resolve any business-rule discrepancies.
7. Rehearse the migration in a separate staging project before any production rollout.

## Remaining Phase 1–2 gaps

- Authorized staff role assignment/revocation workflow is not implemented.
- Authentication still lacks password recovery, MFA and configured OAuth providers.
- Customer tracking history is recorded but not yet surfaced as a dashboard feature.
- Search history insertion errors are not surfaced to the customer or monitored.
- Repacking requests need a customer-facing create/manage workflow and warehouse lifecycle event history.
- Container search/selection and detailed shipment event timelines need further UI work.
- Customer dashboard layout, notifications and shared navigation remain incomplete.
- Warehouse and container staff operations and warehouse-membership-scoped authorization are not yet implemented; warehouse roles are deliberately fail-closed rather than receiving cross-warehouse permissions.
- The reference app's business workflows still need manual verification.

## Phase gate

Phase 1 and Phase 2 remain **in progress / not accepted** until the required local database, test, RLS and end-to-end checks pass. Phase 3 must not begin until those blockers are resolved.
