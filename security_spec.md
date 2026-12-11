# Security Specification — SMP Muhammadiyah 1 Probolinggo Parent Portal

## 1. Data Invariants
1. **Identity & Public Submission Integrity**: Wali murid submit evaluations without Google Login using `submitterUid == "public_wali_murid"` and `submitterEmail == ""` (or verified admin identity). Spoofing another user's UID or email is blocked.
2. **One Submission Per Student (Atomic Lock)**: `survey_responses/{responseId}` uses deterministic ID `student_{studentNo}` (`1..217`) paired atomically via `existsAfter()` with `/submitted_students/{studentId}`. Subsequent submissions or public updates for the same student are denied by Firestore rules.
3. **PII Isolation**: Survey submissions contain student and parent details (`studentName`, `parentName`, `studentClass`). Only verified school admins (`isAdmin()` checking `classroom.aminudin@gmail.com` or `/admins/{uid}`) may `get`, `list`, `update`, or `delete` responses. `/submitted_students/{studentId}` contains no PII and forbids public `list` queries.
3. **Reference Roster Integrity**: `studentClass` must strictly match one of the 8 school classes (`7 ABU BAKAR`, `7 ALI`, `7 SAAD`, `8 UMAR`, `8 UTSMAN`, `9 ABDURRAHMAN`, `9 BILAL`, `9 ZAID`), `studentGender` must be `Laki-laki` or `Perempuan`, and `studentNo` must be an integer between `1` and `217`.
4. **Temporal & Immortal Field Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt`, `submitterUid`, and `submitterEmail` are strictly immutable on update.
5. **Admin Privilege Isolation**: `/admins/{uid}` is strictly read-only for clients (`allow write: if false`). Bootstrapped admin check requires `request.auth.token.email == 'classroom.aminudin@gmail.com' && request.auth.token.email_verified == true` or an existing `/admins/{uid}` record.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Create**: Creating a `survey_responses` doc without `request.auth`.
2. **Unverified Email Create**: Creating a `survey_responses` doc with `email_verified: false`.
3. **Identity Spoofing**: Creating a `survey_responses` doc where `submitterUid` != `request.auth.uid`.
4. **Shadow Field Injection**: Creating a `survey_responses` doc with an extra ghost key `isApprovedAdmin: true`.
5. **ID Poisoning**: Creating a `survey_responses` doc with a 200-character or invalid-symbol `responseId` (`"../../../etc/passwd"`).
6. **Invalid Class Enum**: Creating a `survey_responses` doc with `studentClass: "10 IPA 1"`.
7. **Out-of-Range Student No**: Creating a `survey_responses` doc with `studentNo: 999`.
8. **Payload Flooding (DoW)**: Creating a `survey_responses` doc with `admin_q6_saranKritik` exceeding 1500 characters.
9. **Client Timestamp Forgery**: Creating a `survey_responses` doc with a backdated `createdAt` not matching `request.time`.
10. **Cross-User Read / Blanket List**: A non-admin authenticated user attempting to `get` or `list` another parent's `survey_responses` document.
11. **Immortal Field Tampering**: Updating a `survey_responses` doc while modifying `submitterUid` or `createdAt`.
12. **Self-Promotion to Admin**: A signed-in user attempting to write `/admins/{uid}` with `role: "admin"`.
