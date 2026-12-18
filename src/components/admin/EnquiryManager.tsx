import { useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  Inbox,
  Mail,
  Phone,
  RefreshCw,
  Save,
  Search,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsEnquiry, EnquiryStatus } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

const STATUS_OPTIONS: EnquiryStatus[] = ['New', 'Contacted', 'Follow-up', 'Converted', 'Closed'];

const STATUS_STYLES: Record<EnquiryStatus, string> = {
  New: 'bg-[#FFDE00]/15 text-[#FFDE00] border-[#FFDE00]/40',
  Contacted: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  'Follow-up': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Converted: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Closed: 'bg-white/10 text-white/60 border-white/15',
};

/** Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) and quotes RFC 4180 CSV cells. */
function escapeCsvCell(value: string): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function EnquiryManager() {
  const {
    enquiries,
    isFirebaseAdmin,
    updateEnquiry,
    deleteEnquiry,
    refreshAdminData,
    showToast,
  } = useCms();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(enquiries[0]?.id ?? null);
  const [notesDraft, setNotesDraft] = useState<string>('');
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>('New');
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CmsEnquiry | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.interestedIn.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, search, statusFilter]);

  const selected = useMemo(
    () => filtered.find((e) => e.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  const selectEnquiry = (item: CmsEnquiry) => {
    setSelectedId(item.id);
    setStatusDraft(item.status);
    setNotesDraft(item.internalNotes || '');
  };

  // Sync draft fields when first enquiry loads or selection switches automatically
  const effectiveStatus = selected && selected.id === selectedId ? statusDraft : selected?.status ?? 'New';
  const effectiveNotes =
    selected && selected.id === selectedId ? notesDraft : selected?.internalNotes ?? '';

  const handleSaveEnquiry = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await updateEnquiry(selected, effectiveStatus, effectiveNotes);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update enquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteEnquiry(pendingDelete);
      if (selected?.id === pendingDelete.id) setSelectedId(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete enquiry.');
    } finally {
      setPendingDelete(null);
    }
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      showToast('info', 'No enquiries match the current filter to export.');
      return;
    }
    const headers = [
      'Date',
      'Full Name',
      'Mobile',
      'Email',
      'Interested In',
      'Preferred Visit Date',
      'Source',
      'Status',
      'Message',
      'Internal Notes',
    ];
    const rows = filtered.map((e) =>
      [
        e.createdAt ? new Date(e.createdAt).toLocaleString() : '',
        e.fullName,
        e.mobile,
        e.email,
        e.interestedIn,
        e.preferredVisitDate,
        e.source,
        e.status,
        e.message,
        e.internalNotes,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `golds-gym-dhanbad-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', `Exported ${filtered.length} enquiry record(s) to CSV.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-black uppercase tracking-tight text-white">
            Enquiry &amp; Lead Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Track incoming membership, personal training, and contact enquiries submitted from the
            public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void refreshAdminData()}
            className="inline-flex items-center gap-2 rounded-[4px] border border-white/15 bg-[#191919] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-white/30 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {!isFirebaseAdmin && (
        <div className="rounded-[6px] border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          Connect <strong>Google Cloud Sync</strong> in the top bar to load live website enquiries
          stored in Firestore.
        </div>
      )}

      {/* Search + Status Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-white/10 bg-[#141414] p-3.5">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, mobile, email, plan, or message..."
            className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] py-2 pl-9 pr-3 text-sm text-white placeholder:text-white/40 focus:border-[#FFDE00] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...STATUS_OPTIONS] as const).map((st) => {
            const count =
              st === 'All'
                ? enquiries.length
                : enquiries.filter((e) => e.status === st).length;
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-[4px] border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                  active
                    ? 'border-[#FFDE00] bg-[#FFDE00] text-[#080808]'
                    : 'border-white/10 bg-[#1B1B1B] text-[#B8B8B8] hover:border-white/25 hover:text-white'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Enquiries List */}
        <div className="space-y-2.5 xl:col-span-6">
          {filtered.length === 0 ? (
            <div className="rounded-[6px] border border-white/10 bg-[#141414] py-14 text-center">
              <Inbox className="mx-auto h-9 w-9 text-white/25" />
              <p className="mt-2 text-sm font-semibold text-white/80">No enquiries found</p>
              <p className="mt-1 text-xs text-[#8E8E8E]">
                Enquiries submitted on Contact, Services, and Membership forms appear here
                automatically.
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const active = selected?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => selectEnquiry(item)}
                  className={`rounded-[6px] border p-4 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#FFDE00] bg-[#1C1C1C]'
                      : 'border-white/10 bg-[#141414] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="truncate font-heading text-sm font-extrabold uppercase text-white">
                        {item.fullName}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#FFDE00]">{item.mobile}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-[4px] border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                        STATUS_STYLES[item.status]
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#9A9A9A]">
                    <span>{item.interestedIn || 'General Enquiry'}</span>
                    <span>•</span>
                    <span>{item.source || 'Website'}</span>
                    {item.createdAt && (
                      <>
                        <span>•</span>
                        <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                  {item.message && (
                    <p className="mt-2 line-clamp-2 text-xs text-[#B8B8B8]">{item.message}</p>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Enquiry Inspector */}
        <div className="xl:col-span-6">
          {selected ? (
            <div className="sticky top-20 rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#FFDE00]">
                    {selected.source || 'Website Enquiry'}
                  </span>
                  <h3 className="mt-1 font-heading text-xl font-black uppercase text-white">
                    {selected.fullName}
                  </h3>
                  {selected.createdAt && (
                    <p className="mt-0.5 text-xs text-[#8E8E8E]">
                      Submitted {new Date(selected.createdAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPendingDelete(selected)}
                  className="rounded-[4px] border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20 cursor-pointer"
                  title="Delete enquiry"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Contact Quick Info */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={`tel:${selected.mobile.replace(/[^+\d]/g, '')}`}
                  className="flex items-center gap-2.5 rounded-[5px] border border-white/10 bg-[#1B1B1B] px-3.5 py-2.5 text-sm text-white hover:border-[#FFDE00]"
                >
                  <Phone className="h-4 w-4 text-[#FFDE00]" />
                  <span>{selected.mobile}</span>
                </a>
                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    className="flex items-center gap-2.5 rounded-[5px] border border-white/10 bg-[#1B1B1B] px-3.5 py-2.5 text-sm text-white hover:border-[#FFDE00]"
                  >
                    <Mail className="h-4 w-4 text-[#FFDE00]" />
                    <span className="truncate">{selected.email}</span>
                  </a>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-[5px] border border-white/10 bg-[#1B1B1B] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="block font-bold uppercase tracking-wider text-[#8E8E8E]">
                    Interested Program / Plan
                  </span>
                  <span className="mt-1 block text-sm font-semibold text-white">
                    {selected.interestedIn || 'General Fitness'}
                  </span>
                </div>
                <div>
                  <span className="block font-bold uppercase tracking-wider text-[#8E8E8E]">
                    Preferred Visit Date
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                    <Calendar className="h-3.5 w-3.5 text-[#FFDE00]" />
                    {selected.preferredVisitDate || 'Not specified'}
                  </span>
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#8E8E8E]">
                  Visitor Message
                </span>
                <div className="rounded-[5px] border border-white/10 bg-[#1B1B1B] p-3.5 text-sm leading-relaxed text-white/90">
                  {selected.message || 'No additional message provided.'}
                </div>
              </div>

              {/* Status & Internal Notes */}
              <div className="space-y-4 border-t border-white/10 pt-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Lead Status
                  </label>
                  <select
                    value={effectiveStatus}
                    onChange={(e) => {
                      setSelectedId(selected.id);
                      setStatusDraft(e.target.value as EnquiryStatus);
                      if (selected.id !== selectedId) setNotesDraft(selected.internalNotes || '');
                    }}
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2.5 text-sm font-semibold text-white focus:border-[#FFDE00] focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Internal Front-Desk Notes
                  </label>
                  <textarea
                    rows={3}
                    value={effectiveNotes}
                    onChange={(e) => {
                      setSelectedId(selected.id);
                      setNotesDraft(e.target.value);
                      if (selected.id !== selectedId) setStatusDraft(selected.status);
                    }}
                    placeholder="Record follow-up call outcomes, gym tour schedule, or membership quote details..."
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void handleSaveEnquiry()}
                  disabled={saving}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving Update...' : 'Save Status & Notes'}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-[6px] border border-white/10 bg-[#141414] p-10 text-center text-sm text-[#8E8E8E]">
              Select an enquiry to view full details, update its status, or add follow-up notes.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        danger
        title="Delete Enquiry?"
        description={`Permanently delete the enquiry submitted by ${pendingDelete?.fullName ?? ''}? This cannot be undone.`}
        confirmLabel="Delete Permanently"
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
