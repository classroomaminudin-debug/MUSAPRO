/**
 * Security Rules Specification Verification Suite
 * Covers the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const VALID_BASE_PAYLOAD = {
  submitterUid: 'public_wali_murid',
  submitterEmail: '',
  studentNo: 1,
  studentName: 'Adisha Lovely Azzahra',
  studentGender: 'Perempuan',
  studentClass: '7 ABU BAKAR',
  waliMuridHeader: 'Wali Murid dari Adisha Lovely Azzahra',
  parentName: 'Ibu Azzahra',
  admin_q1_pelayananMemuaskan: 'Ya',
  admin_q2_informasiJelas: 'Ya',
  admin_q3_administrasiMemuaskan: 'Ya',
  admin_q4_keamananBaik: 'Ya',
  admin_q5_stafRamah: 'Ya',
  admin_q6_saranKritik: 'Pelayanan sudah sangat baik.',
  kbm_q1_puasPbm: 'Ya',
  kbm_q2_waliKelasWaAktif: 'Ya',
  kbm_q3_kelasJikaTidakAktif: '',
  kbm_q4_seringJamKosong: 'Tidak',
  kbm_q5_mapelSeringKosong: '',
  kbm_q6_guruJelasMateri: 'Ya',
  kbm_q7_namaGuruKurangJelas: '',
  kbm_q8_saranKritik: 'Pertahankan kualitas KBM.',
};

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated list on survey_responses',
    operation: 'list',
    path: '/survey_responses',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unauthenticated UID spoofing create',
    operation: 'create',
    path: '/survey_responses/resp_002',
    auth: null,
    payload: { ...VALID_BASE_PAYLOAD, submitterUid: 'spoofed_uid', submitterEmail: 'spoof@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity spoofing submitterUid mismatch',
    operation: 'create',
    path: '/survey_responses/resp_003',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: VALID_BASE_PAYLOAD,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection',
    operation: 'create',
    path: '/survey_responses/resp_004',
    auth: { uid: 'parent_uid_001', email: 'wali@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, isApprovedAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'ID poisoning in path variable',
    operation: 'create',
    path: '/survey_responses/invalid!id$with*symbols',
    auth: { uid: 'parent_uid_001', email: 'wali@example.com', email_verified: true },
    payload: VALID_BASE_PAYLOAD,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Invalid studentClass enum',
    operation: 'create',
    path: '/survey_responses/resp_006',
    auth: { uid: 'parent_uid_001', email: 'wali@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, studentClass: '10 IPA 1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Out of range studentNo',
    operation: 'create',
    path: '/survey_responses/resp_007',
    auth: { uid: 'parent_uid_001', email: 'wali@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, studentNo: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Oversized saranKritik payload (>1500 chars)',
    operation: 'create',
    path: '/survey_responses/resp_008',
    auth: { uid: 'parent_uid_001', email: 'wali@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, admin_q6_saranKritik: 'a'.repeat(1501) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client timestamp forgery',
    operation: 'create',
    path: '/survey_responses/resp_009',
    auth: { uid: 'parent_uid_001', email: 'wali@example.com', email_verified: true },
    payload: { ...VALID_BASE_PAYLOAD, createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Cross-user read without admin role',
    operation: 'get',
    path: '/survey_responses/resp_001',
    auth: { uid: 'other_parent_uid', email: 'other@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immortal field tampering on update',
    operation: 'update',
    path: '/survey_responses/resp_001',
    auth: { uid: 'parent_uid_001', email: 'wali@example.com', email_verified: true },
    payload: { submitterUid: 'someone_else' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Privilege escalation into admins collection',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];
