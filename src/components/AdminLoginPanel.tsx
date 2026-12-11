import React, { useEffect, useState } from 'react';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';

interface AdminLoginPanelProps {
  onSuccess: (token: string) => void;
  onCancel: () => void;
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown> | null> {
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export const AdminLoginPanel: React.FC<AdminLoginPanelProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [mode, setMode] = useState<'loading' | 'env' | 'claimed' | 'unclaimed'>(
    'loading'
  );
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status', { cache: 'no-store' })
      .then(async (res) => {
        const data = await parseJsonSafe(res);
        if (!active) return;
        if (data?.mode === 'env' || data?.mode === 'claimed') {
          setMode(data.mode);
        } else if (data?.mode === 'unclaimed') {
          setMode('unclaimed');
        } else {
          setMode('env');
        }
      })
      .catch(() => {
        if (active) {
          setMode('env');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = passcode.trim();
    if (!trimmed) {
      setError('Mohon masukkan sandi admin.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = await parseJsonSafe(res);
      if (!data) {
        setError(
          `Endpoint verifikasi admin belum merespons JSON (HTTP ${res.status}). Pastikan file /api/admin sudah terpasang dan deploy ulang di Vercel.`
        );
        return;
      }
      if (res.status === 412) {
        setMode('unclaimed');
        setError('Sandi admin belum diaktivasi. Silakan atur sandi terlebih dahulu.');
        return;
      }
      if (!res.ok || typeof data.token !== 'string') {
        setError(
          typeof data.error === 'string' ? data.error : 'Sandi admin tidak sesuai.'
        );
        return;
      }
      onSuccess(data.token);
    } catch {
      setError('Gagal terhubung ke server verifikasi admin. Periksa koneksi internet Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = passcode.trim();
    if (trimmed.length < 6) {
      setError('Sandi admin minimal 6 karakter.');
      return;
    }
    if (trimmed !== confirmPasscode.trim()) {
      setError('Konfirmasi sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ passcode: trimmed }),
      });
      const data = await parseJsonSafe(res);
      if (!data) {
        setError(
          `Endpoint aktivasi admin belum merespons JSON (HTTP ${res.status}). Pastikan deploy Vercel menyertakan folder /api.`
        );
        return;
      }
      if (res.status === 409) {
        setMode('env');
        setError('Sandi admin sudah aktif. Silakan masuk menggunakan sandi admin.');
        return;
      }
      if (!res.ok || typeof data.token !== 'string') {
        setError(
          typeof data.error === 'string' ? data.error : 'Gagal mengaktifkan sandi admin.'
        );
        return;
      }
      onSuccess(data.token);
    } catch {
      setError('Gagal terhubung ke server verifikasi admin.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto bg-white border border-stone-200 rounded-xl p-5 sm:p-8">
      <div className="flex items-start gap-3 pb-4 sm:pb-5 border-b border-stone-200">
        <div className="w-10 h-10 rounded-lg bg-[#14532d]/10 text-[#14532d] flex items-center justify-center shrink-0">
          {mode === 'unclaimed' ? (
            <KeyRound className="w-5 h-5" />
          ) : (
            <Lock className="w-5 h-5" />
          )}
        </div>
        <div>
          <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-stone-500">
            Akses Terbatas Pengelola Sekolah
          </p>
          <h2 className="font-display text-lg sm:text-2xl font-semibold text-stone-900 mt-0.5">
            {mode === 'unclaimed'
              ? 'Aktivasi Sandi Admin Pertama Kali'
              : 'Login Panel Admin Sekolah'}
          </h2>
        </div>
      </div>

      {mode === 'loading' ? (
        <div className="py-10 text-center text-sm text-stone-500">
          Memeriksa status autentikasi admin...
        </div>
      ) : mode === 'unclaimed' ? (
        <form onSubmit={handleClaim} className="pt-6 space-y-4">
          <p className="text-sm text-stone-600 leading-relaxed">
            Variabel lingkungan <span className="font-mono-tabular text-xs bg-stone-100 px-1.5 py-0.5 rounded">ADMIN_PASSCODE</span> belum diatur di server/Vercel. Silakan tambahkan di Vercel Project Settings → Environment Variables agar permanen, atau aktifkan sandi sesi di bawah ini.
          </p>

          <div>
            <label
              htmlFor="claim-passcode"
              className="block text-sm font-medium text-stone-800 mb-1.5"
            >
              Sandi Admin
            </label>
            <div className="relative">
              <input
                id="claim-passcode"
                type={showPasscode ? 'text' : 'password'}
                autoComplete="new-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Masukkan sandi admin sekolah..."
                className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d]"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((v) => !v)}
                aria-label={showPasscode ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="claim-confirm"
              className="block text-sm font-medium text-stone-800 mb-1.5"
            >
              Konfirmasi Sandi Admin
            </label>
            <input
              id="claim-confirm"
              type={showPasscode ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPasscode}
              onChange={(e) => setConfirmPasscode(e.target.value)}
              placeholder="Ulangi sandi admin..."
              className="w-full px-3.5 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d]"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors text-center cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#14532d] hover:bg-[#0f3f22] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{submitting ? 'Menyimpan...' : 'Aktifkan & Masuk'}</span>
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleLogin} className="pt-6 space-y-4">
          <p className="text-sm text-stone-600 leading-relaxed">
            Masukkan sandi admin sekolah untuk membuka grafik evaluasi Pelayanan TU, Proses KBM, rekapitulasi tanggapan, dan cetak laporan PDF resmi.
          </p>

          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-sm font-medium text-stone-800 mb-1.5"
            >
              Sandi Admin
            </label>
            <div className="relative">
              <input
                id="admin-passcode"
                type={showPasscode ? 'text' : 'password'}
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Masukkan sandi admin..."
                className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-stone-50 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#14532d]/25 focus:border-[#14532d]"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((v) => !v)}
                aria-label={showPasscode ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors text-center cursor-pointer"
            >
              Kembali ke Formulir
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#14532d] hover:bg-[#0f3f22] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Memverifikasi...' : 'Masuk Panel Admin'}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
