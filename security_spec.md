# ROSENOIRE Security Specification

## 1. Data Invariants
1. **Owner-Only PII Isolation**: Documents under `/users/{userId}` contain email and display name and can only be read (`get`), created, or updated by the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). Listing `/users` is denied.
2. **Parent-Scoped Subcollections**: `/users/{userId}/measurements/{profileId}` and `/users/{userId}/enquiries/{orderId}` can only be accessed when `request.auth.uid == userId`, the parent `/users/{userId}` exists (`exists(...)`), and `ownerId == request.auth.uid`.
3. **Strict Schema & Bounds**: Every write validates required + allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, regex-safe IDs (`^[a-zA-Z0-9_\-]+$`), numeric bounds (`width`/`length` positive and bounded), and server timestamps (`request.time`).
4. **Immutability & Terminal Protection**: `uid`, `ownerId`, and `createdAt` are immutable after creation; `ClientEnquirySummary` records preserve `reference`, `ownerId`, and `createdAt` across any updates.

## 2. The Dirty Dozen Adversarial Payloads
1. Unauthenticated read/write on `/users/u1` -> `PERMISSION_DENIED`
2. Unverified email (`email_verified: false`) create on `/users/u1` -> `PERMISSION_DENIED`
3. Cross-user `get` on `/users/u2` while signed in as `u1` -> `PERMISSION_DENIED`
4. Collection-wide `list` on `/users` -> `PERMISSION_DENIED`
5. Shadow field injection (`isAdmin: true`) on `/users/u1` -> `PERMISSION_DENIED`
6. Forged `uid` (`uid: "u2"`) in `/users/u1` create -> `PERMISSION_DENIED`
7. Client-forged `createdAt` timestamp != `request.time` -> `PERMISSION_DENIED`
8. Oversized document ID (`> 128` chars) in `/users/{userId}/measurements/{profileId}` -> `PERMISSION_DENIED`
9. Invalid measurement `unit: "yd"` or negative `width: -10` -> `PERMISSION_DENIED`
10. Oversized `label` string (`> 80` chars) -> `PERMISSION_DENIED`
11. Mutating `ownerId` or `createdAt` during measurement update -> `PERMISSION_DENIED`
12. Creating `/users/u1/enquiries/RN-1` with forged `ownerId: "u2"` or invalid `currency: "USD"` -> `PERMISSION_DENIED`
