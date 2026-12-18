import React, { useRef, useState } from 'react';
import {
  Activity,
  Download,
  History,
  RotateCcw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsRevision, CmsState } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

function isValidCmsBackup(obj: unknown): obj is CmsState {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Record<string, unknown>;
  const requiredKeys = [
    'site',
    'branding',
    'theme',
    'typography',
    'header',
    'footer',
    'contact',
    'seo',
    'services',
    'memberships',
    'gallery',
    'pages',
  ];
  return requiredKeys.every((k) => k in candidate && candidate[k] !== null);
}

export function BackupRestoreManager() {
  const {
    publishedCms,
    revisions,
    activityLogs,
    restoreRevision,
    restoreFullBackup,
    showToast,
  } = useCms();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingBackup, setPendingBackup] = useState<CmsState | null>(null);
  const [pendingRevision, setPendingRevision] = useState<CmsRevision | null>(null);
  const [busy, setBusy] = useState(false);

  const handleDownloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      brand: "Gold's Gym Dhanbad CMS Backup",
      version: 1,
      data: publishedCms,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `golds-gym-dhanbad-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Downloaded complete CMS JSON backup.');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { data?: unknown } | unknown;
      const candidate =
        parsed && typeof parsed === 'object' && 'data' in parsed
          ? (parsed as { data: unknown }).data
          : parsed;
      if (!isValidCmsBackup(candidate)) {
        showToast(
          'error',
          'Invalid backup file. Please upload a valid Gold\'s Gym Dhanbad CMS JSON backup.',
        );
        return;
      }
      setPendingBackup(candidate);
    } catch {
      showToast('error', 'Could not parse JSON backup file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmBackupRestore = async () => {
    if (!pendingBackup) return;
    setBusy(true);
    try {
      await restoreFullBackup(pendingBackup);
      setPendingBackup(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Backup restore failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRevisionRestore = async () => {
    if (!pendingRevision) return;
    setBusy(true);
    try {
      await restoreRevision(pendingRevision);
      setPendingRevision(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Revision restore failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-black uppercase tracking-tight text-white">
          Backup, Revisions &amp; Activity Logs
        </h2>
        <p className="mt-1 text-sm text-[#B8B8B8]">
          Export full JSON snapshots of your entire website, restore previous published revisions,
          and audit administrator activity.
        </p>
      </div>

      {/* Backup Export & Import */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6">
          <h3 className="font-heading text-base font-extrabold uppercase text-[#FFDE00]">
            Download Full Website Backup
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#B8B8B8]">
            Exports all published pages, sections, theme colors, typography, header/footer,
            services, memberships, gallery, contact info, and SEO settings into a portable JSON
            file.
          </p>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="mt-4 inline-flex items-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Download JSON Backup
          </button>
        </div>

        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6">
          <h3 className="font-heading text-base font-extrabold uppercase text-white">
            Restore From Backup File
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#B8B8B8]">
            Upload a previously exported Gold&apos;s Gym Dhanbad CMS JSON backup to restore all
            website sections and settings in one click.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex items-center gap-2 rounded-[4px] border border-white/20 bg-[#1E1E1E] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:border-[#FFDE00] cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#FFDE00]" />
            Select JSON Backup File
          </button>
        </div>
      </div>

      {/* Revision History & Activity Logs */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Revisions */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#FFDE00]" />
              <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-white">
                Published Revision History
              </h3>
            </div>
            <span className="text-xs text-[#8E8E8E]">{revisions.length} snapshots</span>
          </div>

          {revisions.length === 0 ? (
            <div className="rounded-[4px] border border-dashed border-white/15 py-10 text-center text-xs text-[#8E8E8E]">
              Published snapshots appear here automatically whenever you publish changes with Cloud
              Sync connected.
            </div>
          ) : (
            <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
              {revisions.map((rev) => (
                <div
                  key={rev.id}
                  className="flex items-center justify-between gap-3 rounded-[5px] border border-white/10 bg-[#191919] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{rev.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#9A9A9A]">
                      Target: <span className="text-[#FFDE00]">{rev.targetDocId}</span> •{' '}
                      {rev.createdAt ? new Date(rev.createdAt).toLocaleString() : 'Recently'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingRevision(rev)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#222] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:border-[#FFDE00] hover:text-[#FFDE00] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Logs */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#FFDE00]" />
              <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-white">
                Admin Activity Log
              </h3>
            </div>
            <span className="text-xs text-[#8E8E8E]">{activityLogs.length} events</span>
          </div>

          {activityLogs.length === 0 ? (
            <div className="rounded-[4px] border border-dashed border-white/15 py-10 text-center text-xs text-[#8E8E8E]">
              No activity recorded yet. Every save, publish, media upload, and enquiry action is
              logged here.
            </div>
          ) : (
            <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {activityLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-[5px] border border-white/10 bg-[#191919] px-3.5 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFDE00]">
                      {log.action}
                    </span>
                    <span className="text-[11px] text-[#8E8E8E]">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-white/90">{log.details}</p>
                  <p className="mt-0.5 text-[11px] text-[#7A7A7A]">
                    Target: {log.target} • By {log.actorEmail || log.actorUid}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-[5px] border border-white/10 bg-[#141414] p-4 text-xs text-[#9A9A9A]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#FFDE00]" />
        <span>
          Restoring a backup or revision immediately publishes the selected snapshot and records a
          new audit entry so nothing is ever lost without trace.
        </span>
      </div>

      <ConfirmDialog
        open={Boolean(pendingBackup)}
        danger
        busy={busy}
        title="Restore Full Website Backup?"
        description="This will overwrite all current published pages, theme settings, services, memberships, and gallery records with the uploaded JSON backup."
        confirmLabel="Restore Backup"
        onConfirm={() => void handleConfirmBackupRestore()}
        onCancel={() => setPendingBackup(null)}
      />

      <ConfirmDialog
        open={Boolean(pendingRevision)}
        busy={busy}
        title="Restore Previous Revision?"
        description={`Restore "${pendingRevision?.label ?? ''}" to live website target "${pendingRevision?.targetDocId ?? ''}"?`}
        confirmLabel="Restore Revision"
        onConfirm={() => void handleConfirmRevisionRestore()}
        onCancel={() => setPendingRevision(null)}
      />
    </div>
  );
}
