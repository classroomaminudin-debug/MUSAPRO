import React, { useCallback, useEffect, useState } from 'react';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  collection,
  db,
  doc,
  getDoc,
  getDocs,
  googleProvider,
  handleFirestoreError,
  limit,
  onAuthStateChanged,
  orderBy,
  query,
  serverTimestamp,
  signInWithPopup,
  signOut,
  writeBatch,
  type User,
} from './firebase';
import { type SchoolClass, type StudentRecord } from './data/students';
import {
  INITIAL_SURVEY_ANSWERS,
  SURVEY_LIMITS,
  getSurveyCompletionStatus,
  sanitizeField,
  type SurveyAnswers,
  type SurveyResponseRecord,
} from './types/survey';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar, type ActiveView, type FormTab } from './components/TopBar';
import { StudentSelectorCard } from './components/StudentSelectorCard';
import { SurveyTabsForm } from './components/SurveyTabsForm';
import { AdminLoginPanel } from './components/AdminLoginPanel';
import { AdminDashboardView } from './components/AdminDashboardView';

const HERO_BANNER_PATH = '/src/assets/images/school_campus_banner_1796958541918.jpg';

function mapDocToRecord(
  id: string,
  data: Record<string, unknown>
): SurveyResponseRecord {
  const createdTs = data.createdAt as { toMillis?: () => number } | undefined;
  const updatedTs = data.updatedAt as { toMillis?: () => number } | undefined;
  return {
    id,
    submitterUid: String(data.submitterUid ?? ''),
    submitterEmail: String(data.submitterEmail ?? ''),
    studentNo: Number(data.studentNo ?? 0),
    studentName: String(data.studentName ?? ''),
    studentGender:
      data.studentGender === 'Laki-laki' ? 'Laki-laki' : 'Perempuan',
    studentClass: String(data.studentClass ?? '7 ABU BAKAR') as SchoolClass,
    waliMuridHeader: String(data.waliMuridHeader ?? ''),
    parentName: String(data.parentName ?? ''),
    admin_q1_pelayananMemuaskan:
      data.admin_q1_pelayananMemuaskan === 'Tidak' ? 'Tidak' : 'Ya',
    admin_q2_informasiJelas:
      data.admin_q2_informasiJelas === 'Tidak' ? 'Tidak' : 'Ya',
    admin_q3_administrasiMemuaskan:
      data.admin_q3_administrasiMemuaskan === 'Tidak' ? 'Tidak' : 'Ya',
    admin_q4_keamananBaik:
      data.admin_q4_keamananBaik === 'Tidak' ? 'Tidak' : 'Ya',
    admin_q5_stafRamah: data.admin_q5_stafRamah === 'Tidak' ? 'Tidak' : 'Ya',
    admin_q6_saranKritik: String(data.admin_q6_saranKritik ?? ''),
    kbm_q1_puasPbm: data.kbm_q1_puasPbm === 'Tidak' ? 'Tidak' : 'Ya',
    kbm_q2_waliKelasWaAktif:
      data.kbm_q2_waliKelasWaAktif === 'Tidak' ? 'Tidak' : 'Ya',
    kbm_q3_kelasJikaTidakAktif: String(data.kbm_q3_kelasJikaTidakAktif ?? ''),
    kbm_q4_seringJamKosong:
      data.kbm_q4_seringJamKosong === 'Ya' ? 'Ya' : 'Tidak',
    kbm_q5_mapelSeringKosong: String(data.kbm_q5_mapelSeringKosong ?? ''),
    kbm_q6_guruJelasMateri:
      data.kbm_q6_guruJelasMateri === 'Tidak' ? 'Tidak' : 'Ya',
    kbm_q7_namaGuruKurangJelas: String(data.kbm_q7_namaGuruKurangJelas ?? ''),
    kbm_q8_saranKritik: String(data.kbm_q8_saranKritik ?? ''),
    createdAtMillis: createdTs?.toMillis ? createdTs.toMillis() : 0,
    updatedAtMillis: updatedTs?.toMillis ? updatedTs.toMillis() : 0,
  };
}

