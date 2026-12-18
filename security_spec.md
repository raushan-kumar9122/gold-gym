# Gold's Gym Dhanbad CMS — Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified Firestore path is denied for both read and write (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Admin Gate**: Administrative read/write access requires `request.auth != null`, `request.auth.token.email_verified == true`, AND either the bootstrapped owner email (`roadydigital@gmail.com`) or an existing allowlist record at `/admins/$(request.auth.uid)`.
3. **Draft vs. Published Isolation**: Public visitors can ONLY read documents inside `/cms_published/{docId}` whose `status == 'published'`. All documents in `/cms_drafts/{docId}` are strictly admin-only.
4. **Enquiry PII Isolation**: Public visitors may ONLY `create` validated documents in `/enquiries/{enquiryId}` with `status == 'New'`, empty/absent `internalNotes`, and `createdAt == request.time` & `updatedAt == request.time`. Public visitors can NEVER `get`, `list`, `update`, or `delete` enquiries.
5. **Immutable Audit Trail**: `/admin_activity_logs/{logId}` documents can be created and read by verified admins only; `update` and `delete` are permanently denied.
6. **No Self-Assigned Admin Roles**: Regular users cannot write to `/admins/{uid}` or escalate `role` inside `/admin_profiles/{uid}`.
7. **Strict Validation & Temporal Integrity**: Every write validates document IDs (`isValidId`), allowed/required keys (`hasAll` + `hasOnly` / `affectedKeys().hasOnly()`), string length caps, bounded arrays, immutable `createdAt`, and `request.time` server timestamps.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Draft Read**: Anonymous client attempts `get('/cms_drafts/page_home')` -> `PERMISSION_DENIED`.
2. **Public Enquiry Scraping**: Anonymous or non-admin user attempts `list('/enquiries')` -> `PERMISSION_DENIED`.
3. **Spoofed Unverified Admin Email**: Authenticated user with `email: 'roadydigital@gmail.com'` and `email_verified: false` attempts write to `/cms_published/theme` -> `PERMISSION_DENIED`.
4. **Enquiry Status Tampering on Create**: Public visitor submits enquiry with `status: 'Converted'` or injects `internalNotes: 'VIP'` -> `PERMISSION_DENIED`.
5. **Enquiry Ghost Field Injection**: Public visitor submits enquiry with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
6. **ID Poisoning Attack**: Attacker tries to create `/enquiries/<200-char-junk-id>` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Caller submits client-fabricated `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
8. **Immutable `createdAt` Tampering**: Admin attempts to modify `createdAt` on an existing enquiry or CMS document -> `PERMISSION_DENIED`.
9. **Audit Log Erasure**: Even an admin attempts to `update` or `delete` `/admin_activity_logs/{logId}` -> `PERMISSION_DENIED`.
10. **Self-Assigned Admin Escalation**: Non-admin signed-in user attempts to create `/admins/{theirUid}` -> `PERMISSION_DENIED`.
11. **Oversized Payload / Denial of Wallet**: Visitor submits enquiry with a 5,000-character `message` -> `PERMISSION_DENIED`.
12. **Unbounded Array Injection**: Caller attempts to write > 20 items into `media_library/{id}.assignedTargets` -> `PERMISSION_DENIED`.
