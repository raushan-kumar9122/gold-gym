import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { fetchAdminAuthStatus } from '../../cms/cmsService';
import { LOGO_SRC } from '../../components/Header';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onBackToWebsite: () => void;
}

export function AdminLoginPage({ onLoginSuccess, onBackToWebsite }: AdminLoginPageProps) {
  const {
    isAuthenticatedAdmin,
    signInWithGoogleAdmin,
    requestEmailPassword,
    verifyEmailPassword,
  } = useCms();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [credentialEmail, setCredentialEmail] = useState('raushancomputer441@gmail.com');

  const [userId, setUserId] = useState('12345');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [expiresRemainingSec, setExpiresRemainingSec] = useState(0);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchAdminAuthStatus()
      .then((res) => {
        if (!active) return;
        setSmtpConfigured(res.smtpConfigured);
        if (res.credentialEmail) setCredentialEmail(res.credentialEmail);
        if (res.suggestedUserId) setUserId(res.suggestedUserId);
      })
      .catch(() => {
        if (active) setSmtpConfigured(false);
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isAuthenticatedAdmin) {
      onLoginSuccess();
    }
  }, [isAuthenticatedAdmin, onLoginSuccess]);

  // Countdown timers for password expiration & resend cooldown
  useEffect(() => {
    if (expiresRemainingSec <= 0 && cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setExpiresRemainingSec((s) => (s > 0 ? s - 1 : 0));
      setCooldownSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [expiresRemainingSec, cooldownSec]);

  const handleGoogleLogin = async () => {
    setError(null);
    setInfoMessage(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogleAdmin();
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google administrator sign-in failed.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleRequestPassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setInfoMessage(null);

    const trimmedId = userId.trim();
    if (!/^[a-zA-Z0-9_.\-@]{3,40}$/.test(trimmedId)) {
      setError('User ID must be 3–40 characters (letters, numbers, ., _, -, @).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestEmailPassword(trimmedId);
      setChallengeId(res.challengeId);
      setExpiresRemainingSec(res.expiresInSeconds);
      setCooldownSec(res.cooldownSeconds);
      setPassword('');
      setInfoMessage(
        `A fresh auto-generated password for "${trimmedId}" has been sent to ${res.recipientEmail}. Enter it below to unlock the Admin Panel.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send password to owner email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!challengeId) {
      setError('Please request an emailed password first.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter the auto-generated password sent to your email.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyEmailPassword(challengeId, userId.trim(), password.trim(), rememberMe);
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Incorrect emailed password.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(255,222,0,0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(255,222,0,0.12), transparent 45%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <button
          type="button"
          onClick={onBackToWebsite}
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#B8B8B8] hover:text-[#FFDE00] cursor-pointer transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Website
        </button>

        <div className="overflow-hidden rounded-[8px] border border-white/12 bg-[#141414] shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
          <div className="h-[3px] w-full bg-[#FFDE00]" />

          <div className="p-6 sm:p-8">
            {/* Brand Logo */}
            <div className="flex flex-col items-center text-center">
              <img
                src={LOGO_SRC}
                alt="Gold's Gym Official Logo"
                className="h-16 w-auto object-contain"
              />
              <h1 className="mt-4 font-heading text-xl font-black uppercase tracking-[0.06em] text-white">
                GOLD&apos;S GYM <span className="text-[#FFDE00]">DHANBAD</span>
              </h1>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#B8B8B8]">
                Protected Admin CMS Gate
              </p>
            </div>

            <div className="mt-6 space-y-5">
              {/* Primary Recommended: Authorized Owner Google Sign-In */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading || submitting}
                className="flex h-12 w-full items-center justify-center gap-3 rounded-[4px] bg-[#FFDE00] px-4 font-heading text-xs font-extrabold uppercase tracking-[0.12em] text-[#080808] transition-colors hover:bg-[#FFE83D] cursor-pointer disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                <span>Sign in with Authorized Google Account</span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="h-px w-full bg-white/10" />
                <span className="bg-[#141414] px-3 text-[11px] font-semibold uppercase tracking-widest text-white/40 whitespace-nowrap">
                  Or Email-Verified Access Code
                </span>
                <div className="h-px w-full bg-white/10" />
              </div>

              {checkingStatus ? (
                <div className="flex items-center justify-center py-6 text-xs text-[#B8B8B8]">
                  <Loader2 className="h-4 w-4 animate-spin mr-2 text-[#FFDE00]" />
                  Checking security &amp; email configuration...
                </div>
              ) : (
                <>
                  {/* Security Info Banner */}
                  <div className="rounded-[5px] border border-[#FFDE00]/30 bg-[#FFDE00]/5 p-3.5 text-xs leading-relaxed text-[#D0D0D0]">
                    <div className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#FFDE00]" />
                      <div>
                        <p className="font-bold text-white">
                          Auto-Generated Email Password Protection
                        </p>
                        <p className="mt-1 text-[#B8B8B8]">
                          Every login attempt automatically creates a fresh single-use password on
                          the server and emails it exclusively to{' '}
                          <span className="font-semibold text-[#FFDE00] break-all">
                            {credentialEmail}
                          </span>
                          . The Admin Panel stays locked until that emailed password is entered.
                        </p>
                      </div>
                    </div>
                  </div>

                  {!smtpConfigured && (
                    <div className="rounded-[5px] border border-amber-500/40 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100 space-y-2">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <div className="space-y-1.5">
                          <p className="font-bold uppercase tracking-wider text-amber-300">
                            SMTP Email Setup Required to Send Passwords
                          </p>
                          <p>
                            To send auto-generated passwords directly to{' '}
                            <strong className="text-white">{credentialEmail}</strong>, add these 2
                            secrets in your project&apos;s <strong>Settings → Secrets</strong>:
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-amber-200/95">
                            <li>
                              <code className="rounded bg-black/60 px-1 py-0.5 text-[#FFDE00]">
                                SMTP_USER
                              </code>{' '}
                              = Your Gmail address (e.g. <span className="text-white">{credentialEmail}</span>)
                            </li>
                            <li>
                              <code className="rounded bg-black/60 px-1 py-0.5 text-[#FFDE00]">
                                SMTP_PASS
                              </code>{' '}
                              = Your 16-character Gmail <strong>App Password</strong> (Google Account →
                              Security → 2-Step Verification → App passwords)
                            </li>
                          </ul>
                          <p className="text-amber-200/90 pt-0.5">
                            Meanwhile, you can click{' '}
                            <strong className="text-[#FFDE00]">
                              Sign in with Authorized Google Account
                            </strong>{' '}
                            above to open the Admin Panel immediately.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {!challengeId ? (
                    /* STEP 1: Enter or Create User ID & Send Auto-Generated Password to Email */
                    <form onSubmit={handleRequestPassword} className="space-y-4">
                      <div>
                        <label
                          htmlFor="admin-user-id"
                          className="block text-[11px] font-bold uppercase tracking-wider text-white/80"
                        >
                          Enter or Create User ID
                        </label>
                        <div className="relative mt-1.5">
                          <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                          <input
                            id="admin-user-id"
                            type="text"
                            autoComplete="username"
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            placeholder="e.g. 12345 or raushan_admin"
                            className="h-11 w-full rounded-[4px] border border-white/15 bg-[#080808] pl-10 pr-3.5 text-sm text-white placeholder:text-white/30 focus:border-[#FFDE00] focus:outline-none"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#8E8E8E]">
                          Password is generated automatically on the server and sent directly to{' '}
                          <span className="text-white/80">{credentialEmail}</span>.
                        </p>
                      </div>

                      {error && (
                        <p
                          role="alert"
                          className="rounded-[4px] border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300"
                        >
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting || googleLoading}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[4px] border border-[#FFDE00]/70 bg-[#1B1B1B] font-heading text-xs font-extrabold uppercase tracking-[0.12em] text-[#FFDE00] transition-colors hover:bg-[#FFDE00] hover:text-[#080808] cursor-pointer disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Mail className="h-4 w-4" />
                        )}
                        <span>Generate &amp; Send Password to Email</span>
                      </button>
                    </form>
                  ) : (
                    /* STEP 2: Enter Auto-Generated Password Sent to Email */
                    <form onSubmit={handleVerifyPassword} className="space-y-4">
                      {infoMessage && (
                        <div className="rounded-[4px] border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200 flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                          <span>{infoMessage}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between rounded-[4px] border border-white/10 bg-[#0C0C0C] px-3.5 py-2.5 text-xs">
                        <div>
                          <span className="text-[#8E8E8E]">User ID: </span>
                          <span className="font-bold text-white">{userId}</span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono text-[#FFDE00]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>
                            {expiresRemainingSec > 0
                              ? formatCountdown(expiresRemainingSec)
                              : 'Expired'}
                          </span>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="admin-emailed-password"
                          className="block text-[11px] font-bold uppercase tracking-wider text-white/80"
                        >
                          Enter Auto-Generated Password from Email
                        </label>
                        <div className="relative mt-1.5">
                          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                          <input
                            id="admin-emailed-password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="one-time-code"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="e.g. GGD-XXXX-XXXX-XXXX"
                            className="h-11 w-full rounded-[4px] border border-white/15 bg-[#080808] pl-10 pr-11 font-mono text-sm text-white placeholder:font-sans placeholder:text-white/30 focus:border-[#FFDE00] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-white/50 hover:text-[#FFDE00] cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <label className="flex items-center gap-2.5 text-xs text-[#B8B8B8] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded border-white/25 bg-[#080808] accent-[#FFDE00]"
                        />
                        <span>Keep secure session active longer (Remember Me)</span>
                      </label>

                      {error && (
                        <p
                          role="alert"
                          className="rounded-[4px] border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300"
                        >
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting || googleLoading || expiresRemainingSec === 0}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-[#FFDE00] font-heading text-xs font-extrabold uppercase tracking-[0.14em] text-[#080808] transition-colors hover:bg-[#FFE83D] cursor-pointer disabled:opacity-50"
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <KeyRound className="h-4 w-4" />
                        )}
                        <span>Verify Password &amp; Open Admin</span>
                      </button>

                      <div className="flex items-center justify-between pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setChallengeId(null);
                            setPassword('');
                            setError(null);
                            setInfoMessage(null);
                          }}
                          className="text-[#8E8E8E] hover:text-white cursor-pointer"
                        >
                          ← Change User ID
                        </button>
                        <button
                          type="button"
                          disabled={cooldownSec > 0 || submitting}
                          onClick={() => void handleRequestPassword()}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#FFDE00] hover:text-[#FFE83D] disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          {cooldownSec > 0
                            ? `Resend in ${cooldownSec}s`
                            : 'Generate New Password'}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
