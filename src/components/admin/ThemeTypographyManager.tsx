import { useState } from 'react';
import { RotateCcw, Save, UploadCloud } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { DEFAULT_THEME, DEFAULT_TYPOGRAPHY } from '../../cms/defaults';
import type { CmsThemeSettings, CmsTypographySettings } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

const COLOR_FIELDS: { key: keyof CmsThemeSettings; label: string }[] = [
  { key: 'primaryColor', label: 'Primary Brand Color' },
  { key: 'secondaryColor', label: 'Secondary Brand Color' },
  { key: 'backgroundColor', label: 'Page Background' },
  { key: 'sectionBackground', label: 'Section Background' },
  { key: 'cardBackground', label: 'Card Background' },
  { key: 'headingColor', label: 'Heading Text Color' },
  { key: 'paragraphColor', label: 'Paragraph Text Color' },
  { key: 'linkColor', label: 'Link Accent Color' },
  { key: 'buttonBackground', label: 'Button Background' },
  { key: 'buttonText', label: 'Button Text Color' },
  { key: 'buttonHoverColor', label: 'Button Hover Color' },
  { key: 'headerBackground', label: 'Header Background' },
  { key: 'footerBackground', label: 'Footer Background' },
  { key: 'borderColor', label: 'Border Color' },
  { key: 'overlayColor', label: 'Overlay Scrim Color' },
];

const FONT_FAMILIES = [
  'Montserrat',
  'Poppins',
  'Oswald',
  'Bebas Neue',
  'Inter',
  'Roboto',
  'Barlow',
  'DM Sans',
];

