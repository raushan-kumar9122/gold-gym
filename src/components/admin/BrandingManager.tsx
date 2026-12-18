import React, { useRef, useState } from 'react';
import { Loader2, Save, Upload, UploadCloud } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { ConfirmDialog } from './ConfirmDialog';

export function BrandingManager() {
  const { draftCms, mediaAssets, uploadMedia, updateDraftState, saveDraftDoc, publishDoc, showToast } =
    useCms();
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [activeSlot, setActiveSlot] = useState<keyof typeof draftCms.branding>('mainLogo');

  const b = draftCms.branding;
  const imageAssets = mediaAssets.filter((m) => m.kind === 'image');

  const updateBranding = (patch: Partial<typeof b>) => {
    updateDraftState('site', (prev) => ({
      ...prev,
      branding: { ...prev.branding, ...patch },
    }));
  };

  const handleUploadForSlot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot(activeSlot);
    try {
      const asset = await uploadMedia(file, {
        title: `Brand ${activeSlot}`,
        altText: `${b.brandName} Logo`,
        description: 'Official brand logo upload',
        category: 'Branding',
      });
      updateBranding({ [activeSlot]: asset.url });
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Logo upload failed.');
    } finally {
      setUploadingSlot(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('site', 'Published Logo & Branding settings');
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  const logoSlots: { key: keyof typeof b; label: string }[] = [
    { key: 'mainLogo', label: 'Main Official Logo' },
    { key: 'headerLogo', label: 'Header Logo' },
    { key: 'footerLogo', label: 'Footer Logo' },
    { key: 'mobileLogo', label: 'Mobile Logo' },
    { key: 'favicon', label: 'Browser Favicon' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-black uppercase text-white">
            Logo &amp; Branding Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Manage official logos, favicon, brand name, and tagline while preserving exact logo
            aspect ratios.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void saveDraftDoc('site', 'Saved Branding draft')}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-[#FFDE00] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" /> Publish Branding
          </button>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        onChange={handleUploadForSlot}
        className="hidden"
      />

      <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
        <div>
          <label className="block font-bold text-white/80">Brand Name</label>
          <input
            type="text"
            value={b.brandName}
            onChange={(e) => updateBranding({ brandName: e.target.value })}
            className="mt-1 h-10 w-full rounded border border-white/15 bg-[#080808] px-3 text-white"
          />
        </div>
        <div>
          <label className="block font-bold text-white/80">Location Subline</label>
          <input
            type="text"
            value={b.brandSubline}
            onChange={(e) => updateBranding({ brandSubline: e.target.value })}
            className="mt-1 h-10 w-full rounded border border-white/15 bg-[#080808] px-3 text-white"
          />
        </div>
        <div>
          <label className="block font-bold text-white/80">Tagline</label>
          <input
            type="text"
            value={b.tagline}
            onChange={(e) => updateBranding({ tagline: e.target.value })}
            className="mt-1 h-10 w-full rounded border border-white/15 bg-[#080808] px-3 text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {logoSlots.map((slot) => (
          <div
            key={slot.key}
            className="rounded-[6px] border border-white/10 bg-[#141414] p-4 space-y-3 text-xs"
          >
            <p className="font-heading font-extrabold uppercase tracking-wider text-[#FFDE00]">
              {slot.label}
            </p>
            <div className="flex h-28 items-center justify-center rounded border border-white/10 bg-[#080808] p-3">
              <img
                src={b[slot.key]}
                alt={slot.label}
                className="max-h-20 max-w-full object-contain"
              />
            </div>
            <select
              value={b[slot.key]}
              onChange={(e) => updateBranding({ [slot.key]: e.target.value })}
              className="h-9 w-full rounded border border-white/15 bg-[#080808] px-2 text-white"
            >
              {imageAssets.map((a) => (
                <option key={a.id} value={a.url}>
                  {a.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={uploadingSlot === slot.key}
              onClick={() => {
                setActiveSlot(slot.key);
                fileRef.current?.click();
              }}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded border border-[#FFDE00]/60 bg-[#1B1B1B] font-bold text-[#FFDE00] hover:bg-[#FFDE00] hover:text-[#080808] cursor-pointer"
            >
              {uploadingSlot === slot.key ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Upload New File
            </button>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={confirmPublish}
        title="Publish Branding & Logos?"
        description="Your updated brand identity, logos, and browser favicon will immediately take effect across the live website."
        confirmLabel="Publish Branding"
        busy={busy}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={() => void handlePublish()}
      />
    </div>
  );
}
