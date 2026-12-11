import React, { useMemo } from 'react';
import { SCHOOL_CLASSES, STUDENTS } from '../data/students';
import type { SurveyResponseRecord } from '../types/survey';

export interface IndicatorStat {
  key: string;
  label: string;
  shortLabel: string;
  yesCount: number;
  noCount: number;
  yesPct: number;
  noPct: number;
  positiveWhenYes: boolean;
}

export interface ClassParticipationStat {
  className: string;
  responses: number;
  totalStudents: number;
  pct: number;
}

export function computeSurveyAnalytics(records: SurveyResponseRecord[]) {
  const countYesNo = (
    fn: (r: SurveyResponseRecord) => 'Ya' | 'Tidak'
  ): { yesCount: number; noCount: number; yesPct: number; noPct: number } => {
    let yesCount = 0;
    let noCount = 0;
    for (const r of records) {
      if (fn(r) === 'Ya') yesCount++;
      else noCount++;
    }
    const total = yesCount + noCount;
    return {
      yesCount,
      noCount,
      yesPct: total > 0 ? Math.round((yesCount / total) * 100) : 0,
      noPct: total > 0 ? Math.round((noCount / total) * 100) : 0,
    };
  };

  const tuStats: IndicatorStat[] = [
    {
      key: 'admin_q1',
      label: '1. Pelayanan sekolah secara umum memuaskan',
      shortLabel: 'Pelayanan Umum',
      positiveWhenYes: true,
      ...countYesNo((r) => r.admin_q1_pelayananMemuaskan),
    },
    {
      key: 'admin_q2',
      label: '2. Informasi terkait sekolah sudah jelas',
      shortLabel: 'Kejelasan Informasi',
      positiveWhenYes: true,
      ...countYesNo((r) => r.admin_q2_informasiJelas),
    },
    {
      key: 'admin_q3',
      label: '3. Pelayanan administrasi TU sekolah memuaskan',
      shortLabel: 'Administrasi TU',
      positiveWhenYes: true,
      ...countYesNo((r) => r.admin_q3_administrasiMemuaskan),
    },
    {
      key: 'admin_q4',
      label: '4. Keamanan lingkungan sekolah sudah baik',
      shortLabel: 'Keamanan Sekolah',
      positiveWhenYes: true,
      ...countYesNo((r) => r.admin_q4_keamananBaik),
    },
    {
      key: 'admin_q5',
      label: '5. Satpam dan staf TU ramah dalam melayani',
      shortLabel: 'Keramahan Satpam & TU',
      positiveWhenYes: true,
      ...countYesNo((r) => r.admin_q5_stafRamah),
    },
  ];

  const kbmStats: IndicatorStat[] = [
    {
      key: 'kbm_q1',
      label: '1. Kepuasan terhadap proses belajar mengajar (KBM)',
      shortLabel: 'Kepuasan KBM',
      positiveWhenYes: true,
      ...countYesNo((r) => r.kbm_q1_puasPbm),
    },
    {
      key: 'kbm_q2',
      label: '2. Informasi wali kelas di grup WA kelas sangat aktif',
      shortLabel: 'Keaktifan WA Walas',
      positiveWhenYes: true,
      ...countYesNo((r) => r.kbm_q2_waliKelasWaAktif),
    },
    {
      key: 'kbm_q4',
      label: '4. Terjadi banyak jam kosong di kelas',
      shortLabel: 'Kejadian Jam Kosong',
      positiveWhenYes: false,
      ...countYesNo((r) => r.kbm_q4_seringJamKosong),
    },
    {
      key: 'kbm_q6',
      label: '6. Guru jelas dalam menyampaikan materi pelajaran',
      shortLabel: 'Kejelasan Materi Guru',
      positiveWhenYes: true,
      ...countYesNo((r) => r.kbm_q6_guruJelasMateri),
    },
  ];

  const classStats: ClassParticipationStat[] = SCHOOL_CLASSES.map((cls) => {
    const totalStudents = STUDENTS.filter((s) => s.className === cls).length;
    const responses = records.filter((r) => r.studentClass === cls).length;
    return {
      className: cls,
      responses,
      totalStudents,
      pct: totalStudents > 0 ? Math.round((responses / totalStudents) * 100) : 0,
    };
  });

  const avgTuSatisfaction =
    tuStats.length > 0
      ? Math.round(
          tuStats.reduce((sum, item) => sum + item.yesPct, 0) / tuStats.length
        )
      : 0;

  const avgKbmPositive =
    kbmStats.length > 0
      ? Math.round(
          kbmStats.reduce(
            (sum, item) =>
              sum + (item.positiveWhenYes ? item.yesPct : item.noPct),
            0
          ) / kbmStats.length
        )
      : 0;

  return { tuStats, kbmStats, classStats, avgTuSatisfaction, avgKbmPositive };
}

interface ChartBarListProps {
  title: string;
  subtitle: string;
  items: IndicatorStat[];
  totalResponses: number;
}

