import { useState, type FormEvent } from 'react';
import {
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { Link } from 'react-router-dom';
import { auth, isFirebaseConfigured } from '../../lib/firebase';
import { trackEvent } from '../../lib/analytics';
import { HeroSparkles, LotusIcon } from '../Icons';

interface DeskLoginProps {
  authError?: string;
}

function MailIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="3" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}

function LockIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function GoogleIcon({ className = 'w-[18px] h-[18px]' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.58-5.15 3.58-8.83z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.94-2.91l-3.87-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.1c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function CheckDot({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 border border-white/20 backdrop-blur-md px-3 py-1.5 text-[0.76rem] text-white/90">
      <span className="w-1.5 h-1.5 rounded-full bg-gold-light" aria-hidden="true" />
      {label}
    </span>
  );
}

function formatAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Auth settings yet.';
    default:
      return 'Sign-in failed. Please check your connection and Firebase settings.';
  }
}

export function DeskLogin({ authError }: DeskLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleEmailSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!auth) return;
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      trackEvent('staff_login', { method: 'email' });
    } catch (err) {
      const code = (err as { code?: string }).code ?? '';
      setError(formatAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!auth) return;
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      trackEvent('staff_login', { method: 'google' });
    } catch (err) {
      const code = (err as { code?: string }).code ?? '';
      setError(formatAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!auth) return;
    const target = email.trim();
    if (!target) {
      setError('Enter your email address above first, then click Forgot password.');
      return;
    }
    setError('');
    setNotice('');
    try {
      await sendPasswordResetEmail(auth, target);
      setNotice('Password reset link sent to your email.');
    } catch (err) {
      const code = (err as { code?: string }).code ?? '';
      setError(formatAuthError(code));
    }
  };

  const activeError = error || authError;

  return (
    <main className="relative min-h-[100dvh] grid grid-cols-1 min-[900px]:grid-cols-12 bg-[#faf4fc] text-ink overflow-hidden">
      {/* Left Cinematic Visual Panel */}
      <div className="relative isolate min-[900px]:col-span-6 h-[30dvh] min-h-[220px] min-[900px]:h-auto min-[900px]:min-h-[100dvh] overflow-hidden bg-[#260630] flex flex-col justify-between p-5 min-[761px]:p-8 min-[1100px]:p-11">
        <img
          src="/studio.webp"
          alt="Makeup artist at Bella Beauty Salon"
          className="anim-portrait absolute inset-0 w-full h-full object-cover object-[50%_28%] z-[-2]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#210529e8] via-[#2c09367a] to-[#23062b55] z-[-1]"
        />

        {/* Floating brand pill */}
        <Link
          to="/"
          className="self-start inline-flex items-center rounded-2xl bg-paper/95 backdrop-blur-md px-3.5 py-2 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] transition-transform duration-300 hover:scale-[1.03]"
        >
          <img
            src="/logo.png"
            alt="Bella Beauty home"
            className="h-[34px] min-[761px]:h-[42px] w-auto object-contain"
          />
        </Link>

        {/* Bottom editorial highlights on desktop */}
        <div className="hidden min-[900px]:block anim-rise max-w-[460px]">
          <p className="inline-flex items-center gap-2 text-[0.72rem] uppercase tracking-[0.2em] text-[#f4dcab] font-bold">
            <span className="w-6 h-px bg-gold-light" aria-hidden="true" />
            Bella Beauty Staff Portal
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.5rem,3.8vw,3.6rem)] leading-[1.02] text-white">
            Manage every visit,{' '}
            <em className="text-[#f6dfa8] italic">effortlessly.</em>
          </h2>
          <p className="mt-3 text-[0.95rem] leading-[1.6] text-white/80">
            Track daily appointments, customer memberships, visit histories and instant bills from one calm workspace.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <CheckDot label="Appointments" />
            <CheckDot label="Memberships" />
            <CheckDot label="Instant Billing" />
          </div>
        </div>
      </div>

      {/* Right Sign-In Card Column */}
      <section className="relative isolate min-[900px]:col-span-6 flex flex-col items-center justify-center px-5 py-8 min-[761px]:px-10 min-[761px]:py-12">
        {/* Soft ambient orbs */}
        <div
          aria-hidden="true"
          className="anim-hero-orb-a pointer-events-none absolute -right-24 top-[10%] w-[280px] h-[280px] rounded-full bg-[#e9c8f4]/45 blur-3xl z-[-1]"
        />
        <div
          aria-hidden="true"
          className="anim-hero-orb-b pointer-events-none absolute -left-16 bottom-[8%] w-[240px] h-[240px] rounded-full bg-[#efd6a8]/35 blur-3xl z-[-1]"
        />

        <div className="anim-desk-enter w-full max-w-[430px] rounded-[28px] bg-paper/92 backdrop-blur-xl border border-[#e7d8ee] p-6 min-[640px]:p-9 shadow-[0_26px_64px_-22px_rgba(54,24,63,0.2)]">
          {/* Header badge */}
          <div className="flex items-center justify-between gap-3">
            <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#f5e7fa] to-[#fcf2e2] border border-gold/30 text-purple grid place-items-center shrink-0">
              <LotusIcon className="w-7 h-5" />
            </span>
            {isFirebaseConfigured ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[0.7rem] uppercase tracking-[0.15em] font-bold text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Staff Portal
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fbf2e2] border border-gold/30 px-3 py-1 text-[0.7rem] uppercase tracking-[0.15em] font-bold text-gold-dark">
                <span className="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true" />
                Setup Required
              </span>
            )}
          </div>

          <h1 className="relative inline-block mt-5 text-[2.9rem] min-[640px]:text-[3.5rem] leading-[0.98] text-heading">
            Salon <em className="anim-hero-shimmer text-purple-em italic pr-1">desk</em>
            <HeroSparkles className="anim-twinkle absolute w-[0.42em] -right-[0.38em] -top-[0.12em] text-gold pointer-events-none" />
          </h1>
          <p className="mt-2 text-[0.95rem] text-purple-muted">
            {isFirebaseConfigured
              ? 'Sign in with your authorized staff account'
              : 'Connect Firebase to enable secure staff sign-in'}
          </p>

          {isFirebaseConfigured ? (
            <form onSubmit={handleEmailSignIn} className="mt-6 space-y-4">
              <label className="block text-[0.86rem] font-medium text-[#4a3250]">
                Email address
                <span className="relative block mt-1.5">
                  <MailIcon className="w-[18px] h-[18px] text-purple-soft/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="staff@bellabeauty.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="field-input pl-11 py-3 rounded-2xl border-[#e3d2e8] bg-white"
                  />
                </span>
              </label>

              <label className="block text-[0.86rem] font-medium text-[#4a3250]">
                <span className="flex items-center justify-between gap-2">
                  <span>Password</span>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[0.78rem] font-normal text-purple hover:underline underline-offset-4"
                  >
                    Forgot password?
                  </button>
                </span>
                <span className="relative block mt-1.5">
                  <LockIcon className="w-[18px] h-[18px] text-purple-soft/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field-input pl-11 py-3 rounded-2xl border-[#e3d2e8] bg-white"
                  />
                </span>
              </label>

              {activeError && (
                <p
                  role="alert"
                  className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[0.84rem] text-rose-700"
                >
                  {activeError}
                </p>
              )}

              {notice && (
                <p
                  role="status"
                  className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[0.84rem] text-emerald-700"
                >
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary hero-cta-sheen w-full min-h-[50px] text-[0.95rem] font-medium shadow-[0_12px_28px_-10px_rgba(105,5,140,0.45)] disabled:opacity-60"
              >
                {submitting ? 'Signing in...' : 'Sign in to Salon desk'}
              </button>

              <div className="flex items-center gap-3 text-[0.76rem] text-purple-soft">
                <span className="h-px flex-1 bg-[#e8dced]" aria-hidden="true" />
                <span>or</span>
                <span className="h-px flex-1 bg-[#e8dced]" aria-hidden="true" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full bg-white hover:bg-[#faf5fc] border border-[#decce4] text-[#3a2142] text-[0.92rem] font-medium transition-colors disabled:opacity-60"
              >
                <GoogleIcon />
                Continue with Google
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-[#fbf2e2] border border-gold/35 px-4 py-4 text-[0.88rem] leading-[1.6] text-[#5e3d0f]">
                <p className="font-semibold text-[#472c07]">Firebase configuration pending</p>
                <p className="mt-1">
                  Add your Firebase Spark-plan credentials to <code className="text-[0.82rem]">.env</code> (see <code className="text-[0.82rem]">FIREBASE_SETUP.md</code>) and redeploy to activate live staff authentication and cloud database sync.
                </p>
              </div>
              <button
                type="button"
                disabled
                className="btn-primary w-full min-h-[50px] text-[0.95rem] font-medium opacity-50 cursor-not-allowed"
              >
                Sign in unavailable until configured
              </button>
            </div>
          )}

          {/* Back to salon link */}
          <div className="mt-5 pt-4 border-t border-[#efe4f1] flex items-center justify-between text-[0.88rem]">
            <Link
              to="/"
              className="group inline-flex items-center gap-1.5 text-purple font-medium hover:underline underline-offset-4"
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-1"
              >
                ←
              </span>
              Back to salon
            </Link>
            <span className="text-[0.78rem] text-purple-soft">Srirangam, Trichy</span>
          </div>
        </div>
      </section>
    </main>
  );
}
