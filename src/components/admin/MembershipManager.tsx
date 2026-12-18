import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Save,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsMembershipPlanRecord } from '../../cms/types';
import { ConfirmDialog } from './ConfirmDialog';

export function MembershipManager() {
  const { draftCms, updateDraftState, saveDraftDoc, publishDoc } = useCms();

  const plans = [...draftCms.memberships].sort((a, b) => a.displayOrder - b.displayOrder);
  const [selectedId, setSelectedId] = useState<string | null>(plans[0]?.id ?? null);
  const [pendingDelete, setPendingDelete] = useState<CmsMembershipPlanRecord | null>(null);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [busy, setBusy] = useState(false);

  const selected = plans.find((p) => p.id === selectedId) ?? plans[0] ?? null;

  const updatePlans = (updater: (list: CmsMembershipPlanRecord[]) => CmsMembershipPlanRecord[]) => {
    updateDraftState('memberships', (prev) => ({
      ...prev,
      memberships: updater(prev.memberships),
    }));
  };

  const updateOne = (id: string, patch: Partial<CmsMembershipPlanRecord>) => {
    updatePlans((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const movePlan = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= plans.length) return;
    const reordered = [...plans];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(target, 0, moved);
    updatePlans(() => reordered.map((item, i) => ({ ...item, displayOrder: i + 1 })));
  };

  const handleAddPlan = () => {
    const newPlan: CmsMembershipPlanRecord = {
      id: `plan-${Date.now()}`,
      name: 'NEW MEMBERSHIP PLAN',
      regularPrice: 'Contact Front Desk',
      promoPrice: '',
      duration: '3 Months',
      description: 'Flexible access to strength, cardio, and group training facilities.',
      benefits: [
        'Full Gym Floor Access',
        'Cardio & Strength Equipment Zones',
        'Locker & Shower Facilities',
      ],
      ctaLabel: 'ENQUIRE NOW',
      highlightLabel: '',
      featured: false,
      verified: false,
      published: true,
      displayOrder: plans.length + 1,
    };
    updatePlans((list) => [...list, newPlan]);
    setSelectedId(newPlan.id);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    updatePlans((list) =>
      list
        .filter((p) => p.id !== pendingDelete.id)
        .map((p, i) => ({ ...p, displayOrder: i + 1 })),
    );
    if (selected?.id === pendingDelete.id) setSelectedId(null);
    setPendingDelete(null);
  };

  const handlePublish = async () => {
    setBusy(true);
    try {
      await publishDoc('memberships', 'Published Membership plans');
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
            Membership Manager
          </h2>
          <p className="mt-1 text-sm text-[#B8B8B8]">
            Manage membership plans, promotional pricing, benefits, featured badges, and live
            visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddPlan}
            className="inline-flex items-center gap-2 rounded-[4px] border border-[#FFDE00]/40 bg-[#FFDE00]/10 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#FFDE00] hover:bg-[#FFDE00]/20 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Plan
          </button>
          <button
            type="button"
            onClick={() => saveDraftDoc('memberships', 'Saved Membership plans draft')}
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
            Publish Plans
          </button>
        </div>
      </div>

      {/* Pricing transparency notice */}
      <div className="flex items-start gap-3 rounded-[6px] border border-[#FFDE00]/30 bg-[#FFDE00]/10 p-4 text-xs text-white/90">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFDE00]" />
        <p className="leading-relaxed">
          <strong>Pricing Verification Control:</strong> Plans with{' '}
          <span className="font-bold text-[#FFDE00]">Verified Official Price</span> unchecked will
          automatically display an &ldquo;Indicative / Confirm at Front Desk&rdquo; badge on the
          public website so visitors never mistake placeholder fees for confirmed branch tariffs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Plans List */}
        <div className="space-y-3 xl:col-span-5">
          {plans.map((plan, idx) => {
            const active = selected?.id === plan.id;
            return (
              <div
                key={plan.id}
                onClick={() => setSelectedId(plan.id)}
                className={`rounded-[6px] border p-4 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#FFDE00] bg-[#1B1B1B]'
                    : 'border-white/10 bg-[#141414] hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-sm font-black uppercase text-white">
                        {plan.name}
                      </span>
                      {plan.featured && (
                        <Star className="h-3.5 w-3.5 fill-[#FFDE00] text-[#FFDE00]" />
                      )}
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#FFDE00]">
                      {plan.promoPrice ? `${plan.promoPrice} (Reg. ${plan.regularPrice})` : plan.regularPrice}{' '}
                      <span className="text-[#8E8E8E]">• {plan.duration}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          plan.published
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {plan.published ? 'Published' : 'Hidden'}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          plan.verified
                            ? 'bg-[#FFDE00]/15 text-[#FFDE00]'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {plan.verified ? 'Verified Price' : 'Indicative'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        movePlan(idx, -1);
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
                        movePlan(idx, 1);
                      }}
                      disabled={idx === plans.length - 1}
                      className="rounded p-1.5 text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateOne(plan.id, { published: !plan.published });
                      }}
                      className={`rounded p-1.5 cursor-pointer ${
                        plan.published ? 'text-[#FFDE00]' : 'text-white/40'
                      }`}
                    >
                      {plan.published ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingDelete(plan);
                      }}
                      className="rounded p-1.5 text-red-400/80 hover:bg-red-500/15 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Plan Editor */}
        <div className="xl:col-span-7">
          {selected ? (
            <div className="rounded-[6px] border border-white/10 bg-[#141414] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <h3 className="font-heading text-base font-extrabold uppercase tracking-wider text-[#FFDE00]">
                  Edit Plan Details
                </h3>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.featured}
                      onChange={(e) => updateOne(selected.id, { featured: e.target.checked })}
                      className="h-4 w-4 accent-[#FFDE00]"
                    />
                    Featured Plan
                  </label>
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.verified}
                      onChange={(e) => updateOne(selected.id, { verified: e.target.checked })}
                      className="h-4 w-4 accent-[#FFDE00]"
                    />
                    Verified Official Price
                  </label>
                  <label className="flex items-center gap-2 text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.published}
                      onChange={(e) => updateOne(selected.id, { published: e.target.checked })}
                      className="h-4 w-4 accent-[#FFDE00]"
                    />
                    Published
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) => updateOne(selected.id, { name: e.target.value })}
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Duration Label
                  </label>
                  <input
                    type="text"
                    value={selected.duration}
                    onChange={(e) => updateOne(selected.id, { duration: e.target.value })}
                    placeholder="e.g., 12 Months / Annual"
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Regular Price
                  </label>
                  <input
                    type="text"
                    value={selected.regularPrice}
                    onChange={(e) => updateOne(selected.id, { regularPrice: e.target.value })}
                    placeholder="e.g., ₹24,000 / year"
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Promo / Offer Price (Optional)
                  </label>
                  <input
                    type="text"
                    value={selected.promoPrice}
                    onChange={(e) => updateOne(selected.id, { promoPrice: e.target.value })}
                    placeholder="Leave blank if no active discount"
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    Highlight Badge (Optional)
                  </label>
                  <input
                    type="text"
                    value={selected.highlightLabel}
                    onChange={(e) => updateOne(selected.id, { highlightLabel: e.target.value })}
                    placeholder="e.g., MOST POPULAR"
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                    CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={selected.ctaLabel}
                    onChange={(e) => updateOne(selected.id, { ctaLabel: e.target.value })}
                    className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Plan Summary
                </label>
                <textarea
                  rows={2}
                  value={selected.description}
                  onChange={(e) => updateOne(selected.id, { description: e.target.value })}
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#B8B8B8]">
                  Included Benefits (One per line)
                </label>
                <textarea
                  rows={5}
                  value={selected.benefits.join('\n')}
                  onChange={(e) =>
                    updateOne(selected.id, {
                      benefits: e.target.value
                        .split('\n')
                        .map((b) => b.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full rounded-[4px] border border-white/15 bg-[#1B1B1B] px-3 py-2 text-sm text-white focus:border-[#FFDE00] focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-[6px] border border-white/10 bg-[#141414] p-8 text-center text-sm text-[#8E8E8E]">
              Select a plan to edit or click Add Plan.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        danger
        title="Delete Membership Plan?"
        description={`Remove "${pendingDelete?.name ?? ''}" from your membership plans list?`}
        confirmLabel="Delete Plan"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={confirmPublish}
        busy={busy}
        title="Publish Membership Plans?"
        description="Updated plans, pricing labels, and benefits will go live across the Home and Membership modal flows."
        confirmLabel="Publish Now"
        onConfirm={handlePublish}
        onCancel={() => setConfirmPublish(false)}
      />
    </div>
  );
}
