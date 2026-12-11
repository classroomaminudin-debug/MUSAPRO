import React from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  AlertCircle,
  Lock,
  Send,
} from 'lucide-react';
import type { StudentRecord } from '../data/students';
import {
  SURVEY_LIMITS,
  getSurveyCompletionStatus,
  type SurveyAnswers,
  type YesNoAnswer,
} from '../types/survey';
import type { FormTab } from './TopBar';

interface SurveyTabsFormProps {
  activeTab: FormTab;
  onChangeTab: (tab: FormTab) => void;
  selectedStudent: StudentRecord | null;
  answers: SurveyAnswers;
  onChangeAnswers: (updater: (prev: SurveyAnswers) => SurveyAnswers) => void;
  submitting: boolean;
  isEditing: boolean;
  alreadySubmitted: boolean;
  checkingSubmissionStatus: boolean;
  validationError: string | null;
  submitSuccess: { waliHeader: string; className: string } | null;
  onCancelEdit: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

interface YesNoQuestionProps {
  number: number;
  question: string;
  value: YesNoAnswer | '';
  onChange: (val: YesNoAnswer) => void;
  name: string;
}

const YesNoQuestion: React.FC<YesNoQuestionProps> = ({
  number,
  question,
  value,
  onChange,
  name,
}) => {
  return (
    <div className="py-4 sm:py-5 first:pt-0 last:pb-0">
      <p className="text-sm sm:text-base font-medium text-stone-900 leading-relaxed mb-3 max-w-prose">
        <span className="font-mono-tabular text-stone-500 mr-1.5 sm:mr-2">
          {number}.
        </span>
        {question}{' '}
        <span className="text-red-600" aria-hidden="true">
          *
        </span>
      </p>
      <div
        role="radiogroup"
        aria-label={question}
        className="grid grid-cols-2 gap-3 sm:gap-3.5 max-w-md"
      >
        {(['Ya', 'Tidak'] as const).map((option, idx) => {
          const selected = value === option;
          const letter = idx === 0 ? 'a' : 'b';
          const isYes = option === 'Ya';
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              name={name}
              onClick={() => onChange(option)}
              className={`min-h-[48px] px-3.5 sm:px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-all duration-150 ease-out cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d] focus-visible:ring-offset-2 ${
                selected
                  ? isYes
                    ? 'bg-gradient-to-b from-[#1b6d3d] to-[#14532d] text-white border-[#0f3f22] ring-1 ring-inset ring-white/20 shadow-[0_4px_0_0_#0b321b,0_10px_18px_-6px_rgba(20,83,45,0.45)] active:translate-y-[3px] active:shadow-[0_1px_0_0_#0b321b]'
                    : 'bg-gradient-to-b from-stone-700 to-stone-900 text-white border-stone-950 ring-1 ring-inset ring-white/15 shadow-[0_4px_0_0_#1c1917,0_10px_18px_-6px_rgba(28,25,23,0.38)] active:translate-y-[3px] active:shadow-[0_1px_0_0_#1c1917]'
                  : 'bg-gradient-to-b from-white to-stone-50 text-stone-800 border-stone-300/90 shadow-[0_4px_0_0_#d6d3d1,0_6px_14px_-4px_rgba(28,25,23,0.08)] hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-[0_5px_0_0_#c7c3be,0_10px_18px_-4px_rgba(28,25,23,0.12)] active:translate-y-[3px] active:shadow-[0_1px_0_0_#d6d3d1]'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <span
                  className={`w-6 h-6 rounded-md font-mono-tabular text-xs font-semibold flex items-center justify-center uppercase transition-colors ${
                    selected
                      ? 'bg-white/20 text-white border border-white/25'
                      : 'bg-stone-100 text-stone-600 border border-stone-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]'
                  }`}
                >
                  {letter}
                </span>
                <span>{option}</span>
              </span>
              {selected && <Check className="w-4 h-4 shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const SurveyTabsForm: React.FC<SurveyTabsFormProps> = ({
  activeTab,
  onChangeTab,
  selectedStudent,
  answers,
  onChangeAnswers,
  submitting,
  isEditing,
  alreadySubmitted,
  checkingSubmissionStatus,
  validationError,
  submitSuccess,
  onCancelEdit,
  onSubmit,
}) => {
  const status = getSurveyCompletionStatus(answers, Boolean(selectedStudent));

  const updateField = <K extends keyof SurveyAnswers>(
    key: K,
    val: SurveyAnswers[K]
  ) => {
    onChangeAnswers((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white border border-stone-200 rounded-xl overflow-hidden"
    >
      {/* Active Student Context Bar */}
      <div className="px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 bg-stone-50 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="text-xs sm:text-sm text-stone-800 font-medium leading-relaxed">
          {selectedStudent ? (
            <span>
              Wali Murid dari{' '}
              <strong className="font-semibold text-stone-900">
                {selectedStudent.name}
              </strong>{' '}
              <span className="text-stone-500 font-normal">
                · Kelas {selectedStudent.className}
              </span>
            </span>
          ) : (
            <span className="text-stone-500">
              Pilih kelas dan nama siswa pada panel di atas sebelum mengirim formulir
            </span>
          )}
        </div>
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2 self-start sm:self-auto cursor-pointer"
          >
            Batal Ubah
          </button>
        )}
      </div>

      {/* 2-Tab Navigation Bar */}
      <div
        role="tablist"
        aria-label="Bagian kuesioner pelayanan"
        className="px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-3 border-b border-stone-200"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 bg-stone-100 border border-stone-200/80 rounded-xl shadow-[inset_0_2px_4px_rgba(28,25,23,0.06)]">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'admin'}
            onClick={() => onChangeTab('admin')}
            className={`min-h-[46px] px-3.5 sm:px-4 py-2.5 rounded-lg text-left transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 ${
              activeTab === 'admin'
                ? 'bg-gradient-to-b from-white to-stone-50 text-stone-900 border border-stone-200/90 shadow-[0_3px_0_0_#d6d3d1,0_4px_10px_-2px_rgba(28,25,23,0.08)]'
                : 'text-stone-600 hover:text-stone-900 hover:bg-white/50 border border-transparent'
            }`}
          >
            <span className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate">
              1. Pelayanan Administrasi
            </span>
            <span
              className={`text-xs font-mono-tabular shrink-0 ${
                status.adminComplete ? 'text-[#14532d] font-semibold' : 'text-stone-500'
              }`}
            >
              {status.adminAnsweredCount}/{status.adminTotalRequired}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'kbm'}
            aria-disabled={!status.adminComplete}
            onClick={() => onChangeTab('kbm')}
            className={`min-h-[46px] px-3.5 sm:px-4 py-2.5 rounded-lg text-left transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 ${
              activeTab === 'kbm'
                ? 'bg-gradient-to-b from-white to-stone-50 text-stone-900 border border-stone-200/90 shadow-[0_3px_0_0_#d6d3d1,0_4px_10px_-2px_rgba(28,25,23,0.08)]'
                : !status.adminComplete
                  ? 'text-stone-400 border border-transparent'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-white/50 border border-transparent'
            }`}
          >
            <span className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate flex items-center gap-1.5">
              {!status.adminComplete && (
                <Lock className="w-3.5 h-3.5 shrink-0 text-stone-400" aria-hidden="true" />
              )}
              <span className="truncate">2. Proses Belajar Mengajar</span>
            </span>
            <span
              className={`text-xs font-mono-tabular shrink-0 ${
                status.kbmComplete ? 'text-[#14532d] font-semibold' : 'text-stone-500'
              }`}
            >
              {status.kbmAnsweredCount}/{status.kbmTotalRequired}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-6 lg:p-8">
        {activeTab === 'admin' ? (
          <div role="tabpanel" aria-label="Pelayanan Administrasi SMP Muhammadiyah 1">
            <div className="pb-4 sm:pb-5 mb-2 border-b border-stone-200 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1.5">
              <div>
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
                  Bagian 01
                </p>
                <h3 className="font-display text-lg sm:text-2xl font-semibold text-stone-900 mt-0.5 sm:mt-1">
                  Pelayanan Administrasi SMP Muhammadiyah 1
                </h3>
              </div>
              <p className="text-xs text-stone-500">
                Semua pertanyaan bertanda <span className="text-red-600">*</span> wajib diisi
              </p>
            </div>

            <div className="divide-y divide-stone-200">
              <YesNoQuestion
                number={1}
                name="admin_q1"
                question="Menurut ayah bunda apakah pelayanan di SMP Muhammadiyah 1 memuaskan?"
                value={answers.admin_q1_pelayananMemuaskan}
                onChange={(val) => updateField('admin_q1_pelayananMemuaskan', val)}
              />

              <YesNoQuestion
                number={2}
                name="admin_q2"
                question="Menurut ayah bunda apakah informasi terkait sekolah sudah jelas?"
                value={answers.admin_q2_informasiJelas}
                onChange={(val) => updateField('admin_q2_informasiJelas', val)}
              />

              <YesNoQuestion
                number={3}
                name="admin_q3"
                question="Menurut ayah bunda, pelayanan administrasi sekolah sudah memuaskan?"
                value={answers.admin_q3_administrasiMemuaskan}
                onChange={(val) => updateField('admin_q3_administrasiMemuaskan', val)}
              />

              <YesNoQuestion
                number={4}
                name="admin_q4"
                question="Menurut ayah bunda keamanan di sekolah sudah baik?"
                value={answers.admin_q4_keamananBaik}
                onChange={(val) => updateField('admin_q4_keamananBaik', val)}
              />

              <YesNoQuestion
                number={5}
                name="admin_q5"
                question="Menurut ayah bunda apakah satpam dan staf TU di sekolah ramah?"
                value={answers.admin_q5_stafRamah}
                onChange={(val) => updateField('admin_q5_stafRamah', val)}
              />

              <div className="pt-4 sm:pt-5">
                <label
                  htmlFor="admin-q6"
                  className="block text-sm sm:text-base font-medium text-stone-900 leading-relaxed mb-2.5 sm:mb-3 max-w-prose"
                >
                  <span className="font-mono-tabular text-stone-500 mr-1.5 sm:mr-2">
                    6.
                  </span>
                  Berikan saran dan kritik terkait dengan pengamanan serta pelayanan administrasi serta informasi SMP Muhammadiyah 1{' '}
                  <span className="text-red-600" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id="admin-q6"
                  rows={4}
                  required
                  maxLength={SURVEY_LIMITS.MAX_SARAN_LENGTH}
                  value={answers.admin_q6_saranKritik}
                  onChange={(e) => updateField('admin_q6_saranKritik', e.target.value)}
                  placeholder="Wajib diisi — tuliskan saran dan kritik ayah bunda secara konstruktif..."
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm bg-stone-50/90 border border-stone-300 rounded-xl text-stone-900 placeholder:text-stone-400 shadow-[inset_0_2px_4px_rgba(28,25,23,0.05)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] transition-all duration-150"
                />
                <p className="text-xs font-mono-tabular text-stone-500 mt-1.5 text-right">
                  {answers.admin_q6_saranKritik.length} / {SURVEY_LIMITS.MAX_SARAN_LENGTH}
                </p>
              </div>
            </div>

            <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-xs text-stone-500 leading-relaxed">
                {status.adminComplete
                  ? 'Tab 1 sudah lengkap. Silakan lanjut ke Tab 2 untuk mengisi Proses Belajar Mengajar.'
                  : `Lengkapi pertanyaan nomor 1 sampai 6 (${status.adminAnsweredCount}/${status.adminTotalRequired}) untuk melanjutkan ke Tab 2.`}
              </p>
              <button
                type="button"
                disabled={!status.adminComplete}
                onClick={() => {
                  onChangeTab('kbm');
                  window.scrollTo({ top: 240, behavior: 'smooth' });
                }}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-b from-[#1b6d3d] to-[#14532d] border border-[#0f3f22] rounded-xl shadow-[0_4px_0_0_#0b321b,0_8px_16px_-4px_rgba(20,83,45,0.32)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#0b321b,0_10px_20px_-4px_rgba(20,83,45,0.38)] active:translate-y-[3px] active:shadow-[0_1px_0_0_#0b321b] disabled:opacity-45 disabled:shadow-none disabled:translate-y-0 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="sm:hidden">Lanjut ke Tab 2: Proses KBM</span>
                <span className="hidden sm:inline">
                  Lanjut ke Tab 2: Proses Belajar Mengajar
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        ) : (
          <div role="tabpanel" aria-label="Proses Belajar Mengajar SMP Muhammadiyah 1">
            <div className="pb-4 sm:pb-5 mb-2 border-b border-stone-200 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1.5">
              <div>
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
                  Bagian 02
                </p>
                <h3 className="font-display text-lg sm:text-2xl font-semibold text-stone-900 mt-0.5 sm:mt-1">
                  Proses Belajar Mengajar SMP Muhammadiyah 1
                </h3>
              </div>
              <p className="text-xs text-stone-500">
                Semua pertanyaan bertanda <span className="text-red-600">*</span> wajib diisi
              </p>
            </div>

            <div className="divide-y divide-stone-200">
              <YesNoQuestion
                number={1}
                name="kbm_q1"
                question="Apakah ayah bunda puas dengan pelayanan dalam proses belajar mengajar di sekolah?"
                value={answers.kbm_q1_puasPbm}
                onChange={(val) => updateField('kbm_q1_puasPbm', val)}
              />

              <div className="py-4 sm:py-5">
                <YesNoQuestion
                  number={2}
                  name="kbm_q2"
                  question="Menurut ayah bunda apakah informasi wali kelas di grup WA kelas sangat aktif?"
                  value={answers.kbm_q2_waliKelasWaAktif}
                  onChange={(val) => {
                    onChangeAnswers((prev) => ({
                      ...prev,
                      kbm_q2_waliKelasWaAktif: val,
                      kbm_q3_kelasJikaTidakAktif:
                        val === 'Tidak'
                          ? prev.kbm_q3_kelasJikaTidakAktif ||
                            selectedStudent?.className ||
                            ''
                          : '',
                    }));
                  }}
                />
              </div>

              <div className="py-4 sm:py-5">
                <label
                  htmlFor="kbm-q3"
                  className="block text-sm sm:text-base font-medium text-stone-900 leading-relaxed mb-2 max-w-prose"
                >
                  <span className="font-mono-tabular text-stone-500 mr-1.5 sm:mr-2">
                    3.
                  </span>
                  Kalau tidak, putra-putri ayah bunda di kelas berapa?
                  {answers.kbm_q2_waliKelasWaAktif === 'Tidak' && (
                    <span className="text-red-600 ml-1" aria-hidden="true">
                      *
                    </span>
                  )}
                </label>
                <input
                  id="kbm-q3"
                  type="text"
                  required={answers.kbm_q2_waliKelasWaAktif === 'Tidak'}
                  maxLength={SURVEY_LIMITS.MAX_KELAS_TEXT}
                  disabled={answers.kbm_q2_waliKelasWaAktif !== 'Tidak'}
                  value={answers.kbm_q3_kelasJikaTidakAktif}
                  onChange={(e) =>
                    updateField('kbm_q3_kelasJikaTidakAktif', e.target.value)
                  }
                  placeholder={
                    answers.kbm_q2_waliKelasWaAktif === 'Tidak'
                      ? 'Wajib diisi — tuliskan kelas putra/putri ayah bunda...'
                      : 'Aktif otomatis jika pertanyaan nomor 2 dijawab Tidak'
                  }
                  className="w-full max-w-md min-h-[44px] px-3.5 sm:px-4 py-2.5 text-sm bg-stone-50/90 border border-stone-300 rounded-xl text-stone-900 placeholder:text-stone-400 shadow-[inset_0_2px_4px_rgba(28,25,23,0.05)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-55 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-150"
                />
              </div>

              <div className="py-4 sm:py-5">
                <YesNoQuestion
                  number={4}
                  name="kbm_q4"
                  question="Apakah menurut siswa banyak terjadi jam kosong di kelas?"
                  value={answers.kbm_q4_seringJamKosong}
                  onChange={(val) => {
                    onChangeAnswers((prev) => ({
                      ...prev,
                      kbm_q4_seringJamKosong: val,
                      kbm_q5_mapelSeringKosong:
                        val === 'Ya' ? prev.kbm_q5_mapelSeringKosong : '',
                    }));
                  }}
                />
              </div>

              <div className="py-4 sm:py-5">
                <label
                  htmlFor="kbm-q5"
                  className="block text-sm sm:text-base font-medium text-stone-900 leading-relaxed mb-2 max-w-prose"
                >
                  <span className="font-mono-tabular text-stone-500 mr-1.5 sm:mr-2">
                    5.
                  </span>
                  Kalau ya, sebutkan mata pelajaran yang sering kosong
                  {answers.kbm_q4_seringJamKosong === 'Ya' && (
                    <span className="text-red-600 ml-1" aria-hidden="true">
                      *
                    </span>
                  )}
                </label>
                <input
                  id="kbm-q5"
                  type="text"
                  required={answers.kbm_q4_seringJamKosong === 'Ya'}
                  maxLength={SURVEY_LIMITS.MAX_SHORT_TEXT}
                  disabled={answers.kbm_q4_seringJamKosong !== 'Ya'}
                  value={answers.kbm_q5_mapelSeringKosong}
                  onChange={(e) =>
                    updateField('kbm_q5_mapelSeringKosong', e.target.value)
                  }
                  placeholder={
                    answers.kbm_q4_seringJamKosong === 'Ya'
                      ? 'Wajib diisi — contoh: Matematika, Bahasa Inggris...'
                      : 'Aktif otomatis jika pertanyaan nomor 4 dijawab Ya'
                  }
                  className="w-full min-h-[44px] px-3.5 sm:px-4 py-2.5 text-sm bg-stone-50/90 border border-stone-300 rounded-xl text-stone-900 placeholder:text-stone-400 shadow-[inset_0_2px_4px_rgba(28,25,23,0.05)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-55 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-150"
                />
              </div>

              <div className="py-4 sm:py-5">
                <YesNoQuestion
                  number={6}
                  name="kbm_q6"
                  question="Apakah menurut ayah bunda guru-guru di SMP Muhammadiyah 1 sudah jelas dalam memberikan materi?"
                  value={answers.kbm_q6_guruJelasMateri}
                  onChange={(val) => {
                    onChangeAnswers((prev) => ({
                      ...prev,
                      kbm_q6_guruJelasMateri: val,
                      kbm_q7_namaGuruKurangJelas:
                        val === 'Tidak' ? prev.kbm_q7_namaGuruKurangJelas : '',
                    }));
                  }}
                />
              </div>

              <div className="py-4 sm:py-5">
                <label
                  htmlFor="kbm-q7"
                  className="block text-sm sm:text-base font-medium text-stone-900 leading-relaxed mb-2 max-w-prose"
                >
                  <span className="font-mono-tabular text-stone-500 mr-1.5 sm:mr-2">
                    7.
                  </span>
                  Kalau tidak, sebutkan nama guru tersebut
                  {answers.kbm_q6_guruJelasMateri === 'Tidak' && (
                    <span className="text-red-600 ml-1" aria-hidden="true">
                      *
                    </span>
                  )}
                </label>
                <input
                  id="kbm-q7"
                  type="text"
                  required={answers.kbm_q6_guruJelasMateri === 'Tidak'}
                  maxLength={SURVEY_LIMITS.MAX_SHORT_TEXT}
                  disabled={answers.kbm_q6_guruJelasMateri !== 'Tidak'}
                  value={answers.kbm_q7_namaGuruKurangJelas}
                  onChange={(e) =>
                    updateField('kbm_q7_namaGuruKurangJelas', e.target.value)
                  }
                  placeholder={
                    answers.kbm_q6_guruJelasMateri === 'Tidak'
                      ? 'Wajib diisi — tuliskan nama guru atau mapel terkait...'
                      : 'Aktif otomatis jika pertanyaan nomor 6 dijawab Tidak'
                  }
                  className="w-full min-h-[44px] px-3.5 sm:px-4 py-2.5 text-sm bg-stone-50/90 border border-stone-300 rounded-xl text-stone-900 placeholder:text-stone-400 shadow-[inset_0_2px_4px_rgba(28,25,23,0.05)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-55 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-150"
                />
              </div>

              <div className="pt-4 sm:pt-5">
                <label
                  htmlFor="kbm-q8"
                  className="block text-sm sm:text-base font-medium text-stone-900 leading-relaxed mb-2.5 sm:mb-3 max-w-prose"
                >
                  <span className="font-mono-tabular text-stone-500 mr-1.5 sm:mr-2">
                    8.
                  </span>
                  Berikan saran dan kritik tentang proses pembelajaran di sekolah{' '}
                  <span className="text-red-600" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id="kbm-q8"
                  rows={4}
                  required
                  maxLength={SURVEY_LIMITS.MAX_SARAN_LENGTH}
                  value={answers.kbm_q8_saranKritik}
                  onChange={(e) => updateField('kbm_q8_saranKritik', e.target.value)}
                  placeholder="Wajib diisi — tuliskan masukan ayah bunda demi peningkatan mutu pembelajaran..."
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm bg-stone-50/90 border border-stone-300 rounded-xl text-stone-900 placeholder:text-stone-400 shadow-[inset_0_2px_4px_rgba(28,25,23,0.05)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] transition-all duration-150"
                />
                <p className="text-xs font-mono-tabular text-stone-500 mt-1.5 text-right">
                  {answers.kbm_q8_saranKritik.length} / {SURVEY_LIMITS.MAX_SARAN_LENGTH}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Shared Validation Error & Submission Status Banner (always visible on both tabs) */}
        {validationError && (
          <div
            role="alert"
            className="mt-6 p-3.5 sm:p-4 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 flex items-start gap-2.5 sm:gap-3"
          >
            <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-700 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {submitSuccess && (
          <div
            role="status"
            className="mt-6 p-3.5 sm:p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900 flex items-start gap-2.5 sm:gap-3"
          >
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#14532d] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                Tanggapan berhasil dikirim ke database sekolah.
              </p>
              <p className="text-emerald-800 mt-0.5">
                Terima kasih kepada {submitSuccess.waliHeader} (Kelas {submitSuccess.className}) atas partisipasinya.
              </p>
            </div>
          </div>
        )}

        {/* Completeness Summary & Submit Controls on Tab 2 */}
        {activeTab === 'kbm' && (
          <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-stone-200 space-y-4">
            {!alreadySubmitted && !status.isComplete && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Formulir belum lengkap — belum dapat dikirim.
                  </p>
                  <p className="text-amber-900 mt-0.5">
                    Mohon lengkapi bagian berikut:{' '}
                    <span className="font-medium">
                      {status.missingSummary.join(' · ')}
                    </span>
                    .
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
              <p className="text-xs text-stone-500 leading-relaxed">
                Pengisian formulir langsung tersimpan ke database sekolah tanpa perlu login akun Google.
              </p>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => onChangeTab('admin')}
                  className="min-h-[46px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-700 bg-gradient-to-b from-white to-stone-100 border border-stone-300 rounded-xl shadow-[0_3px_0_0_#d6d3d1,0_4px_10px_-3px_rgba(28,25,23,0.08)] hover:-translate-y-0.5 hover:border-stone-400 active:translate-y-[2px] active:shadow-[0_1px_0_0_#d6d3d1] transition-all duration-150 whitespace-nowrap text-center cursor-pointer"
                >
                  Kembali ke Tab 1
                </button>
                <button
                  type="submit"
                  disabled={
                    !status.isComplete ||
                    submitting ||
                    alreadySubmitted ||
                    checkingSubmissionStatus
                  }
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-b from-[#1b6d3d] to-[#14532d] border border-[#0f3f22] rounded-xl shadow-[0_4px_0_0_#0b321b,0_8px_16px_-4px_rgba(20,83,45,0.32)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#0b321b,0_10px_20px_-4px_rgba(20,83,45,0.38)] active:translate-y-[3px] active:shadow-[0_1px_0_0_#0b321b] disabled:opacity-45 disabled:shadow-none disabled:translate-y-0 disabled:cursor-not-allowed transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>
                    {submitting
                      ? 'Mengirim...'
                      : alreadySubmitted
                        ? 'Sudah Mengisi (Maks. 1 Kali)'
                        : isEditing
                          ? 'Simpan Perubahan'
                          : 'Kirim Formulir'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
};