const ChartBarList: React.FC<ChartBarListProps> = ({
  title,
  subtitle,
  items,
  totalResponses,
}) => {
  return (
    <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6">
      <div className="pb-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
        <div>
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
            {subtitle}
          </p>
          <h3 className="font-display text-base sm:text-xl font-semibold text-stone-900 mt-0.5">
            {title}
          </h3>
        </div>
        <div className="flex items-center gap-4 text-xs text-stone-600 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#14532d]" aria-hidden="true" />
            <span>Kondisi Baik</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#b91c1c]" aria-hidden="true" />
            <span>Perlu Evaluasi</span>
          </span>
        </div>
      </div>

      {totalResponses === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">
          Belum ada data untuk ditampilkan pada grafik.
        </p>
      ) : (
        <div className="mt-5 space-y-5">
          {items.map((item) => {
            const goodCount = item.positiveWhenYes ? item.yesCount : item.noCount;
            const badCount = item.positiveWhenYes ? item.noCount : item.yesCount;
            const goodPct = item.positiveWhenYes ? item.yesPct : item.noPct;
            const badPct = item.positiveWhenYes ? item.noPct : item.yesPct;
            const goodLabel = item.positiveWhenYes ? 'Ya' : 'Tidak';
            const badLabel = item.positiveWhenYes ? 'Tidak' : 'Ya';

            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 text-xs sm:text-sm">
                  <span className="font-medium text-stone-900">{item.label}</span>
                  <span className="font-mono-tabular text-xs text-stone-600 shrink-0">
                    {goodLabel}: {goodCount} ({goodPct}%) · {badLabel}: {badCount} ({badPct}%)
                  </span>
                </div>

                <div
                  className="h-6 w-full rounded-md overflow-hidden bg-stone-100 border border-stone-200 flex"
                  role="img"
                  aria-label={`${item.shortLabel}: ${goodLabel} ${goodPct} persen, ${badLabel} ${badPct} persen`}
                >
                  {goodPct > 0 && (
                    <div
                      style={{ width: `${goodPct}%` }}
                      className="h-full bg-[#14532d] flex items-center justify-start px-2 text-[11px] font-mono-tabular font-medium text-white overflow-hidden whitespace-nowrap"
                    >
                      {goodPct >= 14 ? `${goodPct}%` : ''}
                    </div>
                  )}
                  {badPct > 0 && (
                    <div
                      style={{ width: `${badPct}%` }}
                      className="h-full bg-[#b91c1c] flex items-center justify-end px-2 text-[11px] font-mono-tabular font-medium text-white overflow-hidden whitespace-nowrap"
                    >
                      {badPct >= 14 ? `${badPct}%` : ''}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ServiceChartsProps {
  records: SurveyResponseRecord[];
}

export const ServiceCharts: React.FC<ServiceChartsProps> = ({ records }) => {
  const analytics = useMemo(() => computeSurveyAnalytics(records), [records]);
  const maxClassResponses = Math.max(
    1,
    ...analytics.classStats.map((c) => c.responses)
  );

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
            Total Responden
          </p>
          <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-stone-900 mt-1">
            {records.length}
          </p>
          <p className="text-xs text-stone-500 mt-1 tabular-nums">
            Dari {STUDENTS.length} siswa aktif
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
            Indeks Positif Pelayanan TU
          </p>
          <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#14532d] mt-1">
            {analytics.avgTuSatisfaction}%
          </p>
          <p className="text-xs text-stone-500 mt-1">
            Rata-rata 5 indikator administrasi
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
            Indeks Kondusif Proses KBM
          </p>
          <p className="font-mono-tabular text-2xl sm:text-3xl font-semibold text-[#14532d] mt-1">
            {analytics.avgKbmPositive}%
          </p>
          <p className="text-xs text-stone-500 mt-1">
            Rata-rata 4 indikator pembelajaran
          </p>
        </div>
      </div>

      {/* Dual Charts: Pelayanan TU & Proses KBM */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartBarList
          subtitle="Grafik 01 · Tab Administrasi"
          title="Pelayanan Administrasi & Tata Usaha"
          items={analytics.tuStats}
          totalResponses={records.length}
        />

        <ChartBarList
          subtitle="Grafik 02 · Tab Pembelajaran"
          title="Proses Belajar Mengajar (KBM)"
          items={analytics.kbmStats}
          totalResponses={records.length}
        />
      </div>

      {/* Class Participation Vertical Bar Chart */}
      <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6">
        <div className="pb-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <div>
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
              Grafik 03 · Sebaran Kelas
            </p>
            <h3 className="font-display text-base sm:text-xl font-semibold text-stone-900 mt-0.5">
              Partisipasi Pengisian Wali Murid per Kelas
            </h3>
          </div>
          <p className="text-xs text-stone-500">
            Jumlah pengisi dibanding total siswa tiap rombongan belajar
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 items-end">
          {analytics.classStats.map((cls) => {
            const barHeightPct =
              records.length > 0
                ? Math.max(6, Math.round((cls.responses / maxClassResponses) * 100))
                : 0;
            return (
              <div
                key={cls.className}
                className="flex flex-col items-center text-center"
              >
                <span className="text-xs font-mono-tabular font-semibold text-stone-900 mb-1.5">
                  {cls.responses}
                </span>
                <div className="w-full h-32 bg-stone-100 border border-stone-200 rounded-lg flex items-end p-1">
                  {cls.responses > 0 && (
                    <div
                      style={{ height: `${barHeightPct}%` }}
                      className="w-full bg-[#14532d] rounded-sm transition-all"
                      title={`${cls.className}: ${cls.responses} dari ${cls.totalStudents} siswa (${cls.pct}%)`}
                    />
                  )}
                </div>
                <span className="text-[11px] font-semibold text-stone-800 mt-2 leading-tight">
                  {cls.className}
                </span>
                <span className="text-[11px] font-mono-tabular text-stone-500">
                  {cls.responses}/{cls.totalStudents} ({cls.pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
