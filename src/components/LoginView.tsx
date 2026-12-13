import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Sparkles, User } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { AFFILIATIONS, MENTORS } from '../data/mentors';
import { AuthUser, MenteeStage } from '../types';
import { MentorAvatar } from './MentorAvatar';

interface LoginViewProps {
  onAuthSuccess: (user: AuthUser) => void;
}

interface StoredLocalAccount {
  id: string;
  name: string;
  email: string;
  stage: MenteeStage;
  passwordDigest: string;
}

const ACCOUNTS_STORAGE_KEY = 'practive_accounts_v1';

const MENTEE_STAGES: MenteeStage[] = [
  'Mahasiswa Komunikasi',
  'Fresh Graduate',
  'Praktisi Junior',
];

async function digestPassword(password: string, email: string): Promise<string> {
  const input = `${email.toLowerCase()}::${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback when SubtleCrypto is unavailable
  let acc = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    acc ^= input.charCodeAt(i);
    acc = Math.imul(acc, 16777619);
  }
  return (acc >>> 0).toString(16);
}

function loadLocalAccounts(): StoredLocalAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: StoredLocalAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors
  }
}

function deriveNameFromEmail(email: string): string {
  const localPart = email.split('@')[0] || 'Mentee PRactive';
  const words = localPart
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'Mentee PRactive';
  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export function LoginView({ onAuthSuccess }: LoginViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [stage, setStage] = useState<MenteeStage>('Mahasiswa Komunikasi');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = email.trim().toLowerCase();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!isValidEmail) {
      setErrorMsg('Masukkan format email yang valid.');
      return;
    }
    if (!password) {
      setErrorMsg('Masukkan kata sandi terlebih dahulu.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setErrorMsg('Tuliskan nama lengkap Anda (minimal 2 karakter).');
        return;
      }
      if (password.length < 8) {
        setErrorMsg('Kata sandi minimal 8 karakter.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const accounts = loadLocalAccounts();
      const digest = await digestPassword(password, trimmedEmail);

      if (mode === 'register') {
        const alreadyExists = accounts.some((acc) => acc.email === trimmedEmail);
        if (alreadyExists) {
          setErrorMsg('Email tersebut sudah terdaftar di perangkat ini. Silakan gunakan tab Masuk.');
          return;
        }

        const newAccount: StoredLocalAccount = {
          id: `usr-${Date.now()}`,
          name: name.trim(),
          email: trimmedEmail,
          stage,
          passwordDigest: digest,
        };
        saveLocalAccounts([...accounts, newAccount]);
        onAuthSuccess({
          id: newAccount.id,
          name: newAccount.name,
          email: newAccount.email,
          stage: newAccount.stage,
          role: 'member',
        });
        return;
      }

      // Login mode: match saved local account or create local session seamlessly
      const existing = accounts.find((acc) => acc.email === trimmedEmail);
      if (existing) {
        if (existing.passwordDigest !== digest) {
          setErrorMsg('Kata sandi tidak sesuai untuk email tersebut.');
          return;
        }
        onAuthSuccess({
          id: existing.id,
          name: existing.name,
          email: existing.email,
          stage: existing.stage,
          role: 'member',
        });
        return;
      }

      const quickAccount: StoredLocalAccount = {
        id: `usr-${Date.now()}`,
        name: deriveNameFromEmail(trimmedEmail),
        email: trimmedEmail,
        stage: 'Mahasiswa Komunikasi',
        passwordDigest: digest,
      };
      saveLocalAccounts([...accounts, quickAccount]);
      onAuthSuccess({
        id: quickAccount.id,
        name: quickAccount.name,
        email: quickAccount.email,
        stage: quickAccount.stage,
        role: 'member',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestLogin = () => {
    setErrorMsg('');
    onAuthSuccess({
      id: 'guest-preview',
      name: 'Safina Arrahmah',
      email: 'tamu@practive.id',
      stage: 'Mahasiswa Komunikasi',
      role: 'guest',
    });
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#C6B7E2] text-[#1E102E]">
      {/* Compact Top Bar */}
      <header className="border-b border-[#E6B44C]/25 bg-[#3B1C5A]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-bold tracking-tight text-[#E6B44C]">
              PRactive
            </span>
            <span className="hidden sm:inline text-xs text-[#F6F1E8]/75">
              · Temukan mentor Kehumasan mu
            </span>
          </div>
          <span className="rounded-md bg-[#E6B44C]/15 border border-[#E6B44C]/35 px-3 py-1 text-xs font-medium text-[#E6B44C] whitespace-nowrap shrink-0">
            {MENTORS.length} Praktisi · {AFFILIATIONS.length} Asosiasi
          </span>
        </div>
      </header>

      {/* Main Auth Split Container */}
      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Editorial Showcase Panel */}
          <section className="lg:col-span-6 flex flex-col justify-between rounded-2xl bg-[#3B1C5A] p-7 sm:p-10 text-[#F6F1E8]">
            <div>
              <p className="text-xs font-semibold text-[#E6B44C]">
                Platform Mentoring Kehumasan Indonesia
              </p>
              <h1 className="mt-3 font-display text-[clamp(1.85rem,3.4vw,2.75rem)] font-bold leading-[1.15] tracking-tight text-[#F6F1E8] [text-wrap:balance]">
                Masuk untuk konsultasi <span className="text-[#E6B44C]">1-on-1</span> bersama praktisi PR.
              </h1>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#F6F1E8]/85">
                Dirancang khusus bagi mahasiswa komunikasi, fresh graduate, dan praktisi junior untuk membedah studi kasus kehumasan nyata bersama mentor berpengalaman.
              </p>

              <ul className="mt-7 space-y-3.5 text-sm text-[#F6F1E8]/90">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E6B44C]" aria-hidden="true" />
                  <span>
                    Eksplorasi <strong className="text-[#E6B44C]">{MENTORS.length} praktisi</strong> dari 12 jalur spesialisasi dan {AFFILIATIONS.length} asosiasi (PERHUMAS, APPRI, PRSI, IABC, IPRA, FORHUMAS BUMN, BAKOHUMAS, ISKI).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E6B44C]" aria-hidden="true" />
                  <span>
                    Booking jadwal <strong className="text-[#E6B44C]">Online / Offline</strong> lengkap dengan kolom persiapan brief kasus sebelum konsultasi.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#E6B44C]" aria-hidden="true" />
                  <span>
                    Terima <strong className="text-[#E6B44C]">Session Summary</strong> langsung dari praktisi serta berikan penilaian pasca-sesi.
                  </span>
                </li>
              </ul>
            </div>

            {/* Portrait Strip */}
            <div className="mt-8 border-t border-[#F6F1E8]/15 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex -space-x-3">
                {MENTORS.slice(0, 5).map((mentor) => (
                  <div
                    key={mentor.id}
                    className="rounded-full ring-2 ring-[#3B1C5A]"
                  >
                    <MentorAvatar mentor={mentor} size="sm" />
                  </div>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-[#E6B44C]">
                Terhubung dengan mentor dari Jakarta, Bandung, Surabaya, Medan, Makassar, hingga Bali.
              </p>
            </div>
          </section>

          {/* Right Authentication Card */}
          <section className="lg:col-span-6 flex flex-col justify-center rounded-2xl border border-[#3B1C5A]/15 bg-[#F6F1E8] p-7 sm:p-10 shadow-sm">
            {/* Mode Switcher */}
            <div className="flex rounded-xl bg-[#C6B7E2]/45 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                  mode === 'login'
                    ? 'bg-[#3B1C5A] text-[#E6B44C] shadow-xs'
                    : 'text-[#1E102E] hover:bg-white/60'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg('');
                }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-colors ${
                  mode === 'register'
                    ? 'bg-[#3B1C5A] text-[#E6B44C] shadow-xs'
                    : 'text-[#1E102E] hover:bg-white/60'
                }`}
              >
                Daftar Akun
              </button>
            </div>

            <div className="mt-6">
              <h2 className="font-display text-2xl font-bold text-[#1E102E]">
                {mode === 'login' ? 'Selamat datang kembali' : 'Buat akun mentee PRactive'}
              </h2>
              <p className="mt-1 text-sm text-[#5A4B6C]">
                {mode === 'login'
                  ? 'Masuk untuk mengakses direktori praktisi, jadwal sesi, dan rangkuman konsultasi Anda.'
                  : 'Lengkapi data singkat untuk menyimpan jadwal sesi dan menerima rangkuman dari praktisi.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold text-[#1E102E]"
                    >
                      Nama Lengkap
                    </label>
                    <div className="mt-1.5 relative">
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A4B6C]"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Contoh: Safina Arrahmah"
                        className="w-full rounded-lg border border-[#3B1C5A]/20 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-stage"
                      className="block text-xs font-semibold text-[#1E102E]"
                    >
                      Status / Tahap Karier
                    </label>
                    <select
                      id="auth-stage"
                      value={stage}
                      onChange={(e) => setStage(e.target.value as MenteeStage)}
                      className="mt-1.5 w-full rounded-lg border border-[#3B1C5A]/20 bg-white px-3.5 py-2.5 text-sm text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                    >
                      {MENTEE_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-[#1E102E]"
                >
                  Email
                </label>
                <div className="mt-1.5 relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A4B6C]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-lg border border-[#3B1C5A]/20 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-[#1E102E]"
                >
                  Kata Sandi
                </label>
                <div className="mt-1.5 relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A4B6C]"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'register' ? 8 : 1}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
                    className="w-full rounded-lg border border-[#3B1C5A]/20 bg-white pl-10 pr-10 py-2.5 text-sm text-[#1E102E] focus:border-[#3B1C5A] focus:outline-none focus:ring-2 focus:ring-[#3B1C5A]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#5A4B6C] hover:text-[#3B1C5A]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#3B1C5A] px-5 py-3 text-sm font-semibold text-[#E6B44C] hover:bg-[#2C1444] disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1C5A] focus-visible:ring-offset-2"
              >
                {isSubmitting
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Masuk ke PRactive'
                    : 'Daftar & Masuk'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            {/* Quick Guest Preview Option */}
            <div className="mt-6 border-t border-[#3B1C5A]/15 pt-5">
              <p className="text-xs text-[#5A4B6C] text-center">
                Ingin langsung mencoba fitur eksplorasi, booking, dan summary tanpa mendaftar?
              </p>
              <button
                type="button"
                onClick={handleGuestLogin}
                disabled={isSubmitting}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#3B1C5A]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#3B1C5A] hover:bg-[#C6B7E2]/35 disabled:opacity-60 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#3B1C5A]" aria-hidden="true" />
                Masuk Cepat sebagai Tamu (Preview)
              </button>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-[#E6B44C]/25 bg-[#3B1C5A] py-4 text-center text-xs text-[#F6F1E8]/75">
        PRactive · Mentoring Kehumasan Indonesia
      </footer>
    </div>
  );
}
