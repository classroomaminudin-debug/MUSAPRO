import type { SchoolClass } from '../data/students';

export type YesNoAnswer = 'Ya' | 'Tidak';

export const SURVEY_LIMITS = {
  MAX_PARENT_NAME: 100,
  MAX_KELAS_TEXT: 40,
  MAX_SHORT_TEXT: 300,
  MAX_SARAN_LENGTH: 1500,
} as const;

export interface SurveyAnswers {
  parentName: string;
  admin_q1_pelayananMemuaskan: YesNoAnswer | '';
  admin_q2_informasiJelas: YesNoAnswer | '';
  admin_q3_administrasiMemuaskan: YesNoAnswer | '';
  admin_q4_keamananBaik: YesNoAnswer | '';
  admin_q5_stafRamah: YesNoAnswer | '';
  admin_q6_saranKritik: string;
  kbm_q1_puasPbm: YesNoAnswer | '';
  kbm_q2_waliKelasWaAktif: YesNoAnswer | '';
  kbm_q3_kelasJikaTidakAktif: string;
  kbm_q4_seringJamKosong: YesNoAnswer | '';
  kbm_q5_mapelSeringKosong: string;
  kbm_q6_guruJelasMateri: YesNoAnswer | '';
  kbm_q7_namaGuruKurangJelas: string;
  kbm_q8_saranKritik: string;
}

export interface SurveyResponseRecord {
  id: string;
  submitterUid: string;
  submitterEmail: string;
  studentNo: number;
  studentName: string;
  studentGender: 'Laki-laki' | 'Perempuan';
  studentClass: SchoolClass;
  waliMuridHeader: string;
  parentName: string;
  admin_q1_pelayananMemuaskan: YesNoAnswer;
  admin_q2_informasiJelas: YesNoAnswer;
  admin_q3_administrasiMemuaskan: YesNoAnswer;
  admin_q4_keamananBaik: YesNoAnswer;
  admin_q5_stafRamah: YesNoAnswer;
  admin_q6_saranKritik: string;
  kbm_q1_puasPbm: YesNoAnswer;
  kbm_q2_waliKelasWaAktif: YesNoAnswer;
  kbm_q3_kelasJikaTidakAktif: string;
  kbm_q4_seringJamKosong: YesNoAnswer;
  kbm_q5_mapelSeringKosong: string;
  kbm_q6_guruJelasMateri: YesNoAnswer;
  kbm_q7_namaGuruKurangJelas: string;
  kbm_q8_saranKritik: string;
  createdAtMillis: number;
  updatedAtMillis: number;
}

export const INITIAL_SURVEY_ANSWERS: SurveyAnswers = {
  parentName: '',
  admin_q1_pelayananMemuaskan: '',
  admin_q2_informasiJelas: '',
  admin_q3_administrasiMemuaskan: '',
  admin_q4_keamananBaik: '',
  admin_q5_stafRamah: '',
  admin_q6_saranKritik: '',
  kbm_q1_puasPbm: '',
  kbm_q2_waliKelasWaAktif: '',
  kbm_q3_kelasJikaTidakAktif: '',
  kbm_q4_seringJamKosong: '',
  kbm_q5_mapelSeringKosong: '',
  kbm_q6_guruJelasMateri: '',
  kbm_q7_namaGuruKurangJelas: '',
  kbm_q8_saranKritik: '',
};

export function sanitizeField(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export interface SurveyCompletionStatus {
  adminAnsweredCount: number;
  adminTotalRequired: number;
  adminComplete: boolean;
  kbmAnsweredCount: number;
  kbmTotalRequired: number;
  kbmComplete: boolean;
  hasStudent: boolean;
  isComplete: boolean;
  missingSummary: string[];
}

export function getSurveyCompletionStatus(
  answers: SurveyAnswers,
  hasStudent: boolean
): SurveyCompletionStatus {
  const adminChecks = [
    Boolean(answers.admin_q1_pelayananMemuaskan),
    Boolean(answers.admin_q2_informasiJelas),
    Boolean(answers.admin_q3_administrasiMemuaskan),
    Boolean(answers.admin_q4_keamananBaik),
    Boolean(answers.admin_q5_stafRamah),
    answers.admin_q6_saranKritik.trim().length > 0,
  ];
  const adminAnsweredCount = adminChecks.filter(Boolean).length;
  const adminTotalRequired = adminChecks.length;
  const adminComplete = adminAnsweredCount === adminTotalRequired;

  const kbmChecks: boolean[] = [
    Boolean(answers.kbm_q1_puasPbm),
    Boolean(answers.kbm_q2_waliKelasWaAktif),
    Boolean(answers.kbm_q4_seringJamKosong),
    Boolean(answers.kbm_q6_guruJelasMateri),
    answers.kbm_q8_saranKritik.trim().length > 0,
  ];
  if (answers.kbm_q2_waliKelasWaAktif === 'Tidak') {
    kbmChecks.push(answers.kbm_q3_kelasJikaTidakAktif.trim().length > 0);
  }
  if (answers.kbm_q4_seringJamKosong === 'Ya') {
    kbmChecks.push(answers.kbm_q5_mapelSeringKosong.trim().length > 0);
  }
  if (answers.kbm_q6_guruJelasMateri === 'Tidak') {
    kbmChecks.push(answers.kbm_q7_namaGuruKurangJelas.trim().length > 0);
  }

  const kbmAnsweredCount = kbmChecks.filter(Boolean).length;
  const kbmTotalRequired = kbmChecks.length;
  const kbmComplete = kbmAnsweredCount === kbmTotalRequired;

  const missingSummary: string[] = [];
  if (!hasStudent) {
    missingSummary.push('Identitas Kelas & Siswa');
  }
  if (!adminComplete) {
    missingSummary.push(
      `Tab 1 Pelayanan Administrasi (${adminAnsweredCount}/${adminTotalRequired})`
    );
  }
  if (!kbmComplete) {
    missingSummary.push(
      `Tab 2 Proses KBM (${kbmAnsweredCount}/${kbmTotalRequired})`
    );
  }

  return {
    adminAnsweredCount,
    adminTotalRequired,
    adminComplete,
    kbmAnsweredCount,
    kbmTotalRequired,
    kbmComplete,
    hasStudent,
    isComplete: hasStudent && adminComplete && kbmComplete,
    missingSummary,
  };
}

