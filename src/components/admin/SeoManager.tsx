import { useState } from 'react';
import { Globe, Save, Search, UploadCloud } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsPageSlug } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

interface SeoManagerProps {
  initialSlug?: CmsPageSlug;
}

const PAGE_SLUGS: { slug: CmsPageSlug; label: string; route: string }[] = [
  { slug: 'home', label: 'Home Page', route: '/' },
  { slug: 'about', label: 'About Us', route: '/about' },
  { slug: 'services', label: 'Services', route: '/services' },
  { slug: 'gallery', label: 'Gallery', route: '/gallery' },
  { slug: 'contact', label: 'Contact Us', route: '/contact' },
];

export function SeoManager({ initialSlug = 'home' }: SeoManagerProps) {
  const { draftCms, mediaAssets, updateDraftState, saveDraftDoc, publishDoc } = useCms();
  const [slug, setSlug] = useState<CmsPageSlug>(initialSlug);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const seo = draftCms.seo[slug];
  const currentMeta = PAGE_SLUGS.find((p) => p.slug === slug) ?? PAGE_SLUGS[0];
  const imageAssets = mediaAssets.filter((m) => m.kind === 'image');

  const updateSeo = (patch: Partial<typeof seo>) => {
    updateDraftState('seo', (prev) => ({
      ...prev,
      seo: {
        ...prev.seo,
        [slug]: {
          ...prev.seo[slug],
          ...patch,
        },
      },
    }));
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('seo', 'Published SEO metadata across website pages');
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  const titleLength = seo.title.length;
  const descLength = seo.metaDescription.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-black uppercase tracking-tight text-white">
            SEO &amp; Social Sharing Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Customize search titles, meta descriptions, Open Graph previews, and canonical URLs for
            every page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => saveDraftDoc('seo', 'Saved SEO metadata draft')}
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
            Publish SEO
          </button>
        </div>
      </div>

      {/* Page Tabs */}
      <div className="flex flex-wrap gap-2">
        {PAGE_SLUGS.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => setSlug(p.slug)}
            className={`rounded-[4px] border px-4 py-2 text-xs font-extrabold uppercase tracking-wider cursor-pointer ${
              slug === p.slug
                ? 'border-[#FFDE00] bg-[#FFDE00] text-[#080808]'
                : 'border-white/15 bg-[#141414] text-white/80 hover:border-white/30'
            }`}
          >
            {p.label} ({p.route})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form Fields */}
        <div className="space-y-4 rounded-[6px] border border-white/10 bg-[#141414] p-6 xl:col-span-7">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Page SEO Title
              </label>
              <span
                className={`text-[11px] font-semibold ${
                  titleLength > 60 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {titleLength} / 60 chars
              </span>
            </div>
            <input
              type="text"
              value={seo.title}
              onChange={(e) => updateSeo({ title: e.target.value })}
              className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Meta Description
              </label>
              <span
                className={`text-[11px] font-semibold ${
                  descLength > 160 ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                {descLength} / 160 chars
              </span>
            </div>
            <textarea
              rows={3}
              value={seo.metaDescription}
              onChange={(e) => updateSeo({ metaDescription: e.target.value })}
              className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Focus Keyword
              </label>
              <input
                type="text"
                value={seo.focusKeyword}
                onChange={(e) => updateSeo({ focusKeyword: e.target.value })}
                placeholder="e.g., Gold's Gym Dhanbad"
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Canonical Path / URL
              </label>
              <input
                type="text"
                value={seo.canonicalUrl}
                onChange={(e) => updateSeo({ canonicalUrl: e.target.value })}
                placeholder={currentMeta.route}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 space-y-4">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-wider text-[#FFDE00]">
              Open Graph &amp; Social Card
            </h3>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                OG Share Title
              </label>
              <input
                type="text"
                value={seo.ogTitle}
                onChange={(e) => updateSeo({ ogTitle: e.target.value })}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                OG Share Description
              </label>
              <textarea
                rows={2}
                value={seo.ogDescription}
                onChange={(e) => updateSeo({ ogDescription: e.target.value })}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Social Preview Image
                </label>
                <select
                  value={seo.socialImage}
                  onChange={(e) => updateSeo({ socialImage: e.target.value })}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                >
                  <option value={seo.socialImage}>Current ({seo.socialImage || 'None'})</option>
                  {imageAssets.map((a) => (
                    <option key={a.id} value={a.url}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Social Image Alt Text
                </label>
                <input
                  type="text"
                  value={seo.imageAlt}
                  onChange={(e) => updateSeo({ imageAlt: e.target.value })}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Google Search & Social Previews */}
        <div className="space-y-5 xl:col-span-5">
          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FFDE00]">
              <Search className="h-4 w-4" />
              Google Search Snippet Preview
            </div>
            <div className="rounded-[6px] bg-white p-4 text-left">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Globe className="h-3.5 w-3.5 text-slate-400" />
                <span>goldsgymdhanbad.com{currentMeta.route}</span>
              </div>
              <p className="mt-1 text-lg font-medium leading-snug text-[#1a0dab] hover:underline">
                {seo.title || "Gold's Gym Dhanbad"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#4d5156]">
                {seo.metaDescription || 'Add a compelling meta description for search results.'}
              </p>
            </div>
          </div>

          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
            <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#FFDE00]">
              Social Share Card Preview
            </div>
            <div className="overflow-hidden rounded-[6px] border border-white/15 bg-[#0C0C0C]">
              {seo.socialImage && (
                <img
                  src={seo.socialImage}
                  alt={seo.imageAlt || seo.ogTitle}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-4">
                <p className="text-[11px] uppercase tracking-wider text-[#8E8E8E]">
                  GOLDSGYMDHANBAD.COM
                </p>
                <p className="mt-1 font-heading text-sm font-extrabold text-white">
                  {seo.ogTitle || seo.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-[#B8B8B8]">
                  {seo.ogDescription || seo.metaDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmPublish}
        busy={busy}
        title="Publish SEO Settings?"
        description="Updated meta titles, descriptions, and Open Graph tags will immediately update across all live website routes."
        confirmLabel="Publish Now"
        onConfirm={handlePublish}
        onCancel={() => setConfirmPublish(false)}
      />
    </div>
  );
}
