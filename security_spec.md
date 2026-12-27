# Security Specification (Julia Beauty 2.0 Firestore)

## Data Invariants
1. **Zero PII Exposure**: Customer names, phone numbers, street addresses, neighborhoods, complements, and skin notes live exclusively in `/appointments/{appointmentId}` and are strictly readable, updatable, and deletable only by verified admins (`isAdmin()`).
2. **Atomic Slot Locking & Pending Confirmation**: Public visitors read `/bookedSlots/{slotId}` (which stores only `date`, `time`, `status`, `createdAt` — zero PII). Creating a public `/appointments/{appointmentId}` document forces `status == 'pendente'` and requires `existsAfter(/databases/$(database)/documents/bookedSlots/$(incoming().slotId))` with `status == 'pendente'` in the same atomic batch, preventing double-booking and preventing self-confirmation.
3. **Immutable Timestamps & Keys**: Every create enforces `createdAt == request.time`, every update enforces `updatedAt == request.time` and preserves `createdAt`, and every schema strictly validates `hasAll` + `hasOnly` + `.size()` + type/regex bounds.
4. **Verified Admin Only**: Admin access requires `request.auth != null && request.auth.token.email_verified == true && (request.auth.token.email in ['kawancardozokk@gmail.com', 'kawanzinkk@gmail.com'] || exists(/databases/$(database)/documents/admins/$(request.auth.uid)))`.
5. **Admin-Controlled Testimonials**: `/testimonials/{testimonialId}` only allows public `get` / `list` when `resource.data.active == true` (or admin), and writes are strictly restricted to verified admins.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated `get` / `list` on `/appointments` -> `PERMISSION_DENIED`
2. Authenticated non-admin `get` / `list` on `/appointments` -> `PERMISSION_DENIED`
3. Unverified email spoofing `email: 'kawancardozokk@gmail.com'` with `email_verified: false` -> `PERMISSION_DENIED`
4. Shadow field injection (`isVerified: true`) on `/appointments` create -> `PERMISSION_DENIED`
5. Public client trying to create `/appointments` with `status: 'confirmado'` -> `PERMISSION_DENIED`
6. Overwriting existing `/bookedSlots/2026-12-20_14-00` by public client -> `PERMISSION_DENIED`
7. Creating `/appointments` without atomic `/bookedSlots` document -> `PERMISSION_DENIED`
8. Non-admin updating `/bookedSlots` or `/appointments` status -> `PERMISSION_DENIED`
9. Oversized string (`1MB` `clientName` or `slotId`) -> `PERMISSION_DENIED`
10. Public user writing `/studio/public`, `/treatments/t1`, or `/testimonials/rev1` -> `PERMISSION_DENIED`
11. Self-promoting to `/admins/{uid}` by non-bootstrapped user -> `PERMISSION_DENIED`
12. Querying inactive testimonials (`active == false`) as a public visitor -> `PERMISSION_DENIED`
