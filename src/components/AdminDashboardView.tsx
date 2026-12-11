import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  Eye,
  EyeOff,
  LogIn,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { ADMIN_EMAIL, type User } from '../firebase';
import { SCHOOL_CLASSES, STUDENTS, type SchoolClass } from '../data/students';
import type { SurveyResponseRecord } from '../types/survey';
import { ServiceCharts } from './ServiceCharts';
import { SchoolFormalReportPrint } from './SchoolFormalReportPrint';

interface AdminDashboardViewProps {
  records: SurveyResponseRecord[];
  loading: boolean;
  firebaseUser: User | null;
  firebaseAuthError: string | null;
  onConnectFirestore: () => void;
  onDisconnectFirestore: () => void;
  onRefresh: () => void;
  onResetStudent: (studentNo: number, recordId?: string) => Promise<void>;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  records,
  loading,
  firebaseUser,
  firebaseAuthError,
  onConnectFirestore,
  onDisconnectFirestore,
  onRefresh,
  onResetStudent,
}) => {
  const [classFilter, setClassFilter] = useState<SchoolClass | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewPdfMode, setPreviewPdfMode] = useState(false);
  const [confirmResetKey, setConfirmResetKey] = useState<string | null>(null);
  const [resettingKey, setResettingKey] = useState<string | null>(null);
  const [resetClass, setResetClass] = useState<SchoolClass | ''>('');
  const [resetStudentNo, setResetStudentNo] = useState<number | ''>('');
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const isCorrectAdminEmail =
    Boolean(firebaseUser) &&
    firebaseUser?.email === ADMIN_EMAIL &&
    Boolean(firebaseUser?.emailVerified);

  const submittedStudentNos = useMemo(
    () => new Set(records.map((r) => r.studentNo)),
    [records]
  );

  const resetClassStudents = useMemo(() => {
    if (!resetClass) return [];
    return STUDENTS.filter((s) => s.className === resetClass);
  }, [resetClass]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (classFilter !== 'ALL' && rec.studentClass !== classFilter) {
        return false;
      }
      if (!q) return true;
      return (
        rec.studentName.toLowerCase().includes(q) ||
        rec.parentName.toLowerCase().includes(q) ||
        rec.studentClass.toLowerCase().includes(q)
      );
    });
  }, [records, classFilter, searchQuery]);

  const handleDownloadCsv = () => {
    const headers = [
      'No Siswa',
      'Nama Siswa',
      'Jenis Kelamin',
      'Kelas',
      'Header Wali Murid',
      'Nama Pengisi',
      'Admin 1 - Pelayanan Memuaskan',
      'Admin 2 - Informasi Jelas',
      'Admin 3 - Administrasi Memuaskan',
      'Admin 4 - Keamanan Baik',
      'Admin 5 - Satpam & TU Ramah',
      'Admin 6 - Saran & Kritik',
      'KBM 1 - Puas PBM',
      'KBM 2 - WA Wali Kelas Aktif',
      'KBM 3 - Kelas Jika Tidak Aktif',
      'KBM 4 - Banyak Jam Kosong',
      'KBM 5 - Mapel Sering Kosong',
      'KBM 6 - Guru Jelas Materi',
      'KBM 7 - Nama Guru Kurang Jelas',
      'KBM 8 - Saran & Kritik KBM',
    ];

    const rows = filteredRecords.map((r) =>
      [
        r.studentNo,
        r.studentName,
        r.studentGender,
        r.studentClass,
        r.waliMuridHeader,
        r.parentName,
        r.admin_q1_pelayananMemuaskan,
        r.admin_q2_informasiJelas,
        r.admin_q3_administrasiMemuaskan,
        r.admin_q4_keamananBaik,
        r.admin_q5_stafRamah,
        r.admin_q6_saranKritik,
        r.kbm_q1_puasPbm,
        r.kbm_q2_waliKelasWaAktif,
        r.kbm_q3_kelasJikaTidakAktif,
        r.kbm_q4_seringJamKosong,
        r.kbm_q5_mapelSeringKosong,
        r.kbm_q6_guruJelasMateri,
        r.kbm_q7_namaGuruKurangJelas,
        r.kbm_q8_saranKritik,
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csv = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-pelayanan-smp-muh1-${
      classFilter === 'ALL' ? 'semua-kelas' : classFilter.toLowerCase().replace(/\s+/g, '-')
    }.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleConfirmReset = async (
    studentNo: number,
    studentName: string,
    studentClass: string,
    recordId?: string
  ) => {
    const key = recordId ?? `quick_${studentNo}`;
    setResettingKey(key);
    setResetNotice(null);
    try {
      await onResetStudent(studentNo, recordId);
      setConfirmResetKey(null);
      if (resetStudentNo === studentNo) {
        setResetStudentNo('');
      }
      setResetNotice(
        `Pengisian untuk Wali Murid dari ${studentName} (Kelas ${studentClass}) telah direset dan data tersimpan dihapus otomatis dari database. Wali murid dapat mengisi formulir ulang.`
      );
    } finally {
      setResettingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Firestore Connection Gate for Admin Email */}
      {!isCorrectAdminEmail && (
        <section className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 lg:p-8 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#14532d]/10 text-[#14532d] flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
                  Otorisasi Database Firestore
                </p>
                <h2 className="font-display text-lg sm:text-xl font-semibold text-stone-900 mt-0.5">
                  Hubungkan Akun Database Sekolah
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl leading-relaxed">
                  Sandi admin telah terverifikasi. Untuk membaca dan mereset data tanggapan wali murid dari Cloud Firestore, hubungkan akun Google pengelola database:{' '}
                  <strong className="text-stone-900 break-all">{ADMIN_EMAIL}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              {firebaseUser && !isCorrectAdminEmail && (
                <button
                  type="button"
                  onClick={onDisconnectFirestore}
                  className="min-h-[44px] px-3.5 py-2 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer"
                >
                  Ganti Akun
                </button>
              )}
              <button
                type="button"
                onClick={onConnectFirestore}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#14532d] hover:bg-[#0f3f22] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>Hubungkan {ADMIN_EMAIL}</span>
              </button>
            </div>
          </div>

          {firebaseUser && !isCorrectAdminEmail && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Anda saat ini terhubung sebagai <strong>{firebaseUser.email}</strong>. Akses pembacaan database Firestore hanya diberikan kepada <strong>{ADMIN_EMAIL}</strong>.
              </span>
            </div>
          )}

          {firebaseAuthError && (
            <div
              role="alert"
              className="mt-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <span>{firebaseAuthError}</span>
            </div>
          )}
        </section>
      )}

      {/* Main Admin Dashboard */}
      {isCorrectAdminEmail && (
        <>
          {/* Header & Export Actions */}
          <section className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 lg:p-8 print:hidden">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 sm:pb-6 border-b border-stone-200">
              <div>
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500 break-all">
                  Panel Pimpinan &amp; Tata Usaha · {ADMIN_EMAIL}
                </p>
                <h2 className="font-display text-lg sm:text-2xl font-semibold text-stone-900 mt-1">
                  Rekapitulasi &amp; Grafik Pelayanan Sekolah
                </h2>
                <p className="text-xs text-stone-500 mt-1 tabular-nums">
                  Menampilkan {filteredRecords.length} dari {records.length} tanggapan wali murid
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={loading}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`} />
                  <span>Muat Ulang</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewPdfMode((v) => !v)}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 text-xs font-medium text-stone-800 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors cursor-pointer"
                >
                  {previewPdfMode ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 shrink-0" />
                      <span>Tutup Pratinjau</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Pratinjau PDF</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" />
                  <span>Cetak / PDF</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={filteredRecords.length === 0}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs font-semibold text-white bg-[#14532d] hover:bg-[#0f3f22] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>Unduh CSV</span>
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5">
              <div>
                <label htmlFor="admin-class-filter" className="sr-only">
                  Filter Kelas
                </label>
                <select
                  id="admin-class-filter"
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value as SchoolClass | 'ALL')}
                  className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d]"
                >
                  <option value="ALL">Semua Kelas ({records.length})</option>
                  {SCHOOL_CLASSES.map((cls) => (
                    <option key={cls} value={cls}>
                      Kelas {cls}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama siswa, wali murid, atau kelas..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d]"
                />
              </div>
            </div>
          </section>

          {/* Interactive Charts Section */}
          {!previewPdfMode && (
            <div className="print:hidden">
              <ServiceCharts records={filteredRecords} />
            </div>
          )}

          {/* Formal School PDF Report (shown when preview toggled AND always during @media print) */}
          <SchoolFormalReportPrint
            records={filteredRecords}
            classFilter={classFilter}
            isPreviewMode={previewPdfMode}
          />

          {/* Reset Pengisian Wali Murid Panel */}
          {!previewPdfMode && (
            <section className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 lg:p-8 print:hidden">
              <div className="pb-4 border-b border-stone-200">
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
                  Kelola Pengisian Ulang
                </p>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-stone-900 mt-0.5">
                  Reset Pengisian Wali Murid Tertentu
                </h3>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                  Pilih kelas dan nama siswa apabila wali murid yang bersangkutan ingin mengisi ulang. Data isian sebelumnya akan terhapus otomatis dari database Firestore.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 items-end">
                <div>
                  <label
                    htmlFor="reset-class-select"
                    className="block text-xs font-medium text-stone-700 mb-1.5"
                  >
                    1. Pilih Kelas
                  </label>
                  <select
                    id="reset-class-select"
                    value={resetClass}
                    onChange={(e) => {
                      setResetClass(e.target.value as SchoolClass | '');
                      setResetStudentNo('');
                      setConfirmResetKey(null);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d]"
                  >
                    <option value="">-- Pilih Kelas --</option>
                    {SCHOOL_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reset-student-select"
                    className="block text-xs font-medium text-stone-700 mb-1.5"
                  >
                    2. Pilih Nama Siswa
                  </label>
                  <select
                    id="reset-student-select"
                    disabled={!resetClass}
                    value={resetStudentNo === '' ? '' : String(resetStudentNo)}
                    onChange={(e) => {
                      setResetStudentNo(e.target.value ? Number(e.target.value) : '');
                      setConfirmResetKey(null);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-55"
                  >
                    <option value="">-- Pilih Siswa --</option>
                    {resetClassStudents.map((s) => {
                      const hasFilled = submittedStudentNos.has(s.no);
                      return (
                        <option key={s.no} value={s.no}>
                          {String(s.no).padStart(3, '0')} · {s.name}{' '}
                          {hasFilled ? '(Sudah Mengisi)' : '(Belum Mengisi)'}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  {(() => {
                    const selectedResetStudent =
                      resetStudentNo !== ''
                        ? STUDENTS.find((s) => s.no === resetStudentNo)
                        : null;
                    const quickKey = selectedResetStudent
                      ? `quick_${selectedResetStudent.no}`
                      : null;

                    if (selectedResetStudent && quickKey && confirmResetKey === quickKey) {
                      return (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={resettingKey === quickKey}
                            onClick={() =>
                              handleConfirmReset(
                                selectedResetStudent.no,
                                selectedResetStudent.name,
                                selectedResetStudent.className
                              )
                            }
                            className="flex-1 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                          >
                            {resettingKey === quickKey
                              ? 'Mereset...'
                              : 'Konfirmasi Reset & Hapus'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmResetKey(null)}
                            className="px-3 py-2.5 text-xs font-medium text-stone-600 hover:text-stone-900 cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      );
                    }

                    return (
                      <button
                        type="button"
                        disabled={!selectedResetStudent}
                        onClick={() => quickKey && setConfirmResetKey(quickKey)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 disabled:opacity-45 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4 shrink-0" />
                        <span>Reset Ulang Siswa</span>
                      </button>
                    );
                  })()}
                </div>
              </div>

              {resetNotice && (
                <div
                  role="status"
                  className="mt-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#14532d] shrink-0 mt-0.5" />
                  <span>{resetNotice}</span>
                </div>
              )}
            </section>
          )}

          {/* Individual Parent Responses List */}
          {!previewPdfMode && (
            <section className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 lg:p-8 print:hidden">
              <h3 className="font-display text-lg sm:text-xl font-semibold text-stone-900 pb-4 border-b border-stone-200">
                Rincian Tanggapan &amp; Masukan Wali Murid
              </h3>

              {loading ? (
                <p className="py-8 text-sm text-stone-500 text-center">
                  Memuat data tanggapan dari Cloud Firestore...
                </p>
              ) : filteredRecords.length === 0 ? (
                <p className="py-8 text-sm text-stone-500 text-center">
                  Belum ada tanggapan pada filter yang dipilih.
                </p>
              ) : (
                <div className="divide-y divide-stone-200">
                  {filteredRecords.map((rec) => (
                    <div key={rec.id} className="py-5 first:pt-4 last:pb-0 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-stone-900">
                            {rec.waliMuridHeader}
                          </p>
                          <p className="text-xs text-stone-500 mt-0.5">
                            No. {String(rec.studentNo).padStart(3, '0')} · Kelas {rec.studentClass}
                            {rec.parentName ? ` · Pengisi: ${rec.parentName}` : ''}
                          </p>
                        </div>

                        {confirmResetKey === rec.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={resettingKey === rec.id}
                              onClick={() =>
                                handleConfirmReset(
                                  rec.studentNo,
                                  rec.studentName,
                                  rec.studentClass,
                                  rec.id
                                )
                              }
                              className="px-3 py-1.5 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-md cursor-pointer"
                            >
                              {resettingKey === rec.id
                                ? 'Mereset...'
                                : 'Konfirmasi Reset & Hapus'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmResetKey(null)}
                              className="px-2 py-1 text-xs text-stone-600 hover:text-stone-900 cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmResetKey(rec.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-md transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Reset Ulang</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-stone-700">
                        <div className="bg-stone-50 border border-stone-200 rounded-lg p-3.5 space-y-1">
                          <p className="font-semibold text-stone-900">
                            01. Pelayanan Administrasi &amp; TU
                          </p>
                          <p>
                            Pelayanan: <strong>{rec.admin_q1_pelayananMemuaskan}</strong> · Info:{' '}
                            <strong>{rec.admin_q2_informasiJelas}</strong> · Admin TU:{' '}
                            <strong>{rec.admin_q3_administrasiMemuaskan}</strong> · Keamanan:{' '}
                            <strong>{rec.admin_q4_keamananBaik}</strong> · Ramah:{' '}
                            <strong>{rec.admin_q5_stafRamah}</strong>
                          </p>
                          <p className="text-stone-600 pt-1">
                            Saran &amp; Kritik: {rec.admin_q6_saranKritik || '—'}
                          </p>
                        </div>
                        <div className="bg-stone-50 border border-stone-200 rounded-lg p-3.5 space-y-1">
                          <p className="font-semibold text-stone-900">
                            02. Proses Belajar Mengajar (KBM)
                          </p>
                          <p>
                            Puas KBM: <strong>{rec.kbm_q1_puasPbm}</strong> · WA Walas Aktif:{' '}
                            <strong>{rec.kbm_q2_waliKelasWaAktif}</strong> · Jam Kosong:{' '}
                            <strong>{rec.kbm_q4_seringJamKosong}</strong> · Guru Jelas:{' '}
                            <strong>{rec.kbm_q6_guruJelasMateri}</strong>
                          </p>
                          {rec.kbm_q3_kelasJikaTidakAktif && (
                            <p>
                              WA tidak aktif di kelas: <strong>{rec.kbm_q3_kelasJikaTidakAktif}</strong>
                            </p>
                          )}
                          {rec.kbm_q5_mapelSeringKosong && (
                            <p>
                              Mapel sering kosong: <strong>{rec.kbm_q5_mapelSeringKosong}</strong>
                            </p>
                          )}
                          {rec.kbm_q7_namaGuruKurangJelas && (
                            <p>
                              Guru perlu kejelasan: <strong>{rec.kbm_q7_namaGuruKurangJelas}</strong>
                            </p>
                          )}
                          <p className="text-stone-600 pt-1">
                            Saran &amp; Kritik: {rec.kbm_q8_saranKritik || '—'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};
