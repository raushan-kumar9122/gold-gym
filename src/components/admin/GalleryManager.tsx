import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  UploadCloud,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { GalleryPhotoItem, PhotoCategoryId } from '../../data/galleryData';
import { ConfirmDialog } from './ConfirmDialog';

type GalleryBucket = 'featuredPhotos' | 'interiorPhotos' | 'trainingPhotos';

const BUCKET_META: { key: GalleryBucket; label: string; description: string }[] = [
  {
    key: 'featuredPhotos',
    label: 'Featured Grid',
    description: 'Editorial showcase grid displayed at the top of the Gallery page.',
  },
  {
    key: 'interiorPhotos',
    label: 'Gym Interior & Equipment',
    description: 'Dedicated interior facility & workout zone showcase cards.',
  },
  {
    key: 'trainingPhotos',
    label: 'Training & Atmosphere',
    description: 'Action photography covering workouts, personal training, and group fitness.',
  },
];

const PHOTO_CATEGORIES: { id: PhotoCategoryId; label: string }[] = [
  { id: 'gym-interior', label: 'Gym Interior' },
  { id: 'equipment', label: 'Equipment' },
  { id: 'strength-training', label: 'Strength Training' },
  { id: 'cardio', label: 'Cardio' },
  { id: 'training-sessions', label: 'Training Sessions' },
  { id: 'group-fitness', label: 'Group Fitness' },
  { id: 'events', label: 'Events' },
];

