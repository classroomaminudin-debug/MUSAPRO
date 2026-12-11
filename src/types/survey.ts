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