export function ThemeTypographyManager() {
  const { draftCms, updateDraftState, saveDraftDoc, publishDoc, showToast } = useCms();
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const t = draftCms.theme;
  const typo = draftCms.typography;

  const updateTheme = (patch: Partial<CmsThemeSettings>) => {
    updateDraftState('theme', (prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));
  };

  const updateTypo = (patch: Partial<CmsTypographySettings>) => {
    updateDraftState('typography', (prev) => ({
      ...prev,
      typography: { ...prev.typography, ...patch },
    }));
  };

  const handleReset = () => {
    updateTheme({ ...DEFAULT_THEME });
    updateTypo({ ...DEFAULT_TYPOGRAPHY });
    showToast('info', "Reset Theme & Typography draft to default Gold's Gym Black & Yellow.");
  };

  const handleSaveDraft = async () => {
    await saveDraftDoc('theme', 'Saved Theme Colors draft');
    await saveDraftDoc('typography', 'Saved Typography draft');
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('theme', 'Published Theme Color Palette');
      await publishDoc('typography', 'Published Website Typography');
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
            Theme, Colors &amp; Typography Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Customize all 15 brand color tokens and global font scales with instant live preview.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3.5 py-2 text-xs font-bold text-white/80 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
          </button>
          <button
            type="button"
            onClick={() => void handleSaveDraft()}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-[#FFDE00] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" /> Publish Theme
          </button>
        </div>
      </div>

      {/* Live Preview Surface */}
      <div
        className="rounded-[6px] border p-6 transition-colors"
        style={{
          backgroundColor: t.sectionBackground,
          borderColor: t.borderColor,
          fontFamily: `'${typo.bodyFontFamily}', sans-serif`,
        }}
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: t.primaryColor }}>
          Live Theme &amp; Typography Preview
        </p>
        <h3
          className="mt-2 font-black uppercase"
          style={{
            color: t.headingColor,
            fontFamily: `'${typo.headingFontFamily}', sans-serif`,
            fontSize: `${Math.min(typo.h2Size, 42)}px`,
            fontWeight: typo.fontWeight,
            letterSpacing: typo.letterSpacing,
          }}
        >
          GOLD&apos;S GYM DHANBAD
        </h3>
        <p
          className="mt-2 max-w-2xl"
          style={{
            color: t.paragraphColor,
            fontSize: `${typo.paragraphSize}px`,
            lineHeight: typo.lineHeight,
          }}
        >
          Preview your live heading scale, paragraph readability, card surfaces, and primary call to
          action contrast before publishing to visitors.
        </p>
        <div
          className="mt-4 inline-flex flex-wrap items-center gap-4 rounded-[6px] border p-4"
          style={{ backgroundColor: t.cardBackground, borderColor: t.borderColor }}
        >
          <span
            className="inline-flex items-center rounded-[4px] px-5 py-2.5 font-extrabold uppercase"
            style={{
              backgroundColor: t.buttonBackground,
              color: t.buttonText,
              fontSize: `${typo.buttonSize}px`,
            }}
          >
            JOIN NOW
          </span>
          <span className="text-sm font-semibold underline" style={{ color: t.linkColor }}>
            Sample Accent Link →
          </span>
        </div>
      </div>

      {/* 15 Color Pickers */}
      <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
        <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00] mb-4">
          Color Palette (15 Tokens)
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COLOR_FIELDS.map((field) => (
            <div key={field.key} className="rounded-[4px] border border-white/10 bg-[#1A1A1A] p-3">
              <label className="block text-xs font-bold text-white/85">{field.label}</label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="color"
                  value={t[field.key]}
                  onChange={(e) => updateTheme({ [field.key]: e.target.value.toUpperCase() })}
                  className="h-9 w-11 cursor-pointer rounded border border-white/20 bg-[#080808]"
                />
                <input
                  type="text"
                  value={t[field.key]}
                  onChange={(e) => updateTheme({ [field.key]: e.target.value })}
                  className="h-9 flex-1 rounded border border-white/15 bg-[#080808] px-2.5 font-mono text-xs text-white"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Typography Controls */}
      <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
        <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
          Typography Controls
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div>
            <label className="block font-bold text-white/80">Heading Font Family</label>
            <select
              value={typo.headingFontFamily}
              onChange={(e) => updateTypo({ headingFontFamily: e.target.value })}
              className="mt-1 h-9 w-full rounded border border-white/15 bg-[#080808] px-2.5 text-white"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-white/80">Body Font Family</label>
            <select
              value={typo.bodyFontFamily}
              onChange={(e) => updateTypo({ bodyFontFamily: e.target.value })}
              className="mt-1 h-9 w-full rounded border border-white/15 bg-[#080808] px-2.5 text-white"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-white/80">H1 Size ({typo.h1Size}px)</label>
            <input
              type="range"
              min={32}
              max={80}
              value={typo.h1Size}
              onChange={(e) => updateTypo({ h1Size: Number(e.target.value) })}
              className="mt-2 w-full accent-[#FFDE00]"
            />
          </div>
          <div>
            <label className="block font-bold text-white/80">H2 Size ({typo.h2Size}px)</label>
            <input
              type="range"
              min={24}
              max={60}
              value={typo.h2Size}
              onChange={(e) => updateTypo({ h2Size: Number(e.target.value) })}
              className="mt-2 w-full accent-[#FFDE00]"
            />
          </div>
          <div>
            <label className="block font-bold text-white/80">H3 Size ({typo.h3Size}px)</label>
            <input
              type="range"
              min={16}
              max={36}
              value={typo.h3Size}
              onChange={(e) => updateTypo({ h3Size: Number(e.target.value) })}
              className="mt-2 w-full accent-[#FFDE00]"
            />
          </div>
          <div>
            <label className="block font-bold text-white/80">
              Paragraph Size ({typo.paragraphSize}px)
            </label>
            <input
              type="range"
              min={13}
              max={22}
              value={typo.paragraphSize}
              onChange={(e) => updateTypo({ paragraphSize: Number(e.target.value) })}
              className="mt-2 w-full accent-[#FFDE00]"
            />
          </div>
          <div>
            <label className="block font-bold text-white/80">
              Button Size ({typo.buttonSize}px)
            </label>
            <input
              type="range"
              min={11}
              max={18}
              value={typo.buttonSize}
              onChange={(e) => updateTypo({ buttonSize: Number(e.target.value) })}
              className="mt-2 w-full accent-[#FFDE00]"
            />
          </div>
          <div>
            <label className="block font-bold text-white/80">
              Line Height ({typo.lineHeight})
            </label>
            <input
              type="range"
              min={1.2}
              max={2.2}
              step={0.05}
              value={typo.lineHeight}
              onChange={(e) => updateTypo({ lineHeight: Number(e.target.value) })}
              className="mt-2 w-full accent-[#FFDE00]"
            />
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmPublish}
        title="Publish Theme & Typography?"
        description="Publishing will immediately apply your custom color palette and typography across all live website pages."
        confirmLabel="Publish Theme"
        busy={busy}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={() => void handlePublish()}
      />
    </div>
  );
}
