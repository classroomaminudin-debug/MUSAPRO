import React, { useMemo } from 'react';
import { AlertCircle, ChevronDown, UserCheck } from 'lucide-react';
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
  onSelectClass: (cls: SchoolClass | '') => void;
  onSelectStudent: (student: StudentRecord | null) => void;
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
  const classCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of STUDENTS) {
      counts[s.className] = (counts[s.className] ?? 0) + 1;
    }
    return counts;
  }, []);

  const studentsInClass = useMemo(() => {
    if (!selectedClass) return [];
    return STUDENTS.filter((s) => s.className === selectedClass);
  }, [selectedClass]);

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

      {/* Dropdown Kelas & Nama Siswa */}
      <div className="pt-5 sm:pt-6 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        <div>
          <label
            htmlFor="class-select"
            className="block text-xs sm:text-sm font-semibold text-stone-900 mb-2"
          >
            1. Pilih Kelas Putra/Putri <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <select
              id="class-select"
              disabled={isEditing}
              value={selectedClass}
              onChange={(e) => {
                const value = e.target.value as SchoolClass | '';
                onSelectClass(value);
              }}
              className="w-full min-h-[48px] appearance-none pl-3.5 pr-10 py-2.5 text-sm font-medium bg-gradient-to-b from-white to-stone-50 border border-stone-300 rounded-xl text-stone-900 shadow-[0_3px_0_0_#d6d3d1,0_4px_10px_-3px_rgba(28,25,23,0.08)] hover:border-stone-400 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] focus:shadow-[0_3px_0_0_#14532d,0_6px_14px_-3px_rgba(20,83,45,0.18)] disabled:opacity-60 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
            >
              <option value="">-- Pilih Kelas --</option>
              {SCHOOL_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  Kelas {cls} ({classCounts[cls]} siswa)
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-stone-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="student-select"
            className="block text-xs sm:text-sm font-semibold text-stone-900 mb-2"
          >
            2. Pilih Nama Siswa <span className="text-red-600">*</span>{' '}
            <span className="font-normal text-stone-500">
              {selectedClass ? `(Kelas ${selectedClass})` : ''}
            </span>
          </label>
          <div className="relative">
            <select
              id="student-select"
              disabled={isEditing || !selectedClass}
              value={selectedStudent ? String(selectedStudent.no) : ''}
              onChange={(e) => {
                const raw = e.target.value;
                if (!raw) {
                  onSelectStudent(null);
                  return;
                }
                const num = Number(raw);
                const found = STUDENTS.find((s) => s.no === num) ?? null;
                onSelectStudent(found);
              }}
              className="w-full min-h-[48px] appearance-none pl-3.5 pr-10 py-2.5 text-sm font-medium bg-gradient-to-b from-white to-stone-50 border border-stone-300 rounded-xl text-stone-900 shadow-[0_3px_0_0_#d6d3d1,0_4px_10px_-3px_rgba(28,25,23,0.08)] hover:border-stone-400 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] focus:shadow-[0_3px_0_0_#14532d,0_6px_14px_-3px_rgba(20,83,45,0.18)] disabled:opacity-55 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-150 cursor-pointer"
            >
              <option value="">
                {selectedClass
                  ? '-- Pilih Nama Lengkap Siswa --'
                  : '-- Pilih Kelas Terlebih Dahulu --'}
              </option>
              {studentsInClass.map((student) => (
                <option key={student.no} value={student.no}>
                  {String(student.no).padStart(3, '0')} · {student.name} ({student.gender})
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 text-stone-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {isEditing && (
        <p className="mt-3 text-xs text-stone-500">
          Identitas siswa terkunci saat mengubah tanggapan.
        </p>
      )}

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
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d] disabled:opacity-60"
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
