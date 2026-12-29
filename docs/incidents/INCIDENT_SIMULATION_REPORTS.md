# Assessment 15 — Property Incident Simulation Reports

All 5 incidents were simulated/modeled against synthetic data and mapped to database & backend safeguards.

## Incident 1: Incorrect Property or Unit Availability
- **Description:** Unit appeared `available` in search results despite an active lease existing in `leases`.
- **Impact:** Prospective tenants could submit applications for an already-occupied unit.
- **Root Cause:** Availability read from stale cache without checking `leases` state or updating `units.availability_status` inside the activation transaction.
- **Corrective Implementation:** `activateLeaseAtomically` (`apps/api/src/services/leaseService.ts`) updates `units.availability_status = 'occupied'` and `listings.status = 'leased'` inside the same PostgreSQL transaction as lease activation.
- **Prevention:** `searchRouter` queries live PostgreSQL state (`u.availability_status = 'available' AND l.status = 'published'`) and `no_overlapping_active_leases` blocks conflicting activations.

## Incident 2: Duplicate Rental Application
- **Description:** A prospective tenant double-clicked Submit, creating two `submitted` applications for the same unit.
- **Root Cause:** Missing unique constraint on active applications per `(unit_id, applicant_id)`.
- **Corrective Implementation:** Partial unique index `idx_unique_active_application_per_unit` on `applications(unit_id, applicant_id) WHERE status IN ('submitted', 'under_review', 'approved')`, returning `409 duplicate_record`.

## Incident 3: Rent Payment Mismatch
- **Description:** Sandbox payment webhook arrived with an amount differing from the `payments` session record or replayed twice.
- **Root Cause:** Webhook handler previously trusted payload amount without comparing against the locked `payments` row or deduplicating `external_event_id`.
- **Corrective Implementation:** `POST /api/v1/payments/sandbox/webhook` verifies HMAC-SHA256 (`X-Sandbox-Signature`), inserts `(provider, external_event_id)` into `integration_events` (`ON CONFLICT DO NOTHING`), locks the `payments` row `FOR UPDATE`, and rejects mismatches with `422 amount_mismatch`.

## Incident 4: Unauthorized Document Exposure
- **Description:** User attempted to download a lease contract belonging to another tenant by guessing the document UUID.
- **Root Cause:** Static file serving without relationship or signed-URL verification.
- **Corrective Implementation:** `GET /api/v1/documents/:id/download-link` checks `owner_user_id`, `admin` role, or `document_permissions` before issuing a 5-minute HMAC-signed URL.

## Incident 5: Failed Lease Workflow
- **Description:** Owner attempted to activate a lease where the sandbox e-signature contract was still `sent_sandbox` (not `signed_sandbox`).
- **Root Cause:** Missing server-side prerequisite enforcement before transitioning to `active`.
- **Corrective Implementation:** `activateLeaseAtomically` enforces `application.status === 'approved'` and `lease.contract_status === 'signed_sandbox'`, rolling back the entire transaction on failure.
