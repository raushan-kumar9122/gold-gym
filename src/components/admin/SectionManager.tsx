import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsPageSection, CmsPageSlug, CmsSectionType } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

interface SectionManagerProps {
  initialSlug?: CmsPageSlug;
  onEditInVisualEditor: (slug: CmsPageSlug) => void;
}

const SECTION_TYPES: { value: CmsSectionType; label: string }[] = [
  { value: 'hero', label: 'Hero Banner' },
  { value: 'text_content', label: 'Text Content Block' },
  { value: 'image_with_text', label: 'Image + Text Split' },
  { value: 'image_gallery', label: 'Image Gallery Grid' },
  { value: 'video_section', label: 'Video Section' },
  { value: 'services_cards', label: 'Services Cards' },
  { value: 'membership_plans', label: 'Membership Plans' },
  { value: 'testimonials', label: 'Testimonials' },
  { value: 'faq', label: 'FAQ Accordion' },
  { value: 'contact_info', label: 'Contact Info Cards' },
  { value: 'cta_banner', label: 'CTA Banner' },
  { value: 'custom_html', label: 'Custom HTML (Sanitized)' },
];

export function SectionManager({
  initialSlug = 'home',
  onEditInVisualEditor,
}: SectionManagerProps) {
  const { draftCms, updateDraftState, saveDraftDoc, publishDoc } = useCms();
  const [slug, setSlug] = useState<CmsPageSlug>(initialSlug);
  const [newType, setNewType] = useState<CmsSectionType>('cta_banner');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const page = draftCms.pages[slug];
  const docId = `page_${slug}` as const;
  const sections = [...page.sections].sort((a, b) => a.order - b.order);

  const persistSections = (next: CmsPageSection[]) => {
    updateDraftState(docId, (prev) => {
      prev.pages[slug].sections = next.map((s, idx) => ({ ...s, order: idx + 1 }));
      return prev;
    });
  };

  const handleDrop = (targetIdx: number) => {
    if (dragIndex === null || dragIndex === targetIdx) return;
    const copy = [...sections];
    const [moved] = copy.splice(dragIndex, 1);
    copy.splice(targetIdx, 0, moved);
    persistSections(copy);
    setDragIndex(null);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    persistSections(copy);
  };

  const handleAdd = () => {
    const label = SECTION_TYPES.find((t) => t.value === newType)?.label || 'New Section';
    const created: CmsPageSection = {
      id: `${slug}-custom-${Date.now()}`,
      type: newType,
      label,
      eyebrow: "GOLD'S GYM DHANBAD",
      heading: label.toUpperCase(),
      highlightText: '',
      subheading: 'Edit this section inside the Visual Editor or Text Manager.',
      description: 'Add your fitness copy, offers, or media here.',
      richHtml: '',
      buttonText: 'ENQUIRE NOW',
      buttonUrl: '#enquire',
      secondaryButtonText: '',
      secondaryButtonUrl: '',
      imageUrl: '',
      imageAlt: '',
      imageFocalPosition: 'center',
      videoUrl: '',
      videoType: 'youtube',
      layout: 'standard',
      visible: true,
      desktopVisible: true,
      mobileVisible: true,
      order: sections.length + 1,
      styles: { alignment: 'left', padding: 'normal' },
    };
    persistSections([...sections, created]);
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc(docId, `Published section order for ${page.name}`);
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-black uppercase text-white">Section Manager</h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Drag and drop to reorder sections, toggle desktop/mobile visibility, duplicate, or add
            new blocks.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onEditInVisualEditor(slug)}
            className="rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3.5 py-2 text-xs font-bold text-white hover:border-[#FFDE00] cursor-pointer"
          >
            Open Visual Editor
          </button>
          <button
            type="button"
            onClick={() => void saveDraftDoc(docId, `Saved section layout draft for ${page.name}`)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-[#FFDE00] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" /> Publish Layout
          </button>
        </div>
      </div>

      {/* Page Switcher & Add Section Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-white/10 bg-[#141414] p-4">
        <div className="flex flex-wrap gap-1.5">
          {Object.values(draftCms.pages).map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSlug(p.slug)}
              className={`rounded-[4px] px-3 py-1.5 text-xs font-bold cursor-pointer ${
                slug === p.slug
                  ? 'bg-[#FFDE00] text-[#080808]'
                  : 'bg-[#1D1D1D] text-white/75 hover:text-white'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as CmsSectionType)}
            className="h-9 rounded border border-white/15 bg-[#080808] px-2.5 text-xs text-white"
          >
            {SECTION_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex h-9 items-center gap-1.5 rounded bg-[#FFDE00] px-3.5 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Section
          </button>
        </div>
      </div>

      {/* Draggable Section List */}
      <div className="space-y-2.5">
        {sections.map((sec, idx) => (
          <div
            key={sec.id}
            draggable
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(idx)}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[6px] border p-4 transition-colors ${
              dragIndex === idx
                ? 'border-[#FFDE00] bg-[#1D1B0F]'
                : 'border-white/10 bg-[#141414] hover:border-white/25'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <GripVertical className="h-4 w-4 text-white/40 cursor-grab shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {idx + 1}. {sec.label}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#B8B8B8]">
                  {sec.type.replace('_', ' ')} {sec.builtinKey ? '• Built-in Section' : '• Custom Section'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                title="Toggle visibility"
                onClick={() =>
                  persistSections(
                    sections.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s)),
                  )
                }
                className={`rounded px-2.5 py-1.5 text-xs font-bold cursor-pointer flex items-center gap-1 ${
                  sec.visible
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-white/5 text-white/40'
                }`}
              >
                {sec.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {sec.visible ? 'Visible' : 'Hidden'}
              </button>

              <button
                type="button"
                title="Desktop Visibility"
                onClick={() =>
                  persistSections(
                    sections.map((s) =>
                      s.id === sec.id ? { ...s, desktopVisible: !s.desktopVisible } : s,
                    ),
                  )
                }
                className={`rounded p-1.5 cursor-pointer ${
                  sec.desktopVisible ? 'bg-[#FFDE00]/15 text-[#FFDE00]' : 'bg-white/5 text-white/30'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                title="Mobile Visibility"
                onClick={() =>
                  persistSections(
                    sections.map((s) =>
                      s.id === sec.id ? { ...s, mobileVisible: !s.mobileVisible } : s,
                    ),
                  )
                }
                className={`rounded p-1.5 cursor-pointer ${
                  sec.mobileVisible ? 'bg-[#FFDE00]/15 text-[#FFDE00]' : 'bg-white/5 text-white/30'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => handleMove(idx, -1)}
                className="rounded bg-white/10 p-1.5 text-white hover:text-[#FFDE00] cursor-pointer"
                title="Move Up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleMove(idx, 1)}
                className="rounded bg-white/10 p-1.5 text-white hover:text-[#FFDE00] cursor-pointer"
                title="Move Down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  persistSections([
                    ...sections,
                    {
                      ...JSON.parse(JSON.stringify(sec)),
                      id: `${slug}-dup-${Date.now()}`,
                      builtinKey: undefined,
                      label: `${sec.label} (Copy)`,
                    },
                  ])
                }
                className="rounded bg-white/10 p-1.5 text-white hover:text-[#FFDE00] cursor-pointer"
                title="Duplicate"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
              {!sec.builtinKey && (
                <button
                  type="button"
                  onClick={() => persistSections(sections.filter((s) => s.id !== sec.id))}
                  className="rounded bg-red-500/15 p-1.5 text-red-400 hover:bg-red-500 hover:text-white cursor-pointer"
                  title="Delete Section"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={confirmPublish}
        title="Publish Section Layout?"
        description={`Publishing will update the live section ordering and visibility for ${page.name}.`}
        confirmLabel="Publish Layout"
        busy={busy}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={() => void handlePublish()}
      />
    </div>
  );
}
