import React, { useRef, useState } from 'react';
import { Loader2, Play, Plus, Save, Trash2, Upload, UploadCloud } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { parseSafeVideoEmbed } from '../../cms/sanitize';
import type { GalleryVideoCategory, GalleryVideoItem } from '../../data/galleryData';
import { ConfirmDialog } from './ConfirmDialog';

const VIDEO_CATEGORIES: GalleryVideoCategory[] = [
  'Gym Tour',
  'Workout Sessions',
  'Fitness Activities',
  'Training Videos',
  'Gym Promotional Videos',
];

export function VideoManager() {
  const {
    draftCms,
    mediaAssets,
    uploadMedia,
    updateDraftState,
    saveDraftDoc,
    publishDoc,
    showToast,
  } = useCms();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GalleryVideoCategory>('Gym Tour');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState(
    mediaAssets.find((m) => m.kind === 'image')?.url || '',
  );
  const [uploading, setUploading] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const videos = draftCms.gallery.videos;
  const imageAssets = mediaAssets.filter((m) => m.kind === 'image');

  const handleUploadVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMedia(file, {
        title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
        altText: title.trim() || file.name,
        description,
        category: 'Videos',
      });
      setVideoUrl(asset.url);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploading(false);
      if (videoInputRef.current) videoInputRef.current.value = '';
    }
  };

  const handleAddVideo = () => {
    if (!title.trim()) {
      showToast('error', 'Please enter a video title.');
      return;
    }
    const parsed = videoUrl.trim() ? parseSafeVideoEmbed(videoUrl.trim()) : null;
    if (videoUrl.trim() && !parsed) {
      showToast(
        'error',
        'Invalid video URL. Only YouTube, Vimeo, or direct MP4/WEBM URLs are permitted.',
      );
      return;
    }

    const newItem: GalleryVideoItem = {
      id: `vid-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || "Official Gold's Gym Dhanbad fitness video.",
      category,
      thumbnailUrl: thumbnailUrl || imageAssets[0]?.url || '',
      thumbnailAlt: title.trim(),
      videoUrl: videoUrl.trim() || null,
      videoType: parsed?.provider === 'direct' ? 'mp4' : 'youtube',
      duration: parsed ? 'HD' : 'Coming Soon',
      uploadDate: new Date().toISOString().slice(0, 10),
      published: true,
      displayOrder: videos.length + 1,
      isPlaceholder: !videoUrl.trim(),
    };

    updateDraftState('gallery', (prev) => {
      prev.gallery.videos.unshift(newItem);
      return prev;
    });

    setTitle('');
    setDescription('');
    setVideoUrl('');
    showToast('success', `Added "${newItem.title}" to Gallery Videos draft.`);
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('gallery', 'Published Video Manager updates');
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-black uppercase text-white">Video Manager</h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Upload MP4/WEBM videos or embed verified YouTube/Vimeo clips with custom thumbnails.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void saveDraftDoc('gallery', 'Saved Video Manager draft')}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-[#FFDE00] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" /> Publish Videos
          </button>
        </div>
      </div>

      {/* Add Video Form */}
      <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4 text-xs">
        <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
          Add New Video
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block font-bold text-white/80">Video Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Gold's Gym Dhanbad Strength Floor Tour"
              className="mt-1 h-10 w-full rounded border border-white/15 bg-[#080808] px-3 text-white"
            />
          </div>
          <div>
            <label className="block font-bold text-white/80">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GalleryVideoCategory)}
              className="mt-1 h-10 w-full rounded border border-white/15 bg-[#080808] px-3 text-white"
            >
              {VIDEO_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-white/80">
              YouTube / Vimeo URL or Upload MP4/WEBM
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or uploaded /uploads/cms/..."
                className="h-10 flex-1 rounded border border-white/15 bg-[#080808] px-3 text-white"
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/mp4,video/webm"
                onChange={handleUploadVideoFile}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => videoInputRef.current?.click()}
                className="inline-flex h-10 items-center gap-1.5 rounded border border-[#FFDE00]/60 bg-[#1B1B1B] px-3 font-bold text-[#FFDE00] cursor-pointer"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                Upload
              </button>
            </div>
          </div>
          <div>
            <label className="block font-bold text-white/80">Video Thumbnail</label>
            <select
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              className="mt-1 h-10 w-full rounded border border-white/15 bg-[#080808] px-3 text-white"
            >
              {imageAssets.map((a) => (
                <option key={a.id} value={a.url}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block font-bold text-white/80">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full rounded border border-white/15 bg-[#080808] p-2.5 text-white"
          />
        </div>
        <button
          type="button"
          onClick={handleAddVideo}
          className="inline-flex h-10 items-center gap-1.5 rounded bg-[#FFDE00] px-5 font-extrabold uppercase text-[#080808] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Video to Catalog
        </button>
      </div>

      {/* Existing Videos */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => (
          <div
            key={v.id}
            className="overflow-hidden rounded-[6px] border border-white/10 bg-[#141414] flex flex-col"
          >
            <div className="relative aspect-video bg-[#080808]">
              <img
                src={v.thumbnailUrl}
                alt={v.thumbnailAlt}
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/75 border border-[#FFDE00] text-[#FFDE00]">
                  <Play className="h-5 w-5 ml-0.5" />
                </span>
              </div>
              <span className="absolute left-2 top-2 rounded bg-black/80 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFDE00]">
                {v.category}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col gap-2 text-xs">
              <input
                type="text"
                value={v.title}
                onChange={(e) =>
                  updateDraftState('gallery', (prev) => {
                    prev.gallery.videos = prev.gallery.videos.map((item) =>
                      item.id === v.id ? { ...item, title: e.target.value } : item,
                    );
                    return prev;
                  })
                }
                className="h-8 w-full rounded border border-white/10 bg-[#080808] px-2 font-bold text-white"
              />
              <input
                type="text"
                value={v.videoUrl || ''}
                placeholder="Paste YouTube/Vimeo/MP4 URL..."
                onChange={(e) =>
                  updateDraftState('gallery', (prev) => {
                    prev.gallery.videos = prev.gallery.videos.map((item) =>
                      item.id === v.id
                        ? { ...item, videoUrl: e.target.value || null, isPlaceholder: !e.target.value }
                        : item,
                    );
                    return prev;
                  })
                }
                className="h-8 w-full rounded border border-white/10 bg-[#080808] px-2 text-[#B8B8B8]"
              />
              <div className="mt-auto flex items-center justify-between pt-2">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={v.published}
                    onChange={(e) =>
                      updateDraftState('gallery', (prev) => {
                        prev.gallery.videos = prev.gallery.videos.map((item) =>
                          item.id === v.id ? { ...item, published: e.target.checked } : item,
                        );
                        return prev;
                      })
                    }
                    className="accent-[#FFDE00]"
                  />
                  <span>Published</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateDraftState('gallery', (prev) => {
                      prev.gallery.videos = prev.gallery.videos.filter((item) => item.id !== v.id);
                      return prev;
                    })
                  }
                  className="rounded p-1.5 text-red-400 hover:bg-red-500/15 cursor-pointer"
                  title="Delete Video"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={confirmPublish}
        title="Publish Video Updates?"
        description="Your updated video gallery will go live immediately on the public Gallery page."
        confirmLabel="Publish Videos"
        busy={busy}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={() => void handlePublish()}
      />
    </div>
  );
}
