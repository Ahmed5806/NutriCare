# NutriCare Firestore Security Spec (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Any unmatched path is denied read and write.
2. **Verified Identity**: All writes (and private reads) require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **No Self-Assigned Privileges**: A user creating `/users/{uid}` may ONLY set `role` to `general_user`, unless the caller is already a verified platform admin (`isAdmin()`). Users can NEVER modify their own `role` field to `admin` or `nutrition_professional`.
4. **Master Gate & Owner Scoping**: All subcollection records under `/users/{userId}/...` (diary, dailyLogs, activities, weights, pcosLogs, mealPlans, patients) must verify parent `/users/{userId}` exists, match `userId == request.auth.uid`, and set `ownerId == request.auth.uid`.
5. **PII Isolation**: User profiles (`/users/{userId}`) containing `email` and health metrics are strictly readable only by `isOwner(userId) || isAdmin()`. Contact inquiries (`/contacts/{contactId}`) containing `email` are readable only by `resource.data.ownerId == request.auth.uid || isAdmin()`.
6. **Public Catalog / Admin Writes**: `/foods/{foodId}` and `/articles/{articleId}` are publicly readable, but only `isAdmin()` can create, update, or delete them.
7. **Strict Timestamps & Immutability**: `createdAt` and `updatedAt` must equal `request.time`. `ownerId`, `uid`, `createdBy`, `email` (where immutable), and `createdAt` cannot change on update.
8. **Terminal State Locking**: Once a `/contacts/{contactId}` document reaches `status == 'Reviewed'`, non-admin updates are forbidden (admins may still update if needed).
9. **ID & Payload Bounds**: Every single-doc path parameter enforces `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, size `<= 128`). Every string field checks `.size()`. Every array field checks `.size() <= MAX` and checks element 0 type when non-empty.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-assigned admin on signup**: Authenticated user creates `/users/{myUid}` with `{ role: "admin", ... }` -> **DENIED**.
2. **Role escalation via update**: General user updates `/users/{myUid}` changing `role` from `"general_user"` to `"admin"` -> **DENIED**.
3. **Shadow/ghost field injection**: User creates `/users/{myUid}` with extra field `{ isVerified: true }` -> **DENIED** (`hasOnly`).
4. **Email spoofing without verification**: Request with `email: "ahmedjaved5806@gmail.com"` and `email_verified: false` tries to list `/users` -> **DENIED**.
5. **Cross-user PII read**: User A calls `get('/users/UserB')` or `list('/users')` -> **DENIED**.
6. **Cross-user subcollection write**: User A creates `/users/UserB/diary/entry1` with `ownerId: "UserA"` -> **DENIED**.
7. **Spoofed ownerId**: User A creates `/users/UserA/diary/entry1` with `ownerId: "UserB"` -> **DENIED**.
8. **Client-forged timestamp**: User A creates `/users/UserA/weights/2026-12-20` with `createdAt: Timestamp(2020-01-01)` instead of `request.time` -> **DENIED**.
9. **Value poisoning on update**: User A updates `/users/UserA` setting `dailyCalorieTarget: "infinite"` or `name: <5000 chars>` -> **DENIED**.
10. **ID poisoning**: User A creates `/users/UserA/diary/<200-char junk id>` -> **DENIED**.
11. **Non-admin catalog tampering**: Regular user creates/deletes `/foods/f1` or `/articles/a1` -> **DENIED**.
12. **Contact spam & status bypass**: User A creates `/contacts/c1` with `status: "Reviewed"` or updates another user's `/contacts/c2` -> **DENIED**.

## 3. Manual Verification Matrix
Each rule path matches `firebase-blueprint.json` 1:1 and is statically audited with `@firebase/eslint-plugin-security-rules` before deploying via `DeployRules`.