export function GalleryManager() {
  const {
    draftCms,
    mediaAssets,
    updateDraftState,
    saveDraftDoc,
    publishDoc,
    uploadMedia,
    showToast,
  } = useCms();

  const [activeBucket, setActiveBucket] = useState<GalleryBucket>('featuredPhotos');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(
    draftCms.gallery.featuredPhotos[0]?.id ?? null,
  );
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<GalleryPhotoItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const photos = [...draftCms.gallery[activeBucket]].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );
  const selectedPhoto = photos.find((p) => p.id === selectedPhotoId) ?? photos[0] ?? null;
  const imageAssets = mediaAssets.filter((m) => m.kind === 'image');

  const switchBucket = (bucket: GalleryBucket) => {
    setActiveBucket(bucket);
    const list = [...draftCms.gallery[bucket]].sort((a, b) => a.displayOrder - b.displayOrder);
    setSelectedPhotoId(list[0]?.id ?? null);
  };

  const updateBucket = (updater: (items: GalleryPhotoItem[]) => GalleryPhotoItem[]) => {
    updateDraftState('gallery', (prev) => ({
      ...prev,
      gallery: {
        ...prev.gallery,
        [activeBucket]: updater(prev.gallery[activeBucket]),
      },
    }));
  };

  const updatePhoto = (id: string, patch: Partial<GalleryPhotoItem>) => {
    updateBucket((items) => items.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= photos.length) return;
    const reordered = [...photos];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);
    const normalized = reordered.map((item, i) => ({ ...item, displayOrder: i + 1 }));
    updateBucket(() => normalized);
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const added: GalleryPhotoItem[] = [];
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const uploaded = await uploadMedia(file, {
          title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          altText: `${file.name.replace(/\.[^.]+$/, '')} at Gold's Gym Dhanbad`,
          description: "Official Gold's Gym Dhanbad facility photograph.",
          category: 'Gallery',
        });
        const newItem: GalleryPhotoItem = {
          id: `gal-${Date.now()}-${i}`,
          title: uploaded.title,
          description: uploaded.description || "Gold's Gym Dhanbad workout space.",
          category: 'gym-interior',
          categoryLabel: 'Gym Interior',
          imageUrl: uploaded.url,
          altText: uploaded.altText,
          uploadDate: new Date().toISOString().slice(0, 10),
          published: true,
          displayOrder: photos.length + i + 1,
          isPlaceholder: false,
          featuredSpan: activeBucket === 'featuredPhotos' ? 'small' : undefined,
        };
        added.push(newItem);
      }
      if (added.length > 0) {
        updateBucket((items) => [...items, ...added]);
        setSelectedPhotoId(added[0].id);
        showToast('success', `Added ${added.length} photo(s) to gallery draft.`);
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddFromLibrary = (assetUrl: string, title: string, altText: string) => {
    const newItem: GalleryPhotoItem = {
      id: `gal-lib-${Date.now()}`,
      title,
      description: "Gold's Gym Dhanbad facility showcase.",
      category: 'gym-interior',
      categoryLabel: 'Gym Interior',
      imageUrl: assetUrl,
      altText: altText || title,
      uploadDate: new Date().toISOString().slice(0, 10),
      published: true,
      displayOrder: photos.length + 1,
      isPlaceholder: false,
      featuredSpan: activeBucket === 'featuredPhotos' ? 'small' : undefined,
    };
    updateBucket((items) => [...items, newItem]);
    setSelectedPhotoId(newItem.id);
  };

  const confirmDeletePhoto = () => {
    if (!pendingDelete) return;
    updateBucket((items) =>
      items
        .filter((p) => p.id !== pendingDelete.id)
        .map((p, i) => ({ ...p, displayOrder: i + 1 })),
    );
    if (selectedPhoto?.id === pendingDelete.id) {
      setSelectedPhotoId(null);
    }
    setPendingDelete(null);
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('gallery', 'Published Gallery photos catalog');
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-black uppercase tracking-tight text-white">
            Gallery Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Upload, categorize, reorder, and publish photos displayed across the Gold&apos;s Gym
            Dhanbad Gallery page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={handleUploadPhotos}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-[4px] border border-[#FFDE00]/40 bg-[#FFDE00]/10 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#FFDE00] hover:bg-[#FFDE00]/20 cursor-pointer disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="h-3.5 w-3.5" />
            )}
            {uploading ? 'Uploading...' : 'Upload Photos'}
          </button>
          <button
            type="button"
            onClick={() => saveDraftDoc('gallery', 'Saved Gallery draft')}
            className="inline-flex items-center gap-2 rounded-[4px] border border-white/15 bg-[#191919] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-white/30 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Publish Gallery
          </button>
        </div>
      </div>

      {/* Bucket tabs */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {BUCKET_META.map((b) => {
          const active = activeBucket === b.key;
          const count = draftCms.gallery[b.key].length;
          return (
            <button
              key={b.key}
              type="button"
              onClick={() => switchBucket(b.key)}
              className={`rounded-[6px] border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#FFDE00] bg-[#191919]'
                  : 'border-white/10 bg-[#141414] hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-heading text-sm font-extrabold uppercase text-white">
                  {b.label}
                </span>
                <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-bold text-[#FFDE00]">
                  {count} photos
                </span>
              </div>
              <p className="mt-1 text-xs text-[#8E8E8E]">{b.description}</p>
            </button>
          );
        })}
      </div>

      {/* Main Split: Photo list + Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-white">
                Photos in {BUCKET_META.find((b) => b.key === activeBucket)?.label}
              </h3>
              <span className="text-xs text-[#8E8E8E]">
                {photos.filter((p) => p.published).length} published / {photos.length} total
              </span>
            </div>

            {photos.length === 0 ? (
              <div className="rounded-[4px] border border-dashed border-white/15 py-12 text-center">
                <ImagePlus className="mx-auto h-8 w-8 text-white/30" />
                <p className="mt-2 text-sm text-[#9A9A9A]">No photos in this gallery group yet.</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#080808] cursor-pointer"
                >
                  Upload First Photo
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {photos.map((photo, idx) => {
                  const isSelected = selectedPhoto?.id === photo.id;
                  return (
                    <div
                      key={photo.id}
                      onClick={() => setSelectedPhotoId(photo.id)}
                      className={`flex items-center gap-3 rounded-[5px] border p-2.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#FFDE00] bg-[#1D1D1D]'
                          : 'border-white/10 bg-[#181818] hover:border-white/25'
                      }`}
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.altText}
                        className="h-14 w-20 shrink-0 rounded-[4px] object-cover bg-black"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-bold text-white">
                            {photo.title}
                          </span>
                          {!photo.published && (
                            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white/60">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#9A9A9A]">
                          {photo.categoryLabel} • Order #{photo.displayOrder}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            movePhoto(idx, -1);
                          }}
                          disabled={idx === 0}
                          title="Move up"
                          className="rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            movePhoto(idx, 1);
                          }}
                          disabled={idx === photos.length - 1}
                          title="Move down"
                          className="rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            updatePhoto(photo.id, { published: !photo.published });
                          }}
                          title={photo.published ? 'Hide from website' : 'Publish to website'}
                          className={`rounded p-1.5 cursor-pointer ${
                            photo.published
                              ? 'text-[#FFDE00] hover:bg-[#FFDE00]/15'
                              : 'text-white/40 hover:bg-white/10'
                          }`}
                        >
                          {photo.published ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDelete(photo);
                          }}
                          title="Remove photo"
                          className="rounded p-1.5 text-red-400/80 hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Pick from Media Library */}
          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-4">
            <h3 className="mb-3 font-heading text-xs font-extrabold uppercase tracking-wider text-white/80">
              Add Existing Image from Media Library
            </h3>
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
              {imageAssets.slice(0, 15).map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => handleAddFromLibrary(asset.url, asset.title, asset.altText)}
                  className="group relative overflow-hidden rounded-[4px] border border-white/10 bg-black text-left hover:border-[#FFDE00] cursor-pointer"
                >
                  <img
                    src={asset.url}
                    alt={asset.altText}
                    className="h-16 w-full object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                    <Plus className="h-5 w-5 text-[#FFDE00]" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Photo Inspector */}
        <div className="xl:col-span-5">
          {selectedPhoto ? (
            <div className="sticky top-20 rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
                  Edit Photo Details
                </h3>
                <span className="text-[11px] font-semibold text-[#8E8E8E]">
                  ID: {selectedPhoto.id}
                </span>
              </div>

              <div className="overflow-hidden rounded-[5px] border border-white/10 bg-black">
                <img
                  src={selectedPhoto.imageUrl}
                  alt={selectedPhoto.altText}
                  className="h-48 w-full object-cover"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Photo Title
                </label>
                <input
                  type="text"
                  value={selectedPhoto.title}
                  onChange={(e) => updatePhoto(selectedPhoto.id, { title: e.target.value })}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Category
                </label>
                <select
                  value={selectedPhoto.category}
                  onChange={(e) => {
                    const catId = e.target.value as PhotoCategoryId;
                    const found = PHOTO_CATEGORIES.find((c) => c.id === catId);
                    updatePhoto(selectedPhoto.id, {
                      category: catId,
                      categoryLabel: found?.label ?? 'Gym Interior',
                    });
                  }}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                >
                  {PHOTO_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Description / Caption
                </label>
                <textarea
                  rows={3}
                  value={selectedPhoto.description}
                  onChange={(e) => updatePhoto(selectedPhoto.id, { description: e.target.value })}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Alt Text (SEO &amp; Accessibility)
                </label>
                <input
                  type="text"
                  value={selectedPhoto.altText}
                  onChange={(e) => updatePhoto(selectedPhoto.id, { altText: e.target.value })}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Replace Image from Library
                </label>
                <select
                  value={selectedPhoto.imageUrl}
                  onChange={(e) =>
                    updatePhoto(selectedPhoto.id, {
                      imageUrl: e.target.value,
                      isPlaceholder: false,
                    })
                  }
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                >
                  <option value={selectedPhoto.imageUrl}>Current Image ({selectedPhoto.imageUrl})</option>
                  {imageAssets.map((a) => (
                    <option key={a.id} value={a.url}>
                      {a.title} ({a.category})
                    </option>
                  ))}
                </select>
              </div>

              {activeBucket === 'featuredPhotos' && (
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Editorial Grid Span
                  </label>
                  <select
                    value={selectedPhoto.featuredSpan || 'small'}
                    onChange={(e) =>
                      updatePhoto(selectedPhoto.id, {
                        featuredSpan: e.target.value as 'large' | 'medium' | 'small',
                      })
                    }
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  >
                    <option value="large">Large Hero Tile</option>
                    <option value="medium">Medium Wide Tile</option>
                    <option value="small">Standard Tile</option>
                  </select>
                </div>
              )}

              <label className="flex items-center justify-between rounded-[4px] border border-white/10 bg-[#1B1B1B] px-3 py-2.5 text-sm text-white cursor-pointer">
                <span>Published on Public Gallery</span>
                <input
                  type="checkbox"
                  checked={selectedPhoto.published}
                  onChange={(e) => updatePhoto(selectedPhoto.id, { published: e.target.checked })}
                  className="h-4 w-4 accent-[#FFDE00]"
                />
              </label>
            </div>
          ) : (
            <div className="rounded-[6px] border border-white/10 bg-[#141414] p-8 text-center text-sm text-[#8E8E8E]">
              Select a photo on the left to edit its title, category, caption, and SEO alt text.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        danger
        title="Remove Gallery Photo?"
        description={`Remove "${pendingDelete?.title ?? ''}" from this gallery group? You can still find uploaded images in the Media Library.`}
        confirmLabel="Remove Photo"
        onConfirm={confirmDeletePhoto}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={confirmPublish}
        busy={busy}
        title="Publish Gallery Changes?"
        description="Your updated photos, order, and captions will immediately go live on the Gold's Gym Dhanbad Gallery page."
        confirmLabel="Publish Now"
        onConfirm={handlePublish}
        onCancel={() => setConfirmPublish(false)}
      />
    </div>
  );
}