function MainPortal() {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [firebaseAuthError, setFirebaseAuthError] = useState<string | null>(null);

  // Server-issued admin Bearer token kept strictly in JS memory
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>('form');
  const [activeTab, setActiveTab] = useState<FormTab>('admin');
  const [bannerError, setBannerError] = useState(false);

  const [selectedClass, setSelectedClass] = useState<SchoolClass | ''>('');
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(
    null
  );
  const [checkingSubmissionStatus, setCheckingSubmissionStatus] = useState(false);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [answers, setAnswers] = useState<SurveyAnswers>(INITIAL_SURVEY_ANSWERS);

  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<{
    waliHeader: string;
    className: string;
  } | null>(null);

  const [adminRecords, setAdminRecords] = useState<SurveyResponseRecord[]>([]);
  const [loadingAdminRecords, setLoadingAdminRecords] = useState(false);

  const isCorrectAdminEmail =
    Boolean(firebaseUser) &&
    firebaseUser?.email === ADMIN_EMAIL &&
    Boolean(firebaseUser?.emailVerified);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setFirebaseUser(currentUser);
      if (!currentUser) {
        setAdminRecords([]);
      }
    });
    return unsubscribe;
  }, []);

  const loadAdminRecords = useCallback(async () => {
    if (!adminToken || !isCorrectAdminEmail) return;
    setLoadingAdminRecords(true);
    const path = 'survey_responses';
    try {
      const q = query(
        collection(db, path),
        orderBy('createdAt', 'desc'),
        limit(500)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) =>
        mapDocToRecord(d.id, d.data() as Record<string, unknown>)
      );
      setAdminRecords(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoadingAdminRecords(false);
    }
  }, [adminToken, isCorrectAdminEmail]);

  useEffect(() => {
    if (activeView === 'admin' && adminToken && isCorrectAdminEmail) {
      loadAdminRecords();
    }
  }, [activeView, adminToken, isCorrectAdminEmail, loadAdminRecords]);

  const handleConnectFirestore = async () => {
    setFirebaseAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Admin Google Sign-In error:', err);
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/unauthorized-domain') {
        setFirebaseAuthError(
          `Domain "${window.location.hostname}" belum terdaftar di Firebase Console → Authentication → Settings → Authorized domains. Silakan tambahkan domain tersebut lalu coba hubungkan kembali.`
        );
      } else {
        setFirebaseAuthError(
          'Proses otorisasi Google dibatalkan atau terhalang popup. Silakan izinkan popup dan masuk dengan classroom.aminudin@gmail.com.'
        );
      }
    }
  };

  const handleDisconnectFirestore = async () => {
    await signOut(auth);
    setAdminRecords([]);
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
    setAdminToken(null);
    setAdminRecords([]);
    setActiveView('form');
  };

  const handleSelectClass = (cls: SchoolClass | '') => {
    setSelectedClass(cls);
    setSelectedStudent(null);
    setAlreadySubmitted(false);
    setCheckingSubmissionStatus(false);
    setSubmitSuccess(null);
    setValidationError(null);
  };

  const handleSelectStudent = async (student: StudentRecord | null) => {
    setSelectedStudent(student);
    setSubmitSuccess(null);
    setValidationError(null);
    setAlreadySubmitted(false);
    if (!student) {
      setCheckingSubmissionStatus(false);
      return;
    }
    if (answers.kbm_q2_waliKelasWaAktif === 'Tidak') {
      setAnswers((prev) => ({
        ...prev,
        kbm_q3_kelasJikaTidakAktif:
          prev.kbm_q3_kelasJikaTidakAktif || student.className,
      }));
    }

    const docId = `student_${student.no}`;
    const lockPath = `submitted_students/${docId}`;
    setCheckingSubmissionStatus(true);
    try {
      const snap = await getDoc(doc(db, 'submitted_students', docId));
      setAlreadySubmitted(snap.exists());
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, lockPath);
    } finally {
      setCheckingSubmissionStatus(false);
    }
  };

  const handleChangeTab = (nextTab: FormTab) => {
    if (nextTab === 'kbm') {
      const completion = getSurveyCompletionStatus(
        answers,
        Boolean(selectedStudent)
      );
      if (!completion.adminComplete) {
        setActiveTab('admin');
        setValidationError(
          `Tab 1 belum lengkap (${completion.adminAnsweredCount}/${completion.adminTotalRequired}). Mohon lengkapi seluruh pertanyaan nomor 1 sampai 6 pada Tab 1 (Pelayanan Administrasi) sebelum melanjutkan ke Tab 2.`
        );
        return;
      }
    }
    setValidationError(null);
    setActiveTab(nextTab);
  };

  const validateForm = (): string | null => {
    if (!selectedStudent) {
      return 'Silakan pilih kelas dan nama siswa pada panel Identitas Wali Murid di atas terlebih dahulu.';
    }
    if (alreadySubmitted) {
      return `Wali Murid dari ${selectedStudent.name} sudah pernah mengisi formulir ini sebelumnya. Setiap siswa hanya dapat mengisi 1 kali.`;
    }
    if (
      !answers.admin_q1_pelayananMemuaskan ||
      !answers.admin_q2_informasiJelas ||
      !answers.admin_q3_administrasiMemuaskan ||
      !answers.admin_q4_keamananBaik ||
      !answers.admin_q5_stafRamah
    ) {
      setActiveTab('admin');
      return 'Mohon lengkapi pertanyaan nomor 1 sampai 5 pada Tab 1 (Pelayanan Administrasi).';
    }
    if (!answers.admin_q6_saranKritik.trim()) {
      setActiveTab('admin');
      return 'Mohon isi saran dan kritik pada pertanyaan nomor 6 di Tab 1 (Pelayanan Administrasi).';
    }
    if (
      !answers.kbm_q1_puasPbm ||
      !answers.kbm_q2_waliKelasWaAktif ||
      !answers.kbm_q4_seringJamKosong ||
      !answers.kbm_q6_guruJelasMateri
    ) {
      setActiveTab('kbm');
      return 'Mohon lengkapi seluruh pertanyaan pilihan Ya/Tidak pada Tab 2 (Proses Belajar Mengajar).';
    }
    if (
      answers.kbm_q2_waliKelasWaAktif === 'Tidak' &&
      !answers.kbm_q3_kelasJikaTidakAktif.trim()
    ) {
      setActiveTab('kbm');
      return 'Mohon sebutkan kelas putra/putri Anda pada pertanyaan nomor 3 di Tab 2.';
    }
    if (
      answers.kbm_q4_seringJamKosong === 'Ya' &&
      !answers.kbm_q5_mapelSeringKosong.trim()
    ) {
      setActiveTab('kbm');
      return 'Mohon sebutkan mata pelajaran yang sering kosong pada pertanyaan nomor 5 di Tab 2.';
    }
    if (
      answers.kbm_q6_guruJelasMateri === 'Tidak' &&
      !answers.kbm_q7_namaGuruKurangJelas.trim()
    ) {
      setActiveTab('kbm');
      return 'Mohon sebutkan nama guru terkait pada pertanyaan nomor 7 di Tab 2.';
    }
    if (!answers.kbm_q8_saranKritik.trim()) {
      setActiveTab('kbm');
      return 'Mohon isi saran dan kritik pada pertanyaan nomor 8 di Tab 2 (Proses Belajar Mengajar).';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setSubmitSuccess(null);

    const errMsg = validateForm();
    if (errMsg || !selectedStudent) {
      setValidationError(errMsg);
      return;
    }

    setSubmitting(true);
    const docId = `student_${selectedStudent.no}`;
    const waliMuridHeader = `Wali Murid dari ${selectedStudent.name}`.slice(
      0,
      160
    );

    try {
      // Double-check lock document before atomic batch commit
      const existingLock = await getDoc(doc(db, 'submitted_students', docId));
      if (existingLock.exists()) {
        setAlreadySubmitted(true);
        setValidationError(
          `Wali Murid dari ${selectedStudent.name} sudah pernah mengisi formulir ini sebelumnya. Setiap siswa hanya dapat mengisi 1 kali.`
        );
        return;
      }

      const batch = writeBatch(db);
      const responseRef = doc(db, 'survey_responses', docId);
      const lockRef = doc(db, 'submitted_students', docId);

      batch.set(responseRef, {
        submitterUid: 'public_wali_murid',
        submitterEmail: '',
        studentNo: selectedStudent.no,
        studentName: selectedStudent.name,
        studentGender: selectedStudent.gender,
        studentClass: selectedStudent.className,
        waliMuridHeader,
        parentName: sanitizeField(
          answers.parentName,
          SURVEY_LIMITS.MAX_PARENT_NAME
        ),
        admin_q1_pelayananMemuaskan: answers.admin_q1_pelayananMemuaskan as
          | 'Ya'
          | 'Tidak',
        admin_q2_informasiJelas: answers.admin_q2_informasiJelas as
          | 'Ya'
          | 'Tidak',
        admin_q3_administrasiMemuaskan:
          answers.admin_q3_administrasiMemuaskan as 'Ya' | 'Tidak',
        admin_q4_keamananBaik: answers.admin_q4_keamananBaik as 'Ya' | 'Tidak',
        admin_q5_stafRamah: answers.admin_q5_stafRamah as 'Ya' | 'Tidak',
        admin_q6_saranKritik: sanitizeField(
          answers.admin_q6_saranKritik,
          SURVEY_LIMITS.MAX_SARAN_LENGTH
        ),
        kbm_q1_puasPbm: answers.kbm_q1_puasPbm as 'Ya' | 'Tidak',
        kbm_q2_waliKelasWaAktif: answers.kbm_q2_waliKelasWaAktif as
          | 'Ya'
          | 'Tidak',
        kbm_q3_kelasJikaTidakAktif:
          answers.kbm_q2_waliKelasWaAktif === 'Tidak'
            ? sanitizeField(
                answers.kbm_q3_kelasJikaTidakAktif,
                SURVEY_LIMITS.MAX_KELAS_TEXT
              )
            : '',
        kbm_q4_seringJamKosong: answers.kbm_q4_seringJamKosong as 'Ya' | 'Tidak',
        kbm_q5_mapelSeringKosong:
          answers.kbm_q4_seringJamKosong === 'Ya'
            ? sanitizeField(
                answers.kbm_q5_mapelSeringKosong,
                SURVEY_LIMITS.MAX_SHORT_TEXT
              )
            : '',
        kbm_q6_guruJelasMateri: answers.kbm_q6_guruJelasMateri as 'Ya' | 'Tidak',
        kbm_q7_namaGuruKurangJelas:
          answers.kbm_q6_guruJelasMateri === 'Tidak'
            ? sanitizeField(
                answers.kbm_q7_namaGuruKurangJelas,
                SURVEY_LIMITS.MAX_SHORT_TEXT
              )
            : '',
        kbm_q8_saranKritik: sanitizeField(
          answers.kbm_q8_saranKritik,
          SURVEY_LIMITS.MAX_SARAN_LENGTH
        ),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(lockRef, {
        studentNo: selectedStudent.no,
        studentClass: selectedStudent.className,
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      setSubmitSuccess({
        waliHeader: waliMuridHeader,
        className: selectedStudent.className,
      });
      setAnswers(INITIAL_SURVEY_ANSWERS);
      setSelectedStudent(null);
      setSelectedClass('');
      setAlreadySubmitted(false);
      setActiveTab('admin');
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      const msg = err instanceof Error ? err.message : '';
      if (
        code === 'permission-denied' ||
        code === 'already-exists' ||
        msg.includes('Missing or insufficient permissions')
      ) {
        // Re-check lock in case another device submitted simultaneously
        try {
          const recheck = await getDoc(doc(db, 'submitted_students', docId));
          if (recheck.exists()) {
            setAlreadySubmitted(true);
            setValidationError(
              `Wali Murid dari ${selectedStudent.name} sudah pernah mengisi formulir ini sebelumnya. Setiap siswa hanya dapat mengisi 1 kali.`
            );
            return;
          }
        } catch {
          // fall through to structured error handler
        }
      }
      handleFirestoreError(err, OperationType.WRITE, `survey_responses/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetStudent = async (studentNo: number, recordId?: string) => {
    const canonicalId = `student_${studentNo}`;
    const docPath = `survey_responses/${recordId || canonicalId}`;
    try {
      const batch = writeBatch(db);
      const responseIdsToDelete = new Set<string>();

      if (studentNo >= 1 && studentNo <= 217) {
        responseIdsToDelete.add(canonicalId);
        batch.delete(doc(db, 'submitted_students', canonicalId));
      }
      if (recordId) {
        responseIdsToDelete.add(recordId);
      }
      for (const rec of adminRecords) {
        if (rec.studentNo === studentNo) {
          responseIdsToDelete.add(rec.id);
        }
      }

      for (const respId of responseIdsToDelete) {
        batch.delete(doc(db, 'survey_responses', respId));
      }

      await batch.commit();
      setAdminRecords((prev) =>
        prev.filter((r) => r.studentNo !== studentNo && r.id !== recordId)
      );
      if (selectedStudent?.no === studentNo) {
        setAlreadySubmitted(false);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, docPath);
    }
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f7f6f2] text-stone-900 print:bg-white">
      <TopBar
        activeView={activeView}
        activeTab={activeTab}
        isAdminUnlocked={Boolean(adminToken)}
        onNavigateForm={(tab) => {
          setActiveView('form');
          if (tab) {
            handleChangeTab(tab);
          }
          if (selectedStudent) {
            void handleSelectStudent(selectedStudent);
          }
        }}
        onNavigateAdmin={() => setActiveView('admin')}
        onAdminLogout={handleAdminLogout}
      />

      {/* Institutional Hero Section (hidden during formal PDF print) */}
      <section className="max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-7 print:hidden">
        <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-stone-200 bg-[#14532d] min-h-[205px] sm:min-h-[260px] lg:min-h-[290px] flex flex-col justify-end">
          {!bannerError ? (
            <img
              src={HERO_BANNER_PATH}
              alt="Halaman sekolah SMP Muhammadiyah 1 Probolinggo"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#14532d] via-[#1b6338] to-[#0f3f22]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/55 to-stone-950/20" />

          <div className="relative z-10 p-5 sm:p-8 lg:p-10">
            <p className="text-[11px] sm:text-xs font-medium tracking-wider uppercase text-emerald-200">
              SMP Muhammadiyah 1 Probolinggo · Forum Wali Murid
            </p>
            <h1 className="font-display text-xl sm:text-3xl lg:text-4xl font-semibold text-white mt-1.5 sm:mt-2 max-w-2xl text-balance leading-snug sm:leading-tight">
              Evaluasi Pelayanan Sekolah &amp; Proses Belajar Mengajar
            </h1>
            <p className="text-xs sm:text-sm text-stone-200 mt-1.5 sm:mt-2 max-w-xl leading-relaxed">
              Masukan ayah dan bunda menjadi dasar peningkatan mutu layanan tata usaha, keamanan sekolah, serta kualitas pembelajaran. Seluruh kolom bertanda wajib harus dilengkapi (1 kali pengisian per siswa).
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5 sm:space-y-6 print:max-w-none print:px-0 print:py-0">
        {activeView === 'form' && (
          <>
            <StudentSelectorCard
              selectedClass={selectedClass}
              selectedStudent={selectedStudent}
              parentName={answers.parentName}
              isEditing={false}
              checkingSubmissionStatus={checkingSubmissionStatus}
              alreadySubmitted={alreadySubmitted}
              onSelectClass={handleSelectClass}
              onSelectStudent={handleSelectStudent}
              onChangeParentName={(val) =>
                setAnswers((prev) => ({ ...prev, parentName: val }))
              }
            />

            <SurveyTabsForm
              activeTab={activeTab}
              onChangeTab={handleChangeTab}
              selectedStudent={selectedStudent}
              answers={answers}
              onChangeAnswers={(updater) => {
                setValidationError(null);
                setAnswers(updater);
              }}
              submitting={submitting}
              isEditing={false}
              alreadySubmitted={alreadySubmitted}
              checkingSubmissionStatus={checkingSubmissionStatus}
              validationError={validationError}
              submitSuccess={submitSuccess}
              onCancelEdit={() => {}}
              onSubmit={handleSubmit}
            />
          </>
        )}

        {activeView === 'admin' && !adminToken && (
          <AdminLoginPanel
            onSuccess={(token) => setAdminToken(token)}
            onCancel={() => setActiveView('form')}
          />
        )}

        {activeView === 'admin' && adminToken && (
          <AdminDashboardView
            records={adminRecords}
            loading={loadingAdminRecords}
            firebaseUser={firebaseUser}
            firebaseAuthError={firebaseAuthError}
            onConnectFirestore={handleConnectFirestore}
            onDisconnectFirestore={handleDisconnectFirestore}
            onRefresh={loadAdminRecords}
            onResetStudent={handleResetStudent}
          />
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3 text-xs text-stone-500">
          <p>
            SMP Muhammadiyah 1 Probolinggo · Formulir Evaluasi Pelayanan Wali Murid
          </p>
          <p>
            1 kali pengisian per siswa · Tersimpan aman di Cloud Firestore
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainPortal />
    </ErrorBoundary>
  );
}
