import { useState } from 'react';
import { Save, UploadCloud } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { ConfirmDialog } from './ConfirmDialog';

export function WebsiteSettingsManager() {
  const { draftCms, updateDraftState, saveDraftDoc, publishDoc } = useCms();
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const s = draftCms.site;

  const updateSite = (patch: Partial<typeof s>) => {
    updateDraftState('site', (prev) => ({
      ...prev,
      site: { ...prev.site, ...patch },
    }));
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('site', 'Published Website Settings');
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
            Website Settings
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Control global website behavior, floating WhatsApp button visibility, publishing safety
            prompts, and legal disclaimers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => saveDraftDoc('site', 'Saved Website Settings draft')}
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
            Publish Settings
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-4">
          <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
            Global Toggles &amp; Localization
          </h3>

          <label className="flex items-center justify-between rounded-[5px] border border-white/10 bg-[#1B1B1B] p-4 cursor-pointer">
            <div>
              <span className="block text-sm font-bold text-white">
                Show Floating WhatsApp Button
              </span>
              <span className="text-xs text-[#9A9A9A]">
                Displays the quick WhatsApp enquiry widget on the bottom-right of all public pages.
              </span>
            </div>
            <input
              type="checkbox"
              checked={s.floatingWhatsAppVisible}
              onChange={(e) => updateSite({ floatingWhatsAppVisible: e.target.checked })}
              className="h-4 w-4 accent-[#FFDE00]"
            />
          </label>

          <label className="flex items-center justify-between rounded-[5px] border border-white/10 bg-[#1B1B1B] p-4 cursor-pointer">
            <div>
              <span className="block text-sm font-bold text-white">
                Confirm Before Publishing Live
              </span>
              <span className="text-xs text-[#9A9A9A]">
                Requires confirmation before pushing draft CMS changes to public visitors.
              </span>
            </div>
            <input
              type="checkbox"
              checked={s.confirmBeforePublish}
              onChange={(e) => updateSite({ confirmBeforePublish: e.target.checked })}
              className="h-4 w-4 accent-[#FFDE00]"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Site Language
              </label>
              <select
                value={s.language}
                onChange={(e) => updateSite({ language: e.target.value })}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              >
                <option value="en-IN">English (India)</option>
                <option value="en-US">English (International)</option>
                <option value="hi-IN">Hindi (India)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Branch Timezone
              </label>
              <input
                type="text"
                value={s.timezone}
                onChange={(e) => updateSite({ timezone: e.target.value })}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-4">
          <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
            Membership Pricing Disclaimer
          </h3>
          <p className="text-xs text-[#9A9A9A]">
            Displayed beneath Membership Plans on the public website to keep pricing transparent.
          </p>
          <textarea
            rows={5}
            value={s.pricingDisclaimer}
            onChange={(e) => updateSite({ pricingDisclaimer: e.target.value })}
            className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2.5 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
          />
        </div>
      </div>

      <ConfirmDialog
        open={confirmPublish}
        busy={busy}
        title="Publish Website Settings?"
        description="Your global website configuration and disclaimer updates will take effect live immediately."
        confirmLabel="Publish Now"
        onConfirm={handlePublish}
        onCancel={() => setConfirmPublish(false)}
      />
    </div>
  );
}
