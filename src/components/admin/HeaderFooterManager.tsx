import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2, UploadCloud } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { ConfirmDialog } from './ConfirmDialog';

interface HeaderFooterManagerProps {
  mode: 'header' | 'footer';
}

export function HeaderFooterManager({ mode }: HeaderFooterManagerProps) {
  const { draftCms, mediaAssets, updateDraftState, saveDraftDoc, publishDoc } = useCms();
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const imageAssets = mediaAssets.filter((m) => m.kind === 'image');

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc(mode, `Published ${mode === 'header' ? 'Header' : 'Footer'} configuration`);
      setConfirmPublish(false);
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'header') {
    const h = draftCms.header;
    const sortedNav = [...h.navItems].sort((a, b) => a.order - b.order);

    const updateHeader = (patch: Partial<typeof h>) => {
      updateDraftState('header', (prev) => ({
        ...prev,
        header: { ...prev.header, ...patch },
      }));
    };

    const moveNav = (idx: number, dir: -1 | 1) => {
      const target = idx + dir;
      if (target < 0 || target >= sortedNav.length) return;
      const copy = [...sortedNav];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      updateHeader({ navItems: copy.map((item, i) => ({ ...item, order: i + 1 })) });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-black uppercase text-white">Header Manager</h2>
            <p className="mt-1 text-sm text-[#B8B8B8]">
              Control navigation labels, order, visibility, logo, sticky behavior, and CTA buttons.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void saveDraftDoc('header', 'Saved Header draft')}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-[#FFDE00] cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>
            <button
              type="button"
              onClick={() => setConfirmPublish(true)}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Publish Header
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
              Appearance &amp; Behavior
            </h3>

            <div className="flex flex-wrap gap-6 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={h.visible}
                  onChange={(e) => updateHeader({ visible: e.target.checked })}
                  className="accent-[#FFDE00]"
                />
                <span>Header Visible</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={h.sticky}
                  onChange={(e) => updateHeader({ sticky: e.target.checked })}
                  className="accent-[#FFDE00]"
                />
                <span>Sticky Header on Scroll</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-white/80">Header Logo</label>
              <select
                value={h.logo}
                onChange={(e) => updateHeader({ logo: e.target.value })}
                className="mt-1 h-10 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-xs text-white"
              >
                {imageAssets.map((a) => (
                  <option key={a.id} value={a.url}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-white/80">Header Background</label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={h.headerBackground}
                    onChange={(e) => updateHeader({ headerBackground: e.target.value })}
                    className="h-9 w-10 cursor-pointer rounded border border-white/15 bg-[#080808]"
                  />
                  <input
                    type="text"
                    value={h.headerBackground}
                    onChange={(e) => updateHeader({ headerBackground: e.target.value })}
                    className="h-9 flex-1 rounded-[4px] border border-white/15 bg-[#080808] px-2.5 font-mono text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-white/80">Link Text Color</label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={h.headerTextColor}
                    onChange={(e) => updateHeader({ headerTextColor: e.target.value })}
                    className="h-9 w-10 cursor-pointer rounded border border-white/15 bg-[#080808]"
                  />
                  <input
                    type="text"
                    value={h.headerTextColor}
                    onChange={(e) => updateHeader({ headerTextColor: e.target.value })}
                    className="h-9 flex-1 rounded-[4px] border border-white/15 bg-[#080808] px-2.5 font-mono text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-white/80">Call CTA Label</label>
                <input
                  type="text"
                  value={h.callButtonText}
                  onChange={(e) => updateHeader({ callButtonText: e.target.value })}
                  className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/80">Call CTA Link</label>
                <input
                  type="text"
                  value={h.callButtonLink}
                  onChange={(e) => updateHeader({ callButtonLink: e.target.value })}
                  className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/80">Join CTA Label</label>
                <input
                  type="text"
                  value={h.joinButtonText}
                  onChange={(e) => updateHeader({ joinButtonText: e.target.value })}
                  className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/80">Join CTA Target</label>
                <input
                  type="text"
                  value={h.joinButtonLink}
                  onChange={(e) => updateHeader({ joinButtonLink: e.target.value })}
                  className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-xs text-white"
                />
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-3">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
              Navigation Menu Items
            </h3>
            {sortedNav.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center gap-2 rounded-[4px] border border-white/10 bg-[#1A1A1A] p-3"
              >
                <input
                  type="checkbox"
                  checked={item.visible}
                  onChange={(e) =>
                    updateHeader({
                      navItems: sortedNav.map((n) =>
                        n.id === item.id ? { ...n, visible: e.target.checked } : n,
                      ),
                    })
                  }
                  className="accent-[#FFDE00]"
                  title="Show in navigation"
                />
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) =>
                    updateHeader({
                      navItems: sortedNav.map((n) =>
                        n.id === item.id ? { ...n, label: e.target.value } : n,
                      ),
                    })
                  }
                  className="h-8 flex-1 min-w-[110px] rounded border border-white/15 bg-[#080808] px-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) =>
                    updateHeader({
                      navItems: sortedNav.map((n) =>
                        n.id === item.id ? { ...n, href: e.target.value } : n,
                      ),
                    })
                  }
                  className="h-8 w-28 rounded border border-white/15 bg-[#080808] px-2 font-mono text-xs text-[#FFDE00]"
                />
                <button
                  type="button"
                  onClick={() => moveNav(idx, -1)}
                  className="rounded bg-white/10 p-1.5 text-white hover:text-[#FFDE00] cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveNav(idx, 1)}
                  className="rounded bg-white/10 p-1.5 text-white hover:text-[#FFDE00] cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <ConfirmDialog
          open={confirmPublish}
          title="Publish Header Settings?"
          description="Your updated navigation menu, logo, and CTA buttons will immediately go live across all public pages."
          confirmLabel="Publish Header"
          busy={busy}
          onCancel={() => setConfirmPublish(false)}
          onConfirm={() => void handlePublish()}
        />
      </div>
    );
  }

  // FOOTER MODE
  const f = draftCms.footer;
  const updateFooter = (patch: Partial<typeof f>) => {
    updateDraftState('footer', (prev) => ({
      ...prev,
      footer: { ...prev.footer, ...patch },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-black uppercase text-white">Footer Manager</h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Manage footer visibility, brand summary, address, phones, hours, social links, and
            copyright text.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void saveDraftDoc('footer', 'Saved Footer draft')}
            className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2 text-xs font-bold text-[#FFDE00] cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => setConfirmPublish(true)}
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-4 py-2 text-xs font-extrabold uppercase text-[#080808] cursor-pointer"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Publish Footer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4 text-xs">
          <label className="flex items-center gap-2 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={f.visible}
              onChange={(e) => updateFooter({ visible: e.target.checked })}
              className="accent-[#FFDE00]"
            />
            <span>Show Footer on Public Website</span>
          </label>

          <div>
            <label className="block font-bold text-white/80">Footer Logo</label>
            <select
              value={f.logo}
              onChange={(e) => updateFooter({ logo: e.target.value })}
              className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-white"
            >
              {imageAssets.map((a) => (
                <option key={a.id} value={a.url}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-white/80">About Summary Text</label>
            <textarea
              rows={3}
              value={f.aboutText}
              onChange={(e) => updateFooter({ aboutText: e.target.value })}
              className="mt-1 w-full rounded-[4px] border border-white/15 bg-[#080808] p-2.5 text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-white/80">Address</label>
            <input
              type="text"
              value={f.address}
              onChange={(e) => updateFooter({ address: e.target.value })}
              className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-white/80">Email</label>
              <input
                type="email"
                value={f.email}
                onChange={(e) => updateFooter({ email: e.target.value })}
                className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-white/80">Phones (comma separated)</label>
              <input
                type="text"
                value={f.phones.join(', ')}
                onChange={(e) =>
                  updateFooter({
                    phones: e.target.value
                      .split(',')
                      .map((p) => p.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-white/80">Copyright Notice</label>
            <input
              type="text"
              value={f.copyrightText}
              onChange={(e) => updateFooter({ copyrightText: e.target.value })}
              className="mt-1 h-9 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-white/80">Footer Background</label>
              <input
                type="color"
                value={f.footerBackground}
                onChange={(e) => updateFooter({ footerBackground: e.target.value })}
                className="mt-1 h-9 w-full cursor-pointer rounded border border-white/15 bg-[#080808]"
              />
            </div>
            <div>
              <label className="block font-bold text-white/80">Footer Text Color</label>
              <input
                type="color"
                value={f.footerTextColor}
                onChange={(e) => updateFooter({ footerTextColor: e.target.value })}
                className="mt-1 h-9 w-full cursor-pointer rounded border border-white/15 bg-[#080808]"
              />
            </div>
          </div>
        </div>

        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
              Social Media Links
            </h3>
            <button
              type="button"
              onClick={() =>
                updateFooter({
                  socialLinks: [
                    ...f.socialLinks,
                    { id: `soc-${Date.now()}`, platform: 'Instagram', url: 'https://instagram.com/' },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded bg-white/10 px-2.5 py-1 font-bold text-[#FFDE00] cursor-pointer"
            >
              <Plus className="h-3 w-3" /> Add Link
            </button>
          </div>

          <div className="space-y-2">
            {f.socialLinks.map((soc) => (
              <div key={soc.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={soc.platform}
                  onChange={(e) =>
                    updateFooter({
                      socialLinks: f.socialLinks.map((s) =>
                        s.id === soc.id ? { ...s, platform: e.target.value } : s,
                      ),
                    })
                  }
                  placeholder="Platform"
                  className="h-8 w-28 rounded border border-white/15 bg-[#080808] px-2 text-white"
                />
                <input
                  type="url"
                  value={soc.url}
                  onChange={(e) =>
                    updateFooter({
                      socialLinks: f.socialLinks.map((s) =>
                        s.id === soc.id ? { ...s, url: e.target.value } : s,
                      ),
                    })
                  }
                  placeholder="https://..."
                  className="h-8 flex-1 rounded border border-white/15 bg-[#080808] px-2 text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateFooter({
                      socialLinks: f.socialLinks.filter((s) => s.id !== soc.id),
                    })
                  }
                  className="rounded p-1.5 text-red-400 hover:bg-red-500/15 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFDE00]">
              Quick Navigation Links
            </h3>
            {f.quickLinks.map((ql) => (
              <div key={ql.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={ql.label}
                  onChange={(e) =>
                    updateFooter({
                      quickLinks: f.quickLinks.map((q) =>
                        q.id === ql.id ? { ...q, label: e.target.value } : q,
                      ),
                    })
                  }
                  className="h-8 flex-1 rounded border border-white/15 bg-[#080808] px-2 text-white"
                />
                <input
                  type="text"
                  value={ql.href}
                  onChange={(e) =>
                    updateFooter({
                      quickLinks: f.quickLinks.map((q) =>
                        q.id === ql.id ? { ...q, href: e.target.value } : q,
                      ),
                    })
                  }
                  className="h-8 w-28 rounded border border-white/15 bg-[#080808] px-2 font-mono text-[#FFDE00]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmPublish}
        title="Publish Footer Settings?"
        description="Your updated footer layout, links, and contact details will immediately appear on all public website pages."
        confirmLabel="Publish Footer"
        busy={busy}
        onCancel={() => setConfirmPublish(false)}
        onConfirm={() => void handlePublish()}
      />
    </div>
  );
}
