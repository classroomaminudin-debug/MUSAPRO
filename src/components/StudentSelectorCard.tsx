import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Search, UserCheck } from 'lucide-react';
import {
  SCHOOL_CLASSES,
  STUDENTS,
  type SchoolClass,
  type StudentRecord,
} from '../data/students';
import { SURVEY_LIMITS } from '../types/survey';

interface StudentSelectorCardProps {
  selectedClass: SchoolClass | '';
  selectedStudent: StudentRecord | null;
  parentName: string;
  isEditing: boolean;
  checkingSubmissionStatus: boolean;
  alreadySubmitted: boolean;
  onSelectClass: (cls: SchoolClass) => void;
  onSelectStudent: (student: StudentRecord) => void;
  onChangeParentName: (value: string) => void;
}

export const StudentSelectorCard: React.FC<StudentSelectorCardProps> = ({
  selectedClass,
  selectedStudent,
  parentName,
  isEditing,
  checkingSubmissionStatus,
  alreadySubmitted,
  onSelectClass,
  onSelectStudent,
  onChangeParentName,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const classCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of STUDENTS) {
      counts[s.className] = (counts[s.className] ?? 0) + 1;
    }
    return counts;
  }, []);

  const studentsInClass = useMemo(() => {
    if (!selectedClass) return [];
    const list = STUDENTS.filter((s) => s.className === selectedClass);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        String(s.no).includes(q)
    );
  }, [selectedClass, searchQuery]);

  const handleClassClick = (cls: SchoolClass) => {
    if (isEditing) return;
    setSearchQuery('');
    onSelectClass(cls);
  };

  return (
    <section
      aria-labelledby="identitas-siswa-heading"
      className="bg-white border border-stone-200 rounded-xl p-4 sm:p-6 lg:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-2 pb-4 sm:pb-6 border-b border-stone-200">
        <div>
          <p className="text-[11px] sm:text-xs font-medium tracking-wider uppercase text-stone-500">
            Referensi Data Siswa
          </p>
          <h2
            id="identitas-siswa-heading"
            className="font-display text-lg sm:text-xl lg:text-2xl font-semibold text-stone-900 mt-0.5 sm:mt-1"
          >
            Identitas Wali Murid &amp; Siswa
          </h2>
        </div>
        <p className="text-xs text-stone-500 tabular-nums">
          Total {STUDENTS.length} siswa terdaftar · {SCHOOL_CLASSES.length} rombongan belajar
        </p>
      </div>

      {/* Step 1: Pilih Kelas */}
      <div className="pt-5 sm:pt-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <label className="text-xs sm:text-sm font-semibold text-stone-900">
            1. Pilih Kelas Putra/Putri <span className="text-red-600">*</span>
          </label>
          {isEditing && (
            <span className="text-xs text-stone-500">
              Identitas siswa terkunci saat mengubah tanggapan
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
          {SCHOOL_CLASSES.map((cls) => {
            const active = selectedClass === cls;
            return (
              <button
                key={cls}
                type="button"
                disabled={isEditing}
                onClick={() => handleClassClick(cls)}
                className={`text-left px-2.5 sm:px-3.5 py-2.5 sm:py-3 rounded-lg border transition-colors min-h-[44px] flex items-center justify-between gap-1.5 sm:gap-2 ${
                  isEditing ? 'opacity-65 cursor-not-allowed' : 'cursor-pointer'
                } ${
                  active
                    ? 'bg-[#14532d] text-white border-[#14532d]'
                    : 'bg-stone-50 text-stone-800 border-stone-200 hover:bg-stone-100 hover:border-stone-300'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate">
                  {cls}
                </span>
                <span
                  className={`text-[11px] sm:text-xs font-mono-tabular shrink-0 ${
                    active ? 'text-emerald-100' : 'text-stone-500'
                  }`}
                >
                  {classCounts[cls]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Pilih Siswa */}
      <div className="pt-5 sm:pt-6 mt-5 sm:mt-6 border-t border-stone-200">
        <label
          htmlFor="student-select"
          className="block text-xs sm:text-sm font-semibold text-stone-900 mb-3"
        >
          2. Pilih Nama Siswa <span className="text-red-600">*</span>{' '}
          <span className="font-normal text-stone-500">
            ({selectedClass ? `Kelas ${selectedClass}` : 'Pilih kelas terlebih dahulu'})
          </span>
        </label>

        {!selectedClass ? (
          <div className="rounded-lg border border-dashed border-stone-300 bg-stone-50/70 px-4 py-4 sm:py-5 text-xs sm:text-sm text-stone-500">
            Silakan pilih kelas pada langkah pertama di atas untuk menampilkan daftar nama siswa yang sesuai.
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  disabled={isEditing}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Cari nama atau no. urut di ${selectedClass}...`}
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-60"
                />
              </div>

              <select
                id="student-select"
                disabled={isEditing}
                value={selectedStudent ? String(selectedStudent.no) : ''}
                onChange={(e) => {
                  const num = Number(e.target.value);
                  const found = STUDENTS.find((s) => s.no === num);
                  if (found) onSelectStudent(found);
                }}
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-60"
              >
                <option value="">-- Pilih Nama Lengkap Siswa --</option>
                {studentsInClass.map((student) => (
                  <option key={student.no} value={student.no}>
                    {String(student.no).padStart(3, '0')} · {student.name} ({student.gender})
                  </option>
                ))}
              </select>
            </div>

            {!isEditing && (
              <div className="max-h-52 overflow-y-auto border border-stone-200 rounded-lg divide-y divide-stone-100">
                {studentsInClass.length === 0 ? (
                  <p className="px-4 py-3 text-xs sm:text-sm text-stone-500">
                    Tidak ada siswa yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  studentsInClass.map((student) => {
                    const isSelected = selectedStudent?.no === student.no;
                    return (
                      <button
                        key={student.no}
                        type="button"
                        onClick={() => onSelectStudent(student)}
                        className={`w-full min-h-[44px] px-3 sm:px-4 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50/90 text-[#14532d]'
                            : 'bg-white hover:bg-stone-50 text-stone-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                          <span className="text-xs font-mono-tabular text-stone-400 w-7 shrink-0">
                            {String(student.no).padStart(3, '0')}
                          </span>
                          <span className="text-xs sm:text-sm font-medium truncate">
                            {student.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-[11px] sm:text-xs text-stone-500">
                          <span>{student.gender}</span>
                          {isSelected && <Check className="w-4 h-4 text-[#14532d]" />}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Step 3: Header Wali Murid Dari */}
      {selectedStudent && (
        <div className="pt-5 sm:pt-6 mt-5 sm:mt-6 border-t border-stone-200">
          <div className="bg-[#f0efe9] border border-stone-200 rounded-xl p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <UserCheck className="w-5 h-5 text-[#14532d] mt-0.5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
                  Identitas Pengisi Formulir
                </p>
                <h3 className="font-display text-lg sm:text-xl lg:text-2xl font-semibold text-stone-900 mt-0.5 sm:mt-1 break-words">
                  Wali Murid dari {selectedStudent.name}
                </h3>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1.5 text-xs sm:text-sm text-stone-600">
                  <span className="font-mono-tabular">
                    No. {String(selectedStudent.no).padStart(3, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedStudent.gender}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-stone-800">
                    Kelas {selectedStudent.className}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-stone-300/70">
              <label
                htmlFor="parent-name-input"
                className="block text-xs font-medium text-stone-700 mb-1.5"
              >
                Nama Ayah / Bunda / Wali Pengisi (Opsional)
              </label>
              <input
                id="parent-name-input"
                type="text"
                disabled={alreadySubmitted}
                maxLength={SURVEY_LIMITS.MAX_PARENT_NAME}
                value={parentName}
                onChange={(e) => onChangeParentName(e.target.value)}
                placeholder="Contoh: Bapak Ahmad / Ibu Siti (boleh dikosongkan)"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-60"
              />
            </div>

            {checkingSubmissionStatus && (
              <p className="mt-3 text-xs text-stone-500">
                Memeriksa status pengisian siswa di database...
              </p>
            )}

            {!checkingSubmissionStatus && alreadySubmitted && (
              <div
                role="alert"
                className="mt-4 p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-950 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Formulir untuk siswa ini sudah pernah diisi.
                  </p>
                  <p className="text-amber-900 mt-0.5 leading-relaxed">
                    Wali Murid dari <strong>{selectedStudent.name}</strong> (Kelas {selectedStudent.className}) telah mengirimkan evaluasi sebelumnya. Setiap siswa hanya dapat mengisi formulir 1 kali.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
