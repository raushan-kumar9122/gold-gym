import { motion } from 'motion/react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { HOMEPAGE_MEDIA, buildWhatsAppUrl } from '../data/homepageData';

interface FinalCTAProps {
  onJoinClick: () => void;
}

export function FinalCTA({ onJoinClick }: FinalCTAProps) {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative w-full overflow-hidden border-y border-[#FFDE00]/30 bg-[#080808] py-24 sm:py-28 lg:py-32"
    >
      {/* Background Cinematic Athlete Image */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={HOMEPAGE_MEDIA.heroAthlete}
          alt="Strength athlete preparing for a lift"
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-35"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#080808]/90 via-[#080808]/78 to-[#080808]/92"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-heading text-xs sm:text-sm font-extrabold tracking-[0.22em] text-white">
            YOUR STRONGER SELF IS WAITING.
          </p>

          <h2
            id="final-cta-heading"
            className="mt-4 font-heading font-black tracking-[-0.02em] leading-[1.05] text-[#FFDE00] text-[clamp(2rem,4.8vw,3.75rem)]"
          >
            DON&apos;T WAIT FOR TOMORROW.
            <span className="block text-white">START TODAY.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl font-body text-sm sm:text-base leading-[1.7] text-[#F3F3F3]/85">
            Take the first step towards your fitness journey with Gold&apos;s Gym Dhanbad.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4">
            <button
              type="button"
              onClick={onJoinClick}
              className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-9 text-[13px] font-heading font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <span>JOIN GOLD&apos;S GYM</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[4px] border border-white/30 bg-[#111111]/85 px-8 text-[13px] font-heading font-bold tracking-[0.12em] text-white whitespace-nowrap transition-all duration-200 hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <MessageCircle className="h-4 w-4 text-[#FFDE00]" aria-hidden="true" />
              <span>TALK TO OUR TEAM</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
