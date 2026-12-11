import React, { useMemo } from 'react';
import type { SchoolClass } from '../data/students';
import type { SurveyResponseRecord } from '../types/survey';
import { computeSurveyAnalytics } from './ServiceCharts';

interface SchoolFormalReportPrintProps {
  records: SurveyResponseRecord[];
  classFilter: SchoolClass | 'ALL';
  isPreviewMode: boolean;
}

export const SchoolFormalReportPrint: React.FC<
  SchoolFormalReportPrintProps
> = ({ records, classFilter, isPreviewMode }) => {
  const analytics = useMemo(() => computeSurveyAnalytics(records), [records]);

  const emptySubjects = useMemo(
    () =>
      records
        .filter(
          (r) =>
            r.kbm_q4_seringJamKosong === 'Ya' &&
            r.kbm_q5_mapelSeringKosong.trim().length > 0
        )
        .map((r) => ({
          studentClass: r.studentClass,
          subject: r.kbm_q5_mapelSeringKosong,
        })),
    [records]
  );

  const teacherNotes = useMemo(
    () =>
      records
        .filter(
          (r) =>
            r.kbm_q6_guruJelasMateri === 'Tidak' &&
            r.kbm_q7_namaGuruKurangJelas.trim().length > 0
        )
        .map((r) => ({
          studentClass: r.studentClass,
          teacher: r.kbm_q7_namaGuruKurangJelas,
        })),
    [records]
  );

  const printedDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const scopeLabel =
    classFilter === 'ALL' ? 'Seluruh Kelas (VII, VIII, IX)' : `Kelas ${classFilter}`;

  return (
    <div
      className={`${
        isPreviewMode
          ? 'block bg-white border border-stone-300 rounded-xl p-4 sm:p-8 lg:p-10 shadow-xs overflow-x-auto'
          : 'hidden print:block'
      } text-stone-950 font-sans`}
    >
      {/* KOP SURAT RESMI SEKOLAH */}
      <div className="text-center pb-3 border-b-[3px] border-stone-950">
        <p className="text-xs font-semibold uppercase tracking-widest text-stone-700">
          Majelis Pendidikan Dasar Menengah dan Pendidikan Nonformal
        </p>
        <p className="text-xs font-semibold uppercase tracking-widest text-stone-700 mt-0.5">
          Pimpinan Daerah Muhammadiyah Kota Probolinggo
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-950 mt-1">
          SMP MUHAMMADIYAH 1 PROBOLINGGO
        </h1>
        <p className="text-xs text-stone-700 mt-1">
          Laporan Resmi Evaluasi Pelayanan Sekolah &amp; Proses Belajar Mengajar oleh Wali Murid
        </p>
      </div>
      <div className="border-b border-stone-950 mt-0.5 mb-5" />

      {/* JUDUL & IDENTITAS LAPORAN */}
      <div className="text-center mb-5">
        <h2 className="font-display text-lg font-bold uppercase tracking-wide underline underline-offset-4">
          Laporan Hasil Survei Kepuasan Wali Murid
        </h2>
      </div>

      <table className="w-full text-xs mb-6 border-collapse">
        <tbody>
          <tr>
            <td className="py-1 w-44 font-semibold">Cakupan Data</td>
            <td className="py-1 w-4">:</td>
            <td className="py-1">{scopeLabel}</td>
            <td className="py-1 w-36 font-semibold">Tanggal Cetak</td>
            <td className="py-1 w-4">:</td>
            <td className="py-1">{printedDate}</td>
          </tr>
          <tr>
            <td className="py-1 font-semibold">Jumlah Responden</td>
            <td className="py-1">:</td>
            <td className="py-1 font-mono-tabular">
              {records.length} Wali Murid
            </td>
            <td className="py-1 font-semibold">Indeks Positif TU / KBM</td>
            <td className="py-1">:</td>
            <td className="py-1 font-mono-tabular">
              {analytics.avgTuSatisfaction}% / {analytics.avgKbmPositive}%
            </td>
          </tr>
        </tbody>
      </table>

      {/* BAGIAN I: PELAYANAN ADMINISTRASI & TU */}
      <div className="mb-6 print-break-inside-avoid">
        <h3 className="text-sm font-bold uppercase tracking-wide mb-2">
          I. Rekapitulasi Pelayanan Administrasi &amp; Tata Usaha (TU)
        </h3>
        <table className="w-full text-xs border border-stone-800 border-collapse">
          <thead>
            <tr className="bg-stone-100">
              <th className="border border-stone-800 px-2.5 py-2 text-center w-10">No</th>
              <th className="border border-stone-800 px-2.5 py-2 text-left">Indikator Pertanyaan</th>
              <th className="border border-stone-800 px-2.5 py-2 text-right w-24">Ya</th>
              <th className="border border-stone-800 px-2.5 py-2 text-right w-24">Tidak</th>
              <th className="border border-stone-800 px-2.5 py-2 text-left w-44">Visualisasi Capaian</th>
            </tr>
          </thead>
          <tbody>
            {analytics.tuStats.map((item, idx) => (
              <tr key={item.key}>
                <td className="border border-stone-800 px-2.5 py-2 text-center font-mono-tabular">
                  {idx + 1}
                </td>
                <td className="border border-stone-800 px-2.5 py-2">
                  {item.label.replace(/^\d+\.\s*/, '')}
                </td>
                <td className="border border-stone-800 px-2.5 py-2 text-right font-mono-tabular">
                  {item.yesCount} ({item.yesPct}%)
                </td>
                <td className="border border-stone-800 px-2.5 py-2 text-right font-mono-tabular">
                  {item.noCount} ({item.noPct}%)
                </td>
                <td className="border border-stone-800 px-2.5 py-2">
                  <div className="h-3 w-full bg-stone-200 flex overflow-hidden">
                    <div
                      style={{ width: `${item.yesPct}%` }}
                      className="h-full bg-[#14532d]"
                    />
                    <div
                      style={{ width: `${item.noPct}%` }}
                      className="h-full bg-[#b91c1c]"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* BAGIAN II: PROSES BELAJAR MENGAJAR (KBM) */}
      <div className="mb-6 print-break-inside-avoid">
        <h3 className="text-sm font-bold uppercase tracking-wide mb-2">
          II. Rekapitulasi Proses Belajar Mengajar (KBM)
        </h3>
        <table className="w-full text-xs border border-stone-800 border-collapse">
          <thead>
            <tr className="bg-stone-100">
              <th className="border border-stone-800 px-2.5 py-2 text-center w-10">No</th>
              <th className="border border-stone-800 px-2.5 py-2 text-left">Indikator Pertanyaan</th>
              <th className="border border-stone-800 px-2.5 py-2 text-right w-24">Ya</th>
              <th className="border border-stone-800 px-2.5 py-2 text-right w-24">Tidak</th>
              <th className="border border-stone-800 px-2.5 py-2 text-left w-44">Visualisasi Capaian</th>
            </tr>
          </thead>
          <tbody>
            {analytics.kbmStats.map((item, idx) => {
              const greenPct = item.positiveWhenYes ? item.yesPct : item.noPct;
              const redPct = item.positiveWhenYes ? item.noPct : item.yesPct;
              return (
                <tr key={item.key}>
                  <td className="border border-stone-800 px-2.5 py-2 text-center font-mono-tabular">
                    {idx + 1}
                  </td>
                  <td className="border border-stone-800 px-2.5 py-2">
                    {item.label.replace(/^\d+\.\s*/, '')}
                  </td>
                  <td className="border border-stone-800 px-2.5 py-2 text-right font-mono-tabular">
                    {item.yesCount} ({item.yesPct}%)
                  </td>
                  <td className="border border-stone-800 px-2.5 py-2 text-right font-mono-tabular">
                    {item.noCount} ({item.noPct}%)
                  </td>
                  <td className="border border-stone-800 px-2.5 py-2">
                    <div className="h-3 w-full bg-stone-200 flex overflow-hidden">
                      <div
                        style={{ width: `${greenPct}%` }}
                        className="h-full bg-[#14532d]"
                      />
                      <div
                        style={{ width: `${redPct}%` }}
                        className="h-full bg-[#b91c1c]"
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {(emptySubjects.length > 0 || teacherNotes.length > 0) && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="border border-stone-400 p-2.5">
              <p className="font-bold mb-1">Laporan Mata Pelajaran Sering Kosong:</p>
              {emptySubjects.length === 0 ? (
                <p className="text-stone-600">Tidak ada laporan.</p>
              ) : (
                <ul className="list-disc pl-4 space-y-0.5">
                  {emptySubjects.map((item, i) => (
                    <li key={i}>
                      <strong>{item.studentClass}:</strong> {item.subject}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border border-stone-400 p-2.5">
              <p className="font-bold mb-1">Catatan Kejelasan Penyampaian Guru:</p>
              {teacherNotes.length === 0 ? (
                <p className="text-stone-600">Tidak ada laporan.</p>
              ) : (
                <ul className="list-disc pl-4 space-y-0.5">
                  {teacherNotes.map((item, i) => (
                    <li key={i}>
                      <strong>{item.studentClass}:</strong> {item.teacher}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      {/* BAGIAN III: PARTISIPASI PER KELAS */}
      <div className="mb-6 print-break-inside-avoid">
        <h3 className="text-sm font-bold uppercase tracking-wide mb-2">
          III. Partisipasi Pengisian per Rombongan Belajar
        </h3>
        <table className="w-full text-xs border border-stone-800 border-collapse">
          <thead>
            <tr className="bg-stone-100">
              <th className="border border-stone-800 px-2.5 py-1.5 text-left">Kelas</th>
              <th className="border border-stone-800 px-2.5 py-1.5 text-right">Jumlah Siswa</th>
              <th className="border border-stone-800 px-2.5 py-1.5 text-right">Pengisi Masuk</th>
              <th className="border border-stone-800 px-2.5 py-1.5 text-right">Partisipasi</th>
            </tr>
          </thead>
          <tbody>
            {analytics.classStats.map((cls) => (
              <tr key={cls.className}>
                <td className="border border-stone-800 px-2.5 py-1.5 font-medium">
                  {cls.className}
                </td>
                <td className="border border-stone-800 px-2.5 py-1.5 text-right font-mono-tabular">
                  {cls.totalStudents}
                </td>
                <td className="border border-stone-800 px-2.5 py-1.5 text-right font-mono-tabular">
                  {cls.responses}
                </td>
                <td className="border border-stone-800 px-2.5 py-1.5 text-right font-mono-tabular">
                  {cls.pct}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* BAGIAN IV: LAMPIRAN SARAN & KRITIK */}
      <div className="mb-8">
        <h3 className="text-sm font-bold uppercase tracking-wide mb-2">
          IV. Ringkasan Saran &amp; Kritik Wali Murid
        </h3>
        {records.length === 0 ? (
          <p className="text-xs text-stone-600 border border-stone-400 p-3">
            Belum ada data saran atau kritik yang masuk.
          </p>
        ) : (
          <table className="w-full text-xs border border-stone-800 border-collapse">
            <thead>
              <tr className="bg-stone-100">
                <th className="border border-stone-800 px-2 py-1.5 text-center w-8">No</th>
                <th className="border border-stone-800 px-2 py-1.5 text-left w-44">Wali Murid / Kelas</th>
                <th className="border border-stone-800 px-2 py-1.5 text-left">Saran Pelayanan &amp; TU</th>
                <th className="border border-stone-800 px-2 py-1.5 text-left">Saran Pembelajaran (KBM)</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec, i) => (
                <tr key={rec.id} className="print-break-inside-avoid">
                  <td className="border border-stone-800 px-2 py-1.5 text-center font-mono-tabular align-top">
                    {i + 1}
                  </td>
                  <td className="border border-stone-800 px-2 py-1.5 align-top">
                    <div className="font-semibold">{rec.waliMuridHeader}</div>
                    <div className="text-[11px] text-stone-600">Kelas {rec.studentClass}</div>
                  </td>
                  <td className="border border-stone-800 px-2 py-1.5 align-top">
                    {rec.admin_q6_saranKritik || '—'}
                  </td>
                  <td className="border border-stone-800 px-2 py-1.5 align-top">
                    {rec.kbm_q8_saranKritik || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* BLOK TANDA TANGAN RESMI */}
      <div className="mt-10 grid grid-cols-2 gap-8 text-xs print-break-inside-avoid">
        <div className="text-center">
          <p>Mengetahui,</p>
          <p className="font-semibold mt-0.5">Kepala Tata Usaha / Layanan Sekolah</p>
          <div className="h-16" />
          <p className="font-semibold underline underline-offset-2">
            ( ........................................ )
          </p>
        </div>

        <div className="text-center">
          <p>Probolinggo, {printedDate}</p>
          <p className="font-semibold mt-0.5">Kepala SMP Muhammadiyah 1 Probolinggo</p>
          <div className="h-16" />
          <p className="font-semibold underline underline-offset-2">
            ( ........................................ )
          </p>
        </div>
      </div>
    </div>
  );
};
