import { useState } from 'react';
import { Plus, Save, Trash2, UploadCloud } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { ConfirmDialog } from './ConfirmDialog';

export function ContactManager() {
  const { draftCms, updateDraftState, saveDraftDoc, publishDoc } = useCms();
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const c = draftCms.contact;

  const updateContact = (patch: Partial<typeof c>) => {
    updateDraftState('contact', (prev) => ({
      ...prev,
      contact: { ...prev.contact, ...patch },
    }));
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('contact', 'Published Contact & Branch Information');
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
            Contact Information
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Manage branch address, phone numbers, WhatsApp settings, timings, Google Maps link, and
            social profiles across the entire site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => saveDraftDoc('contact', 'Saved Contact info draft')}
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
            Publish Contact Info
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Branch Identity & Address */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
          <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
            Branch Location &amp; Email
          </h3>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
              Gym Name
            </label>
            <input
              type="text"
              value={c.gymName}
              onChange={(e) => updateContact({ gymName: e.target.value })}
              className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
              Full Address
            </label>
            <textarea
              rows={3}
              value={c.address}
              onChange={(e) => updateContact({ address: e.target.value })}
              className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Short Location Label
              </label>
              <input
                type="text"
                value={c.shortAddress}
                onChange={(e) => updateContact({ shortAddress: e.target.value })}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Official Email
              </label>
              <input
                type="email"
                value={c.email}
                onChange={(e) => updateContact({ email: e.target.value })}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
              Google Maps Directions URL
            </label>
            <input
              type="url"
              value={c.googleMapsUrl}
              onChange={(e) => updateContact({ googleMapsUrl: e.target.value })}
              className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
              Google Maps Search / Embed Query
            </label>
            <input
              type="text"
              value={c.googleMapsEmbedQuery}
              onChange={(e) => updateContact({ googleMapsEmbedQuery: e.target.value })}
              className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
            />
          </div>
        </div>

        {/* WhatsApp & Phones */}
        <div className="space-y-6">
          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
                Phone Numbers
              </h3>
              <button
                type="button"
                onClick={() =>
                  updateContact({
                    phones: [...c.phones, { display: '+91 ', href: 'tel:+91' }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-2.5 py-1 text-[11px] font-bold uppercase text-white hover:border-[#FFDE00] cursor-pointer"
              >
                <Plus className="h-3 w-3" /> Add Phone
              </button>
            </div>

            <div className="space-y-2.5">
              {c.phones.map((ph, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={ph.display}
                    onChange={(e) => {
                      const next = [...c.phones];
                      const cleanDigits = e.target.value.replace(/[^+\d]/g, '');
                      next[idx] = {
                        display: e.target.value,
                        href: cleanDigits ? `tel:${cleanDigits}` : ph.href,
                      };
                      updateContact({ phones: next });
                    }}
                    placeholder="+91 92346 66007"
                    className="col-span-6 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={ph.href}
                    onChange={(e) => {
                      const next = [...c.phones];
                      next[idx] = { ...next[idx], href: e.target.value };
                      updateContact({ phones: next });
                    }}
                    placeholder="tel:+919234666007"
                    className="col-span-5 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-xs text-[#B8B8B8] focus:border-[#FFDE00] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateContact({ phones: c.phones.filter((_, i) => i !== idx) })
                    }
                    className="col-span-1 flex items-center justify-center rounded-[4px] border border-white/10 text-red-400 hover:bg-red-500/15 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
            <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
              WhatsApp Integration
            </h3>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                WhatsApp Number (Country code + digits, no +)
              </label>
              <input
                type="text"
                value={c.whatsappNumber}
                onChange={(e) =>
                  updateContact({ whatsappNumber: e.target.value.replace(/\D/g, '') })
                }
                placeholder="919234666007"
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                Default WhatsApp Message
              </label>
              <textarea
                rows={2}
                value={c.whatsappDefaultMessage}
                onChange={(e) => updateContact({ whatsappDefaultMessage: e.target.value })}
                className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Opening Hours */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
              Opening Hours
            </h3>
            <button
              type="button"
              onClick={() =>
                updateContact({
                  openingHours: [...c.openingHours, { days: 'Sunday', time: '7:00 AM - 2:00 PM' }],
                })
              }
              className="inline-flex items-center gap-1 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-2.5 py-1 text-[11px] font-bold uppercase text-white hover:border-[#FFDE00] cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Add Schedule Row
            </button>
          </div>
          <div className="space-y-2.5">
            {c.openingHours.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  value={row.days}
                  onChange={(e) => {
                    const next = [...c.openingHours];
                    next[idx] = { ...next[idx], days: e.target.value };
                    updateContact({ openingHours: next });
                  }}
                  placeholder="Monday – Saturday"
                  className="col-span-5 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
                <input
                  type="text"
                  value={row.time}
                  onChange={(e) => {
                    const next = [...c.openingHours];
                    next[idx] = { ...next[idx], time: e.target.value };
                    updateContact({ openingHours: next });
                  }}
                  placeholder="6:00 AM – 10:00 PM"
                  className="col-span-6 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContact({
                      openingHours: c.openingHours.filter((_, i) => i !== idx),
                    })
                  }
                  className="col-span-1 flex items-center justify-center rounded-[4px] border border-white/10 text-red-400 hover:bg-red-500/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Social Links */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#FFDE00]">
              Social Media Profiles
            </h3>
            <button
              type="button"
              onClick={() =>
                updateContact({
                  socialLinks: [
                    ...c.socialLinks,
                    { id: `soc-${Date.now()}`, platform: 'Instagram', url: 'https://instagram.com/' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-2.5 py-1 text-[11px] font-bold uppercase text-white hover:border-[#FFDE00] cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Add Social
            </button>
          </div>

          <div className="space-y-2.5">
            {c.socialLinks.map((soc, idx) => (
              <div key={soc.id} className="grid grid-cols-12 gap-2">
                <input
                  type="text"
                  value={soc.platform}
                  onChange={(e) => {
                    const next = [...c.socialLinks];
                    next[idx] = { ...next[idx], platform: e.target.value };
                    updateContact({ socialLinks: next });
                  }}
                  placeholder="Instagram"
                  className="col-span-4 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
                <input
                  type="url"
                  value={soc.url}
                  onChange={(e) => {
                    const next = [...c.socialLinks];
                    next[idx] = { ...next[idx], url: e.target.value };
                    updateContact({ socialLinks: next });
                  }}
                  placeholder="https://..."
                  className="col-span-7 rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateContact({
                      socialLinks: c.socialLinks.filter((_, i) => i !== idx),
                    })
                  }
                  className="col-span-1 flex items-center justify-center rounded-[4px] border border-white/10 text-red-400 hover:bg-red-500/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmPublish}
        busy={busy}
        title="Publish Contact Information?"
        description="Updated branch phone numbers, address, WhatsApp number, and opening hours will immediately reflect across Header, Contact page, and floating WhatsApp button."
        confirmLabel="Publish Now"
        onConfirm={handlePublish}
        onCancel={() => setConfirmPublish(false)}
      />
    </div>
  );
}
