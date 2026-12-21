import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Monitor,
  RefreshCw,
  Save,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import {
  fetchActiveSessionsApi,
  fetchAdminAuthStatus,
  revokeSessionApi,
  testAdminEmailDeliveryApi,
  type AuthStatusResponse,
} from '../../cms/cmsService';
import type { AdminSessionInfo } from '../../cms/types';

export function AdminProfileManager() {
  const {
    adminDisplayName,
    firebaseUser,
    isFirebaseAdmin,
    serverToken,
    serverSession,
    updateAdminDisplayName,
    signInWithGoogleAdmin,
    showToast,
  } = useCms();

  const [displayName, setDisplayName] = useState(adminDisplayName);
  const [savingName, setSavingName] = useState(false);

  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [sessions, setSessions] = useState<AdminSessionInfo[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [connectingCloud, setConnectingCloud] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  const loadSessions = useCallback(async () => {
    if (!serverToken) return;
    setLoadingSessions(true);
    try {
      const list = await fetchActiveSessionsApi(serverToken);
      setSessions(list);
    } catch {
      // Ignore if server session expired
    } finally {
      setLoadingSessions(false);
    }
  }, [serverToken]);

  useEffect(() => {
    void loadSessions();
    fetchAdminAuthStatus()
      .then(setAuthStatus)
      .catch(() => undefined);
  }, [loadSessions]);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSavingName(true);
    try {
      await updateAdminDisplayName(displayName.trim());
    } finally {
      setSavingName(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    if (!serverToken) return;
    try {
      await revokeSessionApi(serverToken, { sessionId });
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      showToast('info', 'Admin session revoked.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not revoke session.');
    }
  };

  const handleRevokeOtherSessions = async () => {
    if (!serverToken) return;
    try {
      await revokeSessionApi(serverToken, { revokeOthers: true });
      setSessions((prev) => prev.filter((s) => s.isCurrent));
      showToast('info', 'All other administrator sessions revoked.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not revoke other sessions.');
    }
  };

  const handleConnectGoogle = async () => {
    setConnectingCloud(true);
    try {
      await signInWithGoogleAdmin();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Google Admin sign-in failed.');
    } finally {
      setConnectingCloud(false);
    }
  };

  const handleTestEmail = async () => {
    if (!serverToken) {
      showToast('error', 'Active server session required to run email test.');
      return;
    }
    setTestingEmail(true);
    try {
      const msg = await testAdminEmailDeliveryApi(serverToken);
      showToast('success', msg);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Test email failed.');
    } finally {
      setTestingEmail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-black uppercase tracking-tight text-white">
          Admin Profile &amp; Email Security
        </h2>
        <p className="mt-1 text-sm text-[#B8B8B8]">
          Manage your administrator display name, monitor emailed dynamic password protection,
          review active sessions, and check Cloud Sync status.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile + Cloud Sync */}
        <div className="space-y-6">
          <form
            onSubmit={handleSaveName}
            className="rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
              <UserCheck className="h-4 w-4" />
              Administrator Identity
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Admin Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 rounded-[5px] border border-white/10 bg-[#1B1B1B] p-3.5 text-xs sm:grid-cols-2">
              <div>
                <span className="text-[#8E8E8E]">Admin User ID</span>
                <p className="mt-0.5 font-bold text-white">{serverSession?.userId || '12345'}</p>
              </div>
              <div>
                <span className="text-[#8E8E8E]">Auth Method</span>
                <p className="mt-0.5 font-bold uppercase text-[#FFDE00]">
                  {serverSession?.authMethod || (isFirebaseAdmin ? 'firebase' : 'session')}
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingName}
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {savingName ? 'Saving...' : 'Save Profile'}
            </button>
          </form>

          {/* Firebase Cloud Sync Card */}
          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-white">
                <Cloud className="h-4 w-4 text-[#FFDE00]" />
                Cloud Database Sync
              </div>
              {isFirebaseAdmin ? (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Connected
                </span>
              ) : (
                <span className="rounded bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                  Local Session Only
                </span>
              )}
            </div>

            {isFirebaseAdmin ? (
              <p className="text-xs leading-relaxed text-[#B8B8B8]">
                Connected as <strong className="text-white">{firebaseUser?.email}</strong>. All
                drafts, published pages, enquiries, revisions, and media records sync automatically
                to Firebase Firestore.
              </p>
            ) : (
              <>
                <p className="text-xs leading-relaxed text-[#B8B8B8]">
                  Sign in with your authorized administrator Google account to persist published
                  updates, view incoming leads, and store cloud revisions.
                </p>
                <button
                  type="button"
                  onClick={() => void handleConnectGoogle()}
                  disabled={connectingCloud}
                  className="inline-flex items-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer disabled:opacity-50"
                >
                  {connectingCloud ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  )}
                  Connect Cloud Sync (Google)
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Emailed Password Policy */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
              <KeyRound className="h-4 w-4" />
              Auto-Generated Email Passwords
            </div>
            {authStatus?.smtpConfigured ? (
              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> SMTP Active
              </span>
            ) : (
              <span className="rounded bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-300">
                SMTP Setup Pending
              </span>
            )}
          </div>

          <p className="text-xs leading-relaxed text-[#B8B8B8]">
            Static passwords and open registration are disabled. Whenever anyone requests Admin
            Panel access with a User ID, a unique cryptographically random password is generated on
            the server and emailed exclusively to the owner inbox below.
          </p>

          <div className="rounded-[5px] border border-[#FFDE00]/30 bg-[#1B1B1B] p-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#FFDE00]" />
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8E8E8E]">
                  Credential Delivery Inbox
                </span>
                <span className="text-sm font-bold text-white">
                  {authStatus?.credentialEmail || 'raushancomputer441@gmail.com'}
                </span>
              </div>
            </div>

            <ul className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-[#C8C8C8]">
              <li>• Fresh password auto-generated on every single login request</li>
              <li>• Single-use only (invalidated immediately after login)</li>
              <li>• 10-minute expiration window &amp; 5-attempt lockout protection</li>
              <li>• Salted scrypt hashing in server memory; never shown in browser responses</li>
            </ul>
          </div>

          {authStatus?.smtpConfigured ? (
            <button
              type="button"
              onClick={() => void handleTestEmail()}
              disabled={testingEmail || !serverToken}
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#FFDE00]/50 bg-[#FFDE00]/10 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#FFDE00] hover:bg-[#FFDE00]/20 cursor-pointer disabled:opacity-50"
            >
              {testingEmail ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Mail className="h-3.5 w-3.5" />
              )}
              Send Test Email to {authStatus.credentialEmail}
            </button>
          ) : (
            <div className="rounded-[5px] border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200 leading-relaxed">
              Configure <code className="text-[#FFDE00]">SMTP_USER</code> and{' '}
              <code className="text-[#FFDE00]">SMTP_PASS</code> (16-char Gmail App Password) in
              Settings → Secrets to activate outgoing credential emails to{' '}
              <strong>{authStatus?.credentialEmail || 'raushancomputer441@gmail.com'}</strong>.
            </div>
          )}
        </div>
      </div>

      {/* Active Sessions */}
      <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Monitor className="h-4 w-4 text-[#FFDE00]" />
            <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-white">
              Active Administrator Sessions
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {sessions.filter((s) => !s.isCurrent).length > 0 && (
              <button
                type="button"
                onClick={() => void handleRevokeOtherSessions()}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-red-300 hover:bg-red-500/20 cursor-pointer"
              >
                <LogOut className="h-3 w-3" />
                Revoke Others
              </button>
            )}
            <button
              type="button"
              onClick={() => void loadSessions()}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-1.5 text-[11px] font-bold uppercase text-white hover:border-[#FFDE00] cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${loadingSessions ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {sessions.length === 0 ? (
          <p className="text-xs text-[#8E8E8E]">No active server sessions found.</p>
        ) : (
          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[5px] border border-white/10 bg-[#1B1B1B] p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {s.displayName} ({s.userId})
                    </span>
                    {s.isCurrent && (
                      <span className="rounded bg-[#FFDE00]/15 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#FFDE00]">
                        Current Session
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-[#8E8E8E]">
                    Method: {s.authMethod} • Expires {new Date(s.expiresAt).toLocaleString()}
                    {s.userAgent ? ` • ${s.userAgent.slice(0, 64)}` : ''}
                  </p>
                </div>
                {!s.isCurrent && (
                  <button
                    type="button"
                    onClick={() => void handleRevokeSession(s.id)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-[11px] font-bold uppercase text-red-300 hover:bg-red-500/20 cursor-pointer"
                  >
                    <LogOut className="h-3 w-3" />
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
