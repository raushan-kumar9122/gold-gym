import { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eye,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Save,
  Underline,
  UploadCloud,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { isSafeUrl, sanitizeRichText } from '../../cms/sanitize';
import type { CmsPageSlug } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

export function TextContentManager() {
  const { draftCms, updateDraftState, saveDraftDoc, publishDoc, showToast } = useCms();
  const [selectedSlug, setSelectedSlug] = useState<CmsPageSlug>('home');
  const page = draftCms.pages[selectedSlug];
  const [selectedSectionId, setSelectedSectionId] = useState<string>(page.sections[0]?.id ?? '');
  const [showPreview, setShowPreview] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('https://');
  const [textColor, setTextColor] = useState('#FFDE00');
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  const section =
    page.sections.find((s) => s.id === selectedSectionId) ?? page.sections[0] ?? null;
  const docId = `page_${selectedSlug}` as const;

  const updateSection = (patch: Partial<NonNullable<typeof section>>) => {
    if (!section) return;
    updateDraftState(docId, (prev) => {
      prev.pages[selectedSlug].sections = prev.pages[selectedSlug].sections.map((s) =>
        s.id === section.id ? { ...s, ...patch } : s,
      );
      return prev;
    });
  };

  const applyFormat = (command: string, value?: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    updateSection({ richHtml: sanitizeRichText(editorRef.current.innerHTML) });
  };

  const handleInsertSafeLink = () => {
    if (!isSafeUrl(linkUrl)) {
      showToast('error', 'Please enter a valid http://, https://, mailto:, tel:, or relative URL.');
      return;
    }
    applyFormat('createLink', linkUrl.trim());
    setLinkModalOpen(false);
    setLinkUrl('https://');
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc(docId, `Published updated text content on ${page.name}`);
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-black uppercase text-white">
            Text &amp; Content Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Edit headlines, subheadings, button labels, and formatted rich-text copy across all
            pages.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            {showPreview ? 'Edit Mode' : 'Preview'}
          </button>
          <button
            type="button"
            onClick={() => void saveDraftDoc(docId, `Saved text draft for ${page.name}`)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-[#FFDE00] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Publish Page
          </button>
        </div>
      </div>

      {/* Page & Section Selector */}
      <div className="grid grid-cols-1 gap-4 rounded-[6px] border border-white/10 bg-[#141414] p-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold uppercase text-white/70">Select Page</label>
          <select
            value={selectedSlug}
            onChange={(e) => {
              const nextSlug = e.target.value as CmsPageSlug;
              setSelectedSlug(nextSlug);
              setSelectedSectionId(draftCms.pages[nextSlug].sections[0]?.id ?? '');
            }}
            className="mt-1.5 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-sm text-white"
          >
            {Object.values(draftCms.pages).map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.route})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-white/70">Select Section</label>
          <select
            value={section?.id ?? ''}
            onChange={(e) => setSelectedSectionId(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-sm text-white"
          >
            {page.sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {section && (
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-white/80">Eyebrow Label</label>
              <input
                type="text"
                value={section.eyebrow}
                onChange={(e) => updateSection({ eyebrow: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/80">Primary Heading</label>
              <input
                type="text"
                value={section.heading}
                onChange={(e) => updateSection({ heading: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/80">
                Highlighted Heading Text
              </label>
              <input
                type="text"
                value={section.highlightText}
                onChange={(e) => updateSection({ highlightText: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/80">Primary Button Text</label>
              <input
                type="text"
                value={section.buttonText}
                onChange={(e) => updateSection({ buttonText: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white/80">Subheading / Plain Summary</label>
            <input
              type="text"
              value={section.subheading}
              onChange={(e) => updateSection({ subheading: e.target.value })}
              className="mt-1 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-sm text-white"
            />
          </div>

          {/* Rich Text Formatting Toolbar */}
          <div>
            <label className="block text-xs font-bold text-white/80 mb-2">
              Rich Formatted Body Copy (DOMPurify Sanitized)
            </label>
            <div className="flex flex-wrap items-center gap-1.5 rounded-t-[4px] border border-b-0 border-white/15 bg-[#1B1B1B] p-2">
              {[
                { icon: Bold, cmd: 'bold', title: 'Bold' },
                { icon: Italic, cmd: 'italic', title: 'Italic' },
                { icon: Underline, cmd: 'underline', title: 'Underline' },
                { icon: AlignLeft, cmd: 'justifyLeft', title: 'Align Left' },
                { icon: AlignCenter, cmd: 'justifyCenter', title: 'Align Center' },
                { icon: AlignRight, cmd: 'justifyRight', title: 'Align Right' },
                { icon: List, cmd: 'insertUnorderedList', title: 'Bullet List' },
                { icon: ListOrdered, cmd: 'insertOrderedList', title: 'Numbered List' },
              ].map((btn) => {
                const Icon = btn.icon;
                return (
                  <button
                    key={btn.cmd}
                    type="button"
                    title={btn.title}
                    onClick={() => applyFormat(btn.cmd)}
                    className="rounded p-1.5 text-white/80 hover:bg-white/10 hover:text-[#FFDE00] cursor-pointer"
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}

              <div className="h-4 w-px bg-white/15 mx-1" />

              <select
                aria-label="Font size"
                onChange={(e) => {
                  if (e.target.value) applyFormat('fontSize', e.target.value);
                }}
                defaultValue=""
                className="h-7 rounded border border-white/15 bg-[#080808] px-2 text-xs text-white"
              >
                <option value="">Size</option>
                <option value="2">Small</option>
                <option value="3">Normal</option>
                <option value="4">Large</option>
                <option value="5">XL</option>
              </select>

              <label className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#080808] px-2 py-1 text-[11px] cursor-pointer">
                <span className="text-white/70">Color</span>
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => {
                    setTextColor(e.target.value);
                    applyFormat('foreColor', e.target.value);
                  }}
                  className="h-4 w-5 cursor-pointer bg-transparent"
                />
              </label>

              <button
                type="button"
                title="Yellow Highlight"
                onClick={() => applyFormat('hiliteColor', '#FFDE00')}
                className="rounded p-1.5 text-[#FFDE00] hover:bg-white/10 cursor-pointer"
              >
                <Highlighter className="h-4 w-4" />
              </button>

              <button
                type="button"
                title="Insert Safe Link"
                onClick={() => setLinkModalOpen((o) => !o)}
                className="rounded p-1.5 text-white/80 hover:bg-white/10 hover:text-[#FFDE00] cursor-pointer"
              >
                <Link2 className="h-4 w-4" />
              </button>
            </div>

            {linkModalOpen && (
              <div className="flex items-center gap-2 border-x border-white/15 bg-[#121212] p-2.5 text-xs">
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://... or /services"
                  className="h-8 flex-1 rounded border border-white/15 bg-[#080808] px-2.5 text-white"
                />
                <button
                  type="button"
                  onClick={handleInsertSafeLink}
                  className="rounded bg-[#FFDE00] px-3 py-1.5 font-bold text-[#080808] cursor-pointer"
                >
                  Apply Link
                </button>
              </div>
            )}

            {showPreview ? (
              <div className="min-h-[180px] rounded-b-[4px] border border-white/15 bg-[#080808] p-5">
                <h3 className="font-heading text-2xl font-extrabold text-white">
                  {section.heading}{' '}
                  <span className="text-[#FFDE00]">{section.highlightText}</span>
                </h3>
                <p className="mt-2 text-sm text-white/85">{section.subheading}</p>
                <div
                  className="cms-rich-text mt-4 text-sm text-[#B8B8B8]"
                  dangerouslySetInnerHTML={{
                    __html: sanitizeRichText(section.richHtml || section.description),
                  }}
                />
              </div>
            ) : (
              <div
                ref={editorRef}
                key={section.id}
                contentEditable
                suppressContentEditableWarning
                onInput={(e) =>
                  updateSection({
                    richHtml: sanitizeRichText((e.currentTarget as HTMLDivElement).innerHTML),
                  })
                }
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichText(section.richHtml || `<p>${section.description}</p>`),
                }}
                className="cms-rich-text min-h-[180px] rounded-b-[4px] border border-white/15 bg-[#080808] p-4 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmPublish}
        title="Publish Updated Text Live?"
        description={`Publishing will update the copy on ${page.name} immediately for all public visitors.`}
        confirmLabel="Publish Now"
        busy={busy}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={() => void handlePublish()}
      />
    </div>
  );
}
