import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Image as ImageIcon,
  Loader2,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsMediaAsset } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

const CATEGORIES = [
  'All',
  'Branding',
  'Hero Banners',
  'Gym Interior',
  'Equipment',
  'Training Sessions',
  'Cardio',
  'Group Fitness',
  'Facilities',
  'General',
];

const ASSIGN_TARGETS = [
  'Home Hero',
  'About Page Hero',
  'Services Page Hero',
  'Contact Page Hero',
  'Gallery Featured',
  'Header Logo',
  'Footer Logo',
];

export function ImageManager() {
  const {
    mediaAssets,
    publishedCms,
    uploadMedia,
    saveMediaAsset,
    deleteMediaAsset,
    updateDraftState,
    showToast,
  } = useCms();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(mediaAssets[0]?.id ?? null);
  const [uploading, setUploading] = useState(false);
  const [uploadCategory, setUploadCategory] = useState('Gym Interior');
  const [assignTarget, setAssignTarget] = useState(ASSIGN_TARGETS[0]);
  const [deleteCandidate, setDeleteCandidate] = useState<CmsMediaAsset | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const images = useMemo(
    () =>
      mediaAssets.filter((m) => {
        if (m.kind !== 'image') return false;
        if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
        if (
          search.trim() &&
          !`${m.title} ${m.altText} ${m.category}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [mediaAssets, categoryFilter, search],
  );

  const selectedAsset = images.find((a) => a.id === selectedId) ?? images[0] ?? null;

  const isAssetInUse = (url: string): boolean => {
    const serialized = JSON.stringify(publishedCms);
    return serialized.includes(url);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      let lastUploaded: CmsMediaAsset | null = null;
      for (const file of files) {
        lastUploaded = await uploadMedia(file, {
          title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          altText: `${file.name.replace(/\.[^.]+$/, '')} at Gold's Gym Dhanbad`,
          description: '',
          category: uploadCategory,
        });
      }
      if (lastUploaded) setSelectedId(lastUploaded.id);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAssignImage = (asset: CmsMediaAsset) => {
    if (assignTarget === 'Home Hero') {
      updateDraftState('page_home', (prev) => {
        prev.pages.home.sections = prev.pages.home.sections.map((s) =>
          s.builtinKey === 'home_hero'
            ? { ...s, imageUrl: asset.url, imageAlt: asset.altText || asset.title }
            : s,
        );
        return prev;
      });
    } else if (assignTarget === 'About Page Hero') {
      updateDraftState('page_about', (prev) => {
        prev.pages.about.sections = prev.pages.about.sections.map((s) =>
          s.builtinKey === 'about_hero' ? { ...s, imageUrl: asset.url, imageAlt: asset.altText } : s,
        );
        return prev;
      });
    } else if (assignTarget === 'Services Page Hero') {
      updateDraftState('page_services', (prev) => {
        prev.pages.services.sections = prev.pages.services.sections.map((s) =>
          s.builtinKey === 'services_hero'
            ? { ...s, imageUrl: asset.url, imageAlt: asset.altText }
            : s,
        );
        return prev;
      });
    } else if (assignTarget === 'Contact Page Hero') {
      updateDraftState('page_contact', (prev) => {
        prev.pages.contact.sections = prev.pages.contact.sections.map((s) =>
          s.builtinKey === 'contact_hero'
            ? { ...s, imageUrl: asset.url, imageAlt: asset.altText }
            : s,
        );
        return prev;
      });
    } else if (assignTarget === 'Header Logo') {
      updateDraftState('header', (prev) => ({
        ...prev,
        header: { ...prev.header, logo: asset.url },
      }));
    } else if (assignTarget === 'Footer Logo') {
      updateDraftState('footer', (prev) => ({
        ...prev,
        footer: { ...prev.footer, logo: asset.url },
      }));
    } else if (assignTarget === 'Gallery Featured') {
      updateDraftState('gallery', (prev) => {
        prev.gallery.featuredPhotos.unshift({
          id: `gal-${Date.now()}`,
          title: asset.title,
          description: asset.description || "Gold's Gym Dhanbad photo",
          category: 'gym-interior',
          categoryLabel: 'GYM INTERIOR',
          imageUrl: asset.url,
          altText: asset.altText || asset.title,
          uploadDate: new Date().toISOString().slice(0, 10),
          published: true,
          displayOrder: 0,
          isPlaceholder: false,
        });
        return prev;
      });
    }

    const updatedTargets = Array.from(new Set([...asset.assignedTargets, assignTarget]));
    void saveMediaAsset({ ...asset, assignedTargets: updatedTargets });
    showToast(
      'success',
      `Assigned "${asset.title}" to ${assignTarget} draft. Remember to Publish to make it live!`,
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteCandidate) return;
    setBusy(true);
    try {
      await deleteMediaAsset(deleteCandidate);
      setDeleteCandidate(null);
      setSelectedId(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-black uppercase text-white">
            Image Manager &amp; Media Library
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Upload JPG, PNG, WEBP, or sanitized SVG images, edit SEO alt text, and assign visuals to
            any website section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={uploadCategory}
            onChange={(e) => setUploadCategory(e.target.value)}
            aria-label="Upload category"
            className="h-10 rounded-[4px] border border-white/15 bg-[#141414] px-3 text-xs text-white"
          >
            {CATEGORIES.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer disabled:opacity-60"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Uploading...' : 'Upload Images'}
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 rounded-[6px] border border-white/10 bg-[#141414] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search images by title, alt text, or category..."
            className="h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] pl-9 pr-3 text-xs text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-[4px] px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#FFDE00] text-[#080808]'
                  : 'bg-[#1D1D1D] text-white/75 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid + Inspector */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.length === 0 ? (
            <div className="col-span-full rounded-[6px] border border-dashed border-white/15 p-10 text-center text-xs text-[#B8B8B8]">
              <ImageIcon className="mx-auto mb-2 h-6 w-6 text-white/30" />
              No images match your current filter.
            </div>
          ) : (
            images.map((asset) => {
              const isSelected = selectedAsset?.id === asset.id;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setSelectedId(asset.id)}
                  className={`group overflow-hidden rounded-[6px] border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#FFDE00] ring-1 ring-[#FFDE00]'
                      : 'border-white/10 hover:border-white/30'
                  } bg-[#141414]`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#080808]">
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.title}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      style={{ objectPosition: asset.focalPosition || 'center' }}
                    />
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-bold text-white">{asset.title}</p>
                    <p className="truncate text-[10px] text-[#B8B8B8]">{asset.category}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected Image Inspector */}
        <div className="lg:col-span-4 rounded-[6px] border border-white/10 bg-[#141414] p-4 space-y-4 h-fit">
          {!selectedAsset ? (
            <p className="text-xs text-[#B8B8B8]">Select an image to edit metadata or assign it.</p>
          ) : (
            <>
              <div className="overflow-hidden rounded-[4px] border border-white/10 bg-[#080808] aspect-[16/10]">
                <img
                  src={selectedAsset.url}
                  alt={selectedAsset.altText}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-white/80">Image Title</label>
                  <input
                    type="text"
                    value={selectedAsset.title}
                    onChange={(e) =>
                      void saveMediaAsset({ ...selectedAsset, title: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded border border-white/15 bg-[#080808] px-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/80">SEO Alt Text</label>
                  <input
                    type="text"
                    value={selectedAsset.altText}
                    onChange={(e) =>
                      void saveMediaAsset({ ...selectedAsset, altText: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded border border-white/15 bg-[#080808] px-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white/80">Focal Position</label>
                  <select
                    value={selectedAsset.focalPosition || 'center'}
                    onChange={(e) =>
                      void saveMediaAsset({ ...selectedAsset, focalPosition: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded border border-white/15 bg-[#080808] px-2 text-white"
                  >
                    <option value="center">Center</option>
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>

                {/* Assign to Section */}
                <div className="border-t border-white/10 pt-3 space-y-2">
                  <label className="block font-bold text-[#FFDE00] uppercase tracking-wider">
                    Assign Image To Website
                  </label>
                  <select
                    value={assignTarget}
                    onChange={(e) => setAssignTarget(e.target.value)}
                    className="h-9 w-full rounded border border-white/15 bg-[#080808] px-2 text-white"
                  >
                    {ASSIGN_TARGETS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleAssignImage(selectedAsset)}
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded bg-[#FFDE00] text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Assign to {assignTarget}
                  </button>
                </div>

                {!selectedAsset.id.startsWith('builtin-') && (
                  <button
                    type="button"
                    onClick={() => setDeleteCandidate(selectedAsset)}
                    className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded border border-red-500/40 bg-red-500/10 text-xs font-bold text-red-300 hover:bg-red-500 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Image
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleteCandidate !== null}
        title="Delete Image Permanently?"
        description={
          deleteCandidate
            ? isAssetInUse(deleteCandidate.url)
              ? `"${deleteCandidate.title}" appears to be referenced by your published website. Deleting it may create a broken image unless replaced. Continue?`
              : `Remove "${deleteCandidate.title}" from the Media Library and server storage?`
            : ''
        }
        confirmLabel="Delete Image"
        danger
        busy={busy}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
