import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsPageSection, CmsPageSlug, CmsSectionType } from '../../cms/types';
import { DynamicSectionRenderer } from '../cms/DynamicSectionRenderer';
import { ConfirmDialog } from './ConfirmDialog';

interface VisualWebsiteEditorProps {
  initialSlug: CmsPageSlug;
  onBack: () => void;
  onOpenFullPreview: (route: string) => void;
}

const SECTION_TYPE_OPTIONS: { type: CmsSectionType; label: string }[] = [
  { type: 'hero', label: 'Hero Banner' },
  { type: 'text_content', label: 'Text Content Block' },
  { type: 'image_with_text', label: 'Image + Text Split' },
  { type: 'image_gallery', label: 'Image Gallery Grid' },
  { type: 'video_section', label: 'Video Showcase' },
  { type: 'services_cards', label: 'Services Cards' },
  { type: 'membership_plans', label: 'Membership Plans' },
  { type: 'testimonials', label: 'Testimonials' },
  { type: 'faq', label: 'FAQ Accordion' },
  { type: 'contact_info', label: 'Contact Info Strip' },
  { type: 'cta_banner', label: 'Call To Action Banner' },
  { type: 'custom_html', label: 'Custom HTML (Sanitized)' },
];

export function VisualWebsiteEditor({
  initialSlug,
  onBack,
  onOpenFullPreview,
}: VisualWebsiteEditorProps) {
  const {
    draftCms,
    mediaAssets,
    updateDraftState,
    saveDraftDoc,
    publishDoc,
    discardDraftDoc,
  } = useCms();

  const [activeSlug, setActiveSlug] = useState<CmsPageSlug>(initialSlug);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    draftCms.pages[initialSlug].sections[0]?.id ?? '',
  );
  const [newSectionType, setNewSectionType] = useState<CmsSectionType>('image_with_text');
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [busy, setBusy] = useState(false);

  const page = draftCms.pages[activeSlug];
  const docId = `page_${activeSlug}` as const;

  const sortedSections = useMemo(
    () => [...page.sections].sort((a, b) => a.order - b.order),
    [page.sections],
  );

  const selectedSection =
    sortedSections.find((s) => s.id === selectedSectionId) ?? sortedSections[0] ?? null;

  const handleSelectPage = (slug: CmsPageSlug) => {
    setActiveSlug(slug);
    setSelectedSectionId(draftCms.pages[slug].sections[0]?.id ?? '');
  };

  const updateSelectedSection = (patch: Partial<CmsPageSection>) => {
    if (!selectedSection) return;
    updateDraftState(docId, (prev) => {
      prev.pages[activeSlug].sections = prev.pages[activeSlug].sections.map((s) =>
        s.id === selectedSection.id ? { ...s, ...patch } : s,
      );
      return prev;
    });
  };

  const updateSelectedStyles = (patch: Partial<CmsPageSection['styles']>) => {
    if (!selectedSection) return;
    updateSelectedSection({ styles: { ...selectedSection.styles, ...patch } });
  };

  const handleAddSection = () => {
    const newId = `${activeSlug}-sec-${Date.now()}`;
    const typeInfo = SECTION_TYPE_OPTIONS.find((t) => t.type === newSectionType);
    const created: CmsPageSection = {
      id: newId,
      type: newSectionType,
      label: typeInfo?.label || 'New Section',
      eyebrow: "GOLD'S GYM DHANBAD",
      heading: `NEW ${typeInfo?.label.toUpperCase() || 'SECTION'}`,
      highlightText: '',
      subheading: 'Customize this section directly in the right-hand inspector.',
      description: 'Add compelling copy, imagery, or call-to-action buttons for your visitors.',
      richHtml: '',
      buttonText: 'ENQUIRE NOW',
      buttonUrl: '#enquire',
      secondaryButtonText: '',
      secondaryButtonUrl: '',
      imageUrl: mediaAssets[1]?.url || '',
      imageAlt: "Gold's Gym Dhanbad",
      imageFocalPosition: 'center',
      videoUrl: '',
      videoType: 'youtube',
      layout: 'image-left',
      visible: true,
      desktopVisible: true,
      mobileVisible: true,
      order: sortedSections.length + 1,
      styles: { alignment: 'left', padding: 'normal' },
      faqItems:
        newSectionType === 'faq'
          ? [
              {
                id: `faq-${Date.now()}`,
                question: "What are Gold's Gym Dhanbad opening hours?",
                answer: 'Open Monday to Saturday 6:00 AM – 9:00 PM, Sunday 9:00 AM – 8:00 PM.',
              },
            ]
          : undefined,
    };

    updateDraftState(docId, (prev) => {
      prev.pages[activeSlug].sections.push(created);
      return prev;
    });
    setSelectedSectionId(newId);
  };

  const handleMoveSection = (sectionId: string, dir: -1 | 1) => {
    const idx = sortedSections.findIndex((s) => s.id === sectionId);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sortedSections.length) return;
    const reordered = [...sortedSections];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(targetIdx, 0, moved);
    updateDraftState(docId, (prev) => {
      prev.pages[activeSlug].sections = reordered.map((s, i) => ({ ...s, order: i + 1 }));
      return prev;
    });
  };

  const handleDuplicateSection = (section: CmsPageSection) => {
    const dup: CmsPageSection = {
      ...JSON.parse(JSON.stringify(section)),
      id: `${activeSlug}-dup-${Date.now()}`,
      builtinKey: undefined,
      label: `${section.label} (Copy)`,
      order: sortedSections.length + 1,
    };
    updateDraftState(docId, (prev) => {
      prev.pages[activeSlug].sections.push(dup);
      return prev;
    });
    setSelectedSectionId(dup.id);
  };

  const handleDeleteSection = (sectionId: string) => {
    updateDraftState(docId, (prev) => {
      prev.pages[activeSlug].sections = prev.pages[activeSlug].sections
        .filter((s) => s.id !== sectionId)
        .map((s, i) => ({ ...s, order: i + 1 }));
      return prev;
    });
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc(docId, `Published ${page.name} from Visual Editor`);
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDiscard = async () => {
    setBusy(true);
    try {
      await discardDraftDoc(docId);
      setConfirmDiscard(false);
    } finally {
      setBusy(false);
    }
  };

  const previewWidthClass =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[780px]' : 'w-full';

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-white/10 bg-[#141414] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-1.5 text-xs font-bold text-white hover:border-[#FFDE00] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Pages
          </button>

          <select
            value={activeSlug}
            onChange={(e) => handleSelectPage(e.target.value as CmsPageSlug)}
            aria-label="Select page to edit"
            className="rounded-[4px] border border-[#FFDE00]/50 bg-[#080808] px-3 py-1.5 text-xs font-bold text-[#FFDE00] focus:outline-none"
          >
            {Object.values(draftCms.pages).map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.route})
              </option>
            ))}
          </select>

          {/* Responsive Preview Toggle */}
          <div className="flex items-center rounded-[4px] border border-white/15 bg-[#080808] p-0.5">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ].map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.id}
                  type="button"
                  title={`${mode.label} Preview`}
                  onClick={() => setViewport(mode.id as 'desktop' | 'tablet' | 'mobile')}
                  className={`rounded px-2.5 py-1 text-xs cursor-pointer ${
                    viewport === mode.id
                      ? 'bg-[#FFDE00] text-[#080808]'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setConfirmDiscard(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-1.5 text-xs font-bold text-white/80 hover:text-red-300 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Discard
          </button>
          <button
            type="button"
            onClick={() => onOpenFullPreview(page.route)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1D1D1D] px-3 py-1.5 text-xs font-bold text-white hover:border-[#FFDE00] cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            Full Preview
          </button>
          <button
            type="button"
            onClick={() => void saveDraftDoc(docId, `Saved draft for ${page.name}`)}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1D1D1D] px-3.5 py-1.5 text-xs font-bold text-[#FFDE00] hover:bg-[#FFDE00]/15 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Publish
          </button>
        </div>
      </div>

      {/* 3-Panel Visual Editor Layout */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* LEFT PANEL: Page Sections & Add Section */}
        <div className="xl:col-span-3 rounded-[6px] border border-white/10 bg-[#141414] p-4 flex flex-col gap-4 max-h-[78vh] overflow-y-auto">
          <div>
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
              Page Sections ({sortedSections.length})
            </h3>
            <p className="mt-1 text-[11px] text-[#B8B8B8]">
              Click any section to inspect or reorder it.
            </p>
          </div>

          <div className="space-y-2">
            {sortedSections.map((sec, idx) => {
              const isSelected = selectedSection?.id === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`rounded-[4px] border p-2.5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[#FFDE00] bg-[#FFDE00]/10'
                      : 'border-white/10 bg-[#1A1A1A] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white truncate">
                      {idx + 1}. {sec.label}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateDraftState(docId, (prev) => {
                          prev.pages[activeSlug].sections = prev.pages[activeSlug].sections.map(
                            (s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s),
                          );
                          return prev;
                        });
                      }}
                      title={sec.visible ? 'Hide section' : 'Show section'}
                      className="text-white/60 hover:text-[#FFDE00] cursor-pointer"
                    >
                      {sec.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-white/50">
                    <span className="uppercase">{sec.type.replace('_', ' ')}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveSection(sec.id, -1);
                        }}
                        className="rounded p-1 hover:bg-white/10 text-white/70 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveSection(sec.id, 1);
                        }}
                        className="rounded p-1 hover:bg-white/10 text-white/70 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDuplicateSection(sec);
                        }}
                        className="rounded p-1 hover:bg-white/10 text-white/70 cursor-pointer"
                        title="Duplicate"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      {!sec.builtinKey && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteSection(sec.id);
                          }}
                          className="rounded p-1 hover:bg-red-500/20 text-red-400 cursor-pointer"
                          title="Delete Section"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-auto border-t border-white/10 pt-4 space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-white/70">
              Add New Section
            </label>
            <select
              value={newSectionType}
              onChange={(e) => setNewSectionType(e.target.value as CmsSectionType)}
              className="h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2.5 text-xs text-white"
            >
              {SECTION_TYPE_OPTIONS.map((opt) => (
                <option key={opt.type} value={opt.type}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddSection}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[4px] bg-[#FFDE00] text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Section to Page
            </button>
          </div>
        </div>

        {/* CENTER PANEL: Live Interactive Canvas Preview */}
        <div className="xl:col-span-6 rounded-[6px] border border-white/10 bg-[#0C0C0C] p-3 flex flex-col items-center max-h-[78vh] overflow-y-auto">
          <div className="mb-3 flex w-full items-center justify-between px-2 text-[11px] text-[#B8B8B8]">
            <span>
              Live Canvas • <strong className="text-white">{page.name}</strong> ({viewport})
            </span>
            <span>Click a section to edit</span>
          </div>
          <div
            className={`${previewWidthClass} mx-auto rounded-[6px] border border-white/15 bg-[#080808] overflow-hidden transition-all`}
          >
            {sortedSections.map((sec) => {
              const isSelected = selectedSection?.id === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`relative cursor-pointer transition-all ${
                    isSelected
                      ? 'ring-2 ring-inset ring-[#FFDE00]'
                      : 'hover:ring-1 hover:ring-inset hover:ring-[#FFDE00]/50'
                  } ${!sec.visible ? 'opacity-40' : ''}`}
                >
                  <div className="absolute right-2 top-2 z-20 rounded bg-black/80 border border-[#FFDE00]/50 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFDE00]">
                    {sec.label} {!sec.visible && '(Hidden)'}
                  </div>
                  <DynamicSectionRenderer section={sec} />
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANEL: Selected Section Inspector */}
        <div className="xl:col-span-3 rounded-[6px] border border-white/10 bg-[#141414] p-4 max-h-[78vh] overflow-y-auto">
          {!selectedSection ? (
            <p className="text-xs text-[#B8B8B8]">Select a section to edit its properties.</p>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
                  Inspector: {selectedSection.label}
                </h3>
                <p className="mt-0.5 text-[11px] text-[#B8B8B8]">
                  Changes update the live canvas immediately.
                </p>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-white/80">Section Label</label>
                  <input
                    type="text"
                    value={selectedSection.label}
                    onChange={(e) => updateSelectedSection({ label: e.target.value })}
                    className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/80">Eyebrow / Kicker</label>
                  <input
                    type="text"
                    value={selectedSection.eyebrow}
                    onChange={(e) => updateSelectedSection({ eyebrow: e.target.value })}
                    className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/80">Heading</label>
                  <input
                    type="text"
                    value={selectedSection.heading}
                    onChange={(e) => updateSelectedSection({ heading: e.target.value })}
                    className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/80">Highlight Text (Yellow)</label>
                  <input
                    type="text"
                    value={selectedSection.highlightText}
                    onChange={(e) => updateSelectedSection({ highlightText: e.target.value })}
                    className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/80">Subheading / Description</label>
                  <textarea
                    rows={3}
                    value={selectedSection.subheading || selectedSection.description}
                    onChange={(e) =>
                      updateSelectedSection({
                        subheading: e.target.value,
                        description: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-[4px] border border-white/15 bg-[#080808] p-2.5 text-white"
                  />
                </div>

                {/* Image Picker */}
                <div>
                  <label className="block font-bold text-white/80">Section Image</label>
                  <select
                    value={selectedSection.imageUrl}
                    onChange={(e) => updateSelectedSection({ imageUrl: e.target.value })}
                    className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2 text-white"
                  >
                    <option value="">No image</option>
                    {mediaAssets
                      .filter((m) => m.kind === 'image')
                      .map((asset) => (
                        <option key={asset.id} value={asset.url}>
                          {asset.title}
                        </option>
                      ))}
                  </select>
                  <input
                    type="text"
                    value={selectedSection.imageAlt}
                    onChange={(e) => updateSelectedSection({ imageAlt: e.target.value })}
                    placeholder="Image alt text for SEO"
                    className="mt-1.5 h-8 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2.5 text-white"
                  />
                </div>

                {/* Video URL when video section */}
                {selectedSection.type === 'video_section' && (
                  <div>
                    <label className="block font-bold text-white/80">
                      Video URL (YouTube / Vimeo / MP4)
                    </label>
                    <input
                      type="text"
                      value={selectedSection.videoUrl}
                      onChange={(e) => updateSelectedSection({ videoUrl: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2.5 text-white"
                    />
                  </div>
                )}

                {/* Custom HTML */}
                {selectedSection.type === 'custom_html' && (
                  <div>
                    <label className="block font-bold text-white/80">
                      Sanitized Custom HTML
                    </label>
                    <textarea
                      rows={5}
                      value={selectedSection.customHtml || ''}
                      onChange={(e) => updateSelectedSection({ customHtml: e.target.value })}
                      placeholder="<div class='p-6'><h3>Custom Block</h3></div>"
                      className="mt-1 w-full rounded-[4px] border border-white/15 bg-[#080808] p-2.5 font-mono text-[11px] text-white"
                    />
                  </div>
                )}

                {/* Primary CTA */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-white/80">CTA Button Text</label>
                    <input
                      type="text"
                      value={selectedSection.buttonText}
                      onChange={(e) => updateSelectedSection({ buttonText: e.target.value })}
                      className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-white/80">CTA Link</label>
                    <input
                      type="text"
                      value={selectedSection.buttonUrl}
                      onChange={(e) => updateSelectedSection({ buttonUrl: e.target.value })}
                      className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2 text-white"
                    />
                  </div>
                </div>

                {/* Layout & Alignment */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-white/80">Layout</label>
                    <select
                      value={selectedSection.layout}
                      onChange={(e) =>
                        updateSelectedSection({
                          layout: e.target.value as CmsPageSection['layout'],
                        })
                      }
                      className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2 text-white"
                    >
                      <option value="standard">Standard</option>
                      <option value="image-left">Image Left</option>
                      <option value="image-right">Image Right</option>
                      <option value="centered">Centered</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-white/80">Alignment</label>
                    <select
                      value={selectedSection.styles.alignment || 'left'}
                      onChange={(e) =>
                        updateSelectedStyles({
                          alignment: e.target.value as 'left' | 'center' | 'right',
                        })
                      }
                      className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-2 text-white"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                </div>

                {/* Section Colors */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-white/70">Bg Color</label>
                    <input
                      type="color"
                      value={selectedSection.styles.backgroundColor || '#111111'}
                      onChange={(e) => updateSelectedStyles({ backgroundColor: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-white/15 bg-[#080808]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-white/70">Text</label>
                    <input
                      type="color"
                      value={selectedSection.styles.textColor || '#FFFFFF'}
                      onChange={(e) => updateSelectedStyles({ textColor: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-white/15 bg-[#080808]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-white/70">Accent</label>
                    <input
                      type="color"
                      value={selectedSection.styles.accentColor || '#FFDE00'}
                      onChange={(e) => updateSelectedStyles({ accentColor: e.target.value })}
                      className="mt-1 h-8 w-full cursor-pointer rounded border border-white/15 bg-[#080808]"
                    />
                  </div>
                </div>

                {/* Visibility Toggles */}
                <div className="space-y-2 border-t border-white/10 pt-3">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-white/80">Visible on Website</span>
                    <input
                      type="checkbox"
                      checked={selectedSection.visible}
                      onChange={(e) => updateSelectedSection({ visible: e.target.checked })}
                      className="accent-[#FFDE00]"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-white/80">Show on Desktop</span>
                    <input
                      type="checkbox"
                      checked={selectedSection.desktopVisible}
                      onChange={(e) => updateSelectedSection({ desktopVisible: e.target.checked })}
                      className="accent-[#FFDE00]"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-white/80">Show on Mobile</span>
                    <input
                      type="checkbox"
                      checked={selectedSection.mobileVisible}
                      onChange={(e) => updateSelectedSection({ mobileVisible: e.target.checked })}
                      className="accent-[#FFDE00]"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmPublish}
        title="Publish Page Changes Live?"
        description={`This will publish your visual edits on ${page.name} immediately to all visitors and create a restore snapshot.`}
        confirmLabel="Publish Live"
        busy={busy}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={() => void handlePublish()}
      />

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard Unpublished Draft?"
        description={`All unsaved and draft edits for ${page.name} will revert back to the currently published version.`}
        confirmLabel="Discard Draft"
        danger
        busy={busy}
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => void handleDiscard()}
      />
    </div>
  );
}
