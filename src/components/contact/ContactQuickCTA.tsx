import { motion } from 'motion/react';
import { MessageCircle, Phone } from 'lucide-react';
import { CONTACT_LOCATION, CONTACT_MEDIA } from '../../data/contactData';

export function ContactQuickCTA() {
  return (
    <section
      aria-labelledby="contact-quick-cta-heading"
      className="relative w-full overflow-hidden bg-[#080808] py-20 sm:py-24 lg:py-28 border-b border-white/[0.06]"
    >
      {/* Full-bleed dark fitness backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src={CONTACT_MEDIA.quickCtaBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/95 via-[#080808]/85 to-[#080808]/90" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/80" />
      </div>

      {/* Foreground CTA */}
      <div className="relative z-10 mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            GOLD&apos;S GYM DHANBAD
          </p>

          <h2
            id="contact-quick-cta-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[46px] font-black tracking-[-0.02em] leading-[1.08] text-white text-balance"
          >
            READY TO TRANSFORM <span className="text-[#FFDE00]">YOURSELF?</span>
          </h2>

          <p className="mt-4 font-heading text-base sm:text-lg font-bold tracking-[0.04em] text-[#F3F3F3]">
            Your Stronger Journey Starts Today.
          </p>

          <p className="mx-auto mt-3 max-w-2xl font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8]">
            Talk to our team about membership plans, fitness programs and training options.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
            <a
              href={CONTACT_LOCATION.primaryPhoneHref}
              className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-8 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap transition-all duration-200 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>CALL NOW</span>
            </a>

            <a
              href={CONTACT_LOCATION.whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[4px] border border-[#FFDE00]/80 bg-[#111111]/90 px-8 font-heading text-xs font-bold tracking-[0.14em] text-white whitespace-nowrap transition-all duration-200 hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00]"
            >
              <MessageCircle className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
              <span>WHATSAPP US</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
