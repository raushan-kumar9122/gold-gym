import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  UploadCloud,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsServiceRecord } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

export function ServicesManager() {
  const {
    draftCms,
    mediaAssets,
    updateDraftState,
    saveDraftDoc,
    publishDoc,
    uploadMedia,
    showToast,
  } = useCms();

  const services = [...draftCms.services].sort((a, b) => a.displayOrder - b.displayOrder);
  const [selectedId, setSelectedId] = useState<string | null>(services[0]?.id ?? null);
  const [pendingDelete, setPendingDelete] = useState<CmsServiceRecord | null>(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const selected = services.find((s) => s.id === selectedId) ?? services[0] ?? null;
  const imageAssets = mediaAssets.filter((m) => m.kind === 'image');

  const updateServices = (updater: (list: CmsServiceRecord[]) => CmsServiceRecord[]) => {
    updateDraftState('services', (prev) => ({
      ...prev,
      services: updater(prev.services),
    }));
  };

  const updateOne = (id: string, patch: Partial<CmsServiceRecord>) => {
    updateServices((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const moveService = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= services.length) return;
    const reordered = [...services];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);
    updateServices(() =>
      reordered.map((item, i) => ({
        ...item,
        displayOrder: i + 1,
        number: String(i + 1).padStart(2, '0'),
      })),
    );
  };

  const handleAddService = () => {
    const nextOrder = services.length + 1;
    const newSvc: CmsServiceRecord = {
      id: `service-${Date.now()}`,
      number: String(nextOrder).padStart(2, '0'),
      name: 'NEW FITNESS SERVICE',
      eyebrow: 'TRAINING PROGRAM',
      heading: 'NEW FITNESS SERVICE',
      description:
        "Describe this training program, coaching methodology, and member benefits at Gold's Gym Dhanbad.",
      image: imageAssets[0]?.url || '/assets/aistudio/gym-strength.jpg',
      imageAlt: "Fitness service at Gold's Gym Dhanbad",
      icon: 'Dumbbell',
      category: 'Training',
      buttonText: 'ENQUIRE NOW',
      buttonLink: '#enquire',
      highlights: [
        'Guided training program tailored to your fitness level',
        'Access to commercial-grade training zones',
        'Supportive coaching environment at Bank More, Dhanbad',
      ],
      displayOrder: nextOrder,
      confirmedAvailable: true,
      published: true,
    };
    updateServices((list) => [...list, newSvc]);
    setSelectedId(newSvc.id);
  };

  const handleUploadServiceImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    setUploading(true);
    try {
      const uploaded = await uploadMedia(file, {
        title: selected.name,
        altText: `${selected.name} at Gold's Gym Dhanbad`,
        description: selected.description,
        category: 'Services',
      });
      updateOne(selected.id, { image: uploaded.url, imageAlt: uploaded.altText });
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    updateServices((list) =>
      list
        .filter((s) => s.id !== pendingDelete.id)
        .map((s, i) => ({
          ...s,
          displayOrder: i + 1,
          number: String(i + 1).padStart(2, '0'),
        })),
    );
    if (selected?.id === pendingDelete.id) setSelectedId(null);
    setPendingDelete(null);
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('services', 'Published Services catalog');
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-black uppercase tracking-tight text-white">
            Services Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Add, edit, reorder, and publish training services and fitness programs displayed on the
            Services page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddService}
            className="inline-flex items-center gap-2 rounded-[4px] border border-[#FFDE00]/40 bg-[#FFDE00]/10 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#FFDE00] hover:bg-[#FFDE00]/20 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Service
          </button>
          <button
            type="button"
            onClick={() => saveDraftDoc('services', 'Saved Services draft')}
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
            Publish Services
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Service List */}
        <div className="space-y-2.5 xl:col-span-5">
          {services.map((svc, idx) => {
            const active = selected?.id === svc.id;
            return (
              <div
                key={svc.id}
                onClick={() => setSelectedId(svc.id)}
                className={`flex items-center gap-3 rounded-[6px] border p-3 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#FFDE00] bg-[#1B1B1B]'
                    : 'border-white/10 bg-[#141414] hover:border-white/25'
                }`}
              >
                <img
                  src={svc.image}
                  alt={svc.imageAlt}
                  className="h-14 w-14 shrink-0 rounded-[4px] object-cover bg-black"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-heading text-xs font-black text-[#FFDE00]">
                      {svc.number}
                    </span>
                    <span className="truncate text-sm font-bold text-white">{svc.name}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[#8E8E8E]">
                    <span>{svc.category}</span>
                    {!svc.published && (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white/60">
                        Draft
                      </span>
                    )}
                    {!svc.confirmedAvailable && (
                      <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                        Confirm at Desk
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveService(idx, -1);
                    }}
                    disabled={idx === 0}
                    className="rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveService(idx, 1);
                    }}
                    disabled={idx === services.length - 1}
                    className="rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateOne(svc.id, { published: !svc.published });
                    }}
                    className={`rounded p-1.5 cursor-pointer ${
                      svc.published ? 'text-[#FFDE00]' : 'text-white/40'
                    }`}
                  >
                    {svc.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDelete(svc);
                    }}
                    className="rounded p-1.5 text-red-400/80 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Service Editor */}
        <div className="xl:col-span-7">
          {selected ? (
            <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h3 className="font-heading text-base font-extrabold uppercase tracking-wider text-[#FFDE00]">
                  Editing Service #{selected.number}
                </h3>
                <div className="flex items-center gap-4 text-xs">
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.published}
                      onChange={(e) => updateOne(selected.id, { published: e.target.checked })}
                      className="h-4 w-4 accent-[#FFDE00]"
                    />
                    Published
                  </label>
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.confirmedAvailable}
                      onChange={(e) =>
                        updateOne(selected.id, { confirmedAvailable: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#FFDE00]"
                    />
                    Confirmed Available
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Service Name
                  </label>
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) =>
                      updateOne(selected.id, { name: e.target.value, heading: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Category / Eyebrow
                  </label>
                  <input
                    type="text"
                    value={selected.eyebrow}
                    onChange={(e) =>
                      updateOne(selected.id, { eyebrow: e.target.value, category: e.target.value })
                    }
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={selected.description}
                  onChange={(e) => updateOne(selected.id, { description: e.target.value })}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Key Highlights (One per line)
                </label>
                <textarea
                  rows={4}
                  value={selected.highlights.join('\n')}
                  onChange={(e) =>
                    updateOne(selected.id, {
                      highlights: e.target.value
                        .split('\n')
                        .map((l) => l.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={selected.buttonText}
                    onChange={(e) => updateOne(selected.id, { buttonText: e.target.value })}
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Image Alt Text
                  </label>
                  <input
                    type="text"
                    value={selected.imageAlt}
                    onChange={(e) => updateOne(selected.id, { imageAlt: e.target.value })}
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
              </div>

              {/* Service Image selector + upload */}
              <div className="rounded-[5px] border border-white/10 bg-[#1B1B1B] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Service Feature Image
                  </span>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleUploadServiceImage}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/40 bg-[#FFDE00]/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFDE00] hover:bg-[#FFDE00]/20 cursor-pointer disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Upload className="h-3 w-3" />
                    )}
                    Upload New
                  </button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <img
                    src={selected.image}
                    alt={selected.imageAlt}
                    className="h-24 w-36 rounded-[4px] border border-white/10 object-cover bg-black"
                  />
                  <select
                    value={selected.image}
                    onChange={(e) => updateOne(selected.id, { image: e.target.value })}
                    className="flex-1 rounded-[4px] border border-white/15 bg-[#141414] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  >
                    <option value={selected.image}>Current ({selected.image})</option>
                    {imageAssets.map((a) => (
                      <option key={a.id} value={a.url}>
                        {a.title} ({a.category})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[6px] border border-white/10 bg-[#141414] p-8 text-center text-sm text-[#8E8E8E]">
              Select a service from the left list or add a new service.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        danger
        title="Delete Service?"
        description={`Are you sure you want to delete "${pendingDelete?.name ?? ''}"?`}
        confirmLabel="Delete Service"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={confirmPublish}
        busy={busy}
        title="Publish Services Catalog?"
        description="All updated service cards, descriptions, images, and order will go live on the Services page."
        confirmLabel="Publish Now"
        onConfirm={handlePublish}
        onCancel={() => setConfirmPublish(false)}
      />
    </div>
  );
}
