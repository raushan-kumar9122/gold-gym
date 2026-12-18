import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  FileSearch,
  Layers,
  Save,
  UploadCloud,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsPageSlug } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

interface PageManagerProps {
  onOpenVisualEditor: (slug: CmsPageSlug) => void;
  onOpenSeoForPage: (slug: CmsPageSlug) => void;
  onOpenSectionManagerForPage: (slug: CmsPageSlug) => void;
  onPreviewPage: (route: string) => void;
}

export function PageManager({
  onOpenVisualEditor,
  onOpenSeoForPage,
  onOpenSectionManagerForPage,
  onPreviewPage,
}: PageManagerProps) {
  const { draftCms, dirtyDocs, updatedDates, updateDraftState, saveDraftDoc, publishDoc } =
    useCms();
  const [confirmPublishSlug, setConfirmPublishSlug] = useState<CmsPageSlug | null>(null);
  const [busy, setBusy] = useState(false);

  const pages = Object.values(draftCms.pages);

  const handleDuplicateLastSection = (slug: CmsPageSlug) => {
    const docId = `page_${slug}` as const;
    updateDraftState(docId, (prev) => {
      const page = prev.pages[slug];
      const last = page.sections[page.sections.length - 1];
      if (!last) return prev;
      const copy = {
        ...JSON.parse(JSON.stringify(last)),
        id: `${slug}-copy-${Date.now()}`,
        builtinKey: undefined,
        label: `${last.label} (Copy)`,
        order: page.sections.length + 1,
      };
      page.sections.push(copy);
      return prev;
    });
  };

  const handlePublishConfirmed = async () => {
    if (!confirmPublishSlug) return;
    setBusy(true);
    try {
      const page = draftCms.pages[confirmPublishSlug];
      await publishDoc(`page_${confirmPublishSlug}`, `Published ${page.name}`);
      setConfirmPublishSlug(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-xl font-black uppercase text-white">Page Manager</h2>
        <p className="mt-1 text-sm text-[#B8B8B8]">
          Manage all 5 standalone website pages, launch the Visual Website Editor, save drafts, and
          publish live updates.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {pages.map((page) => {
          const docId = `page_${page.slug}` as const;
          const isDirty = Boolean(dirtyDocs[docId]);
          const lastUpdated = updatedDates[docId] || page.updatedAt;
          const visibleCount = page.sections.filter((s) => s.visible).length;

          return (
            <div
              key={page.slug}
              className="rounded-[6px] border border-white/10 bg-[#141414] p-5 transition-colors hover:border-[#FFDE00]/40"
            >
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-heading text-lg font-extrabold uppercase text-white">
                      {page.name}
                    </h3>
                    <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-xs text-[#FFDE00]">
                      {page.route}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                        isDirty
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {isDirty ? 'Unpublished Draft' : 'Published'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#B8B8B8]">
                    {page.sections.length} section(s) total ({visibleCount} visible)
                    {lastUpdated
                      ? ` • Last updated ${new Date(lastUpdated).toLocaleString()}`
                      : ' • Ready to customize'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenVisualEditor(page.slug)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Visual Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSectionManagerForPage(page.slug)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-2 text-xs font-bold text-white hover:border-[#FFDE00] hover:text-[#FFDE00] cursor-pointer"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Sections
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSeoForPage(page.slug)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-2 text-xs font-bold text-white hover:border-[#FFDE00] hover:text-[#FFDE00] cursor-pointer"
                  >
                    <FileSearch className="h-3.5 w-3.5" />
                    SEO
                  </button>
                  <button
                    type="button"
                    onClick={() => onPreviewPage(page.route)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-2 text-xs font-bold text-white hover:border-[#FFDE00] hover:text-[#FFDE00] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicateLastSection(page.slug)}
                    title="Duplicate last section on this page"
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-2 text-xs font-bold text-white hover:border-[#FFDE00] hover:text-[#FFDE00] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Duplicate Section
                  </button>
                  <button
                    type="button"
                    onClick={() => void saveDraftDoc(docId, `Saved draft for ${page.name}`)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-2 text-xs font-bold text-white hover:border-[#FFDE00] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmPublishSlug(page.slug)}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-emerald-500/50 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500 hover:text-black cursor-pointer"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    Publish
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={confirmPublishSlug !== null}
        title="Publish Page Live?"
        description={
          confirmPublishSlug
            ? `Publishing "${draftCms.pages[confirmPublishSlug].name}" will immediately update the live public website and save a revision snapshot.`
            : ''
        }
        confirmLabel="Publish Now"
        busy={busy}
        onCancel={() => setConfirmPublishSlug(null)}
        onConfirm={() => void handlePublishConfirmed()}
      />
    </div>
  );
}
