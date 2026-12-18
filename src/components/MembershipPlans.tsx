import { motion } from 'motion/react';
import { ArrowRight, Check, Info } from 'lucide-react';
import { useCms } from '../cms/CmsContext';

interface MembershipPlansProps {
  onSelectPlan: (planName: string) => void;
}

export function MembershipPlans({ onSelectPlan }: MembershipPlansProps) {
  const { activeCms } = useCms();
  const plans = [...activeCms.memberships]
    .filter((p) => p.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section
      id="membership"
      aria-labelledby="membership-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06] scroll-mt-20"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            MEMBERSHIP &amp; PRICING
          </p>
          <h2
            id="membership-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[44px] font-black tracking-[-0.02em] leading-[1.08] text-white"
          >
            CHOOSE YOUR <span className="text-[#FFDE00]">FITNESS JOURNEY.</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8]">
            Find a membership option that fits your fitness goals. Contact our team to confirm
            available plans and current offers.
          </p>
        </motion.div>

        {/* Membership Cards */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
          {plans.map((plan, index) => {
            const displayPrice = plan.promoPrice || plan.regularPrice;
            const showStrike =
              Boolean(plan.promoPrice) &&
              Boolean(plan.regularPrice) &&
              plan.promoPrice !== plan.regularPrice;

            return (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`group relative flex h-full flex-col overflow-hidden rounded-[6px] transition-all duration-300 hover:-translate-y-1.5 ${
                  plan.featured
                    ? 'border-2 border-[#FFDE00] bg-[#191919] shadow-[0_20px_50px_rgba(255,222,0,0.08)]'
                    : 'border border-white/12 bg-[#111111] hover:border-[#FFDE00]/55'
                }`}
              >
                {plan.featured && (
                  <div className="bg-[#FFDE00] px-6 py-2 text-center font-heading text-[11px] font-extrabold tracking-[0.18em] text-[#080808]">
                    {plan.highlightLabel || 'PROMOTIONAL OFFER'}
                  </div>
                )}

                <div className="flex flex-1 flex-col p-7 sm:p-8">
                  <h3 className="font-heading text-base sm:text-lg font-extrabold tracking-[0.06em] text-white">
                    {plan.name}
                  </h3>

                  <div className="mt-6 pb-6 border-b border-white/10">
                    <div className="flex items-baseline gap-3">
                      <p className="font-heading text-4xl sm:text-[42px] font-black tracking-[-0.02em] text-[#FFDE00] tabular-nums leading-none">
                        {displayPrice}
                      </p>
                      {showStrike && (
                        <span className="font-body text-sm text-white/45 line-through tabular-nums">
                          {plan.regularPrice}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-body text-xs text-[#B8B8B8]">
                      {plan.duration}
                      {!plan.verified && ' • Indicative'}
                    </p>
                  </div>

                  <p className="mt-6 font-body text-sm leading-[1.7] text-[#F3F3F3]/85">
                    {plan.description}
                  </p>

                  {plan.benefits.length > 0 && (
                    <ul className="mt-4 flex-1 space-y-2 text-xs text-[#B8B8B8]">
                      {plan.benefits.slice(0, 5).map((benefit, idx) => (
                        <li key={`${plan.id}-b-${idx}`} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 text-[#FFDE00] shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() => onSelectPlan(plan.name)}
                      className={`group/btn inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] px-6 text-[12px] font-heading font-extrabold tracking-[0.14em] whitespace-nowrap cursor-pointer transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] ${
                        plan.featured
                          ? 'bg-[#FFDE00] text-[#080808] hover:bg-[#FFE83D] active:scale-[0.98]'
                          : 'border border-[#FFDE00] bg-transparent text-[#FFDE00] hover:bg-[#FFDE00] hover:text-[#080808]'
                      }`}
                    >
                      <span>{plan.ctaLabel || 'ENQUIRE NOW'}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Mandatory Indicative Pricing Disclaimer */}
        <div className="mx-auto mt-10 max-w-3xl flex items-start justify-center gap-2.5 text-center font-body text-xs sm:text-[13px] leading-relaxed text-[#B8B8B8]">
          <Info className="mt-0.5 h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
          <p>{activeCms.site.pricingDisclaimer}</p>
        </div>
      </div>
    </section>
  );
}
