import { motion } from 'motion/react';
import { ArrowDown, ChevronRight } from 'lucide-react';
import { GALLERY_MEDIA } from '../../data/galleryData';

interface GalleryHeroProps {
  onNavigateHome: () => void;
  onExploreGallery: () => void;
}

export function GalleryHero({
  onNavigateHome,
  onExploreGallery,
}: GalleryHeroProps) {
  return (
    <section
      aria-labelledby="gallery-hero-heading"
      className="relative w-full min-h-[540px] lg:min-h-[620px] flex items-end overflow-hidden bg-[#080808] border-b border-white/[0.08]"
    >
      {/* Full-width cinematic gym environment photograph */}
      <img
        src={GALLERY_MEDIA.entrance}
        alt="Architectural gym entrance and training corridor showcase"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* High-contrast dark cinematic vignette overlays */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#080808]/95 via-[#080808]/78 to-[#080808]/35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/40 to-[#080808]/55"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1300px] px-4 sm:px-6 lg:px-8 pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 font-body text-xs sm:text-[13px] text-[#B8B8B8]">
            <li>
              <button
                type="button"
                onClick={onNavigateHome}
                className="transition-colors hover:text-[#FFDE00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
              >
                Home
              </button>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[#B8B8B8]/70" />
            </li>
            <li aria-current="page" className="font-medium text-[#FFDE00]">
              Gallery
            </li>
          </ol>
        </nav>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            GOLD&apos;S GYM DHANBAD
          </p>

          <h1
            id="gallery-hero-heading"
            className="mt-4 font-heading text-4xl sm:text-5xl lg:text-[62px] font-black uppercase tracking-[-0.02em] leading-[1.03] text-white"
          >
            EXPLORE OUR
            <span className="block text-[#FFDE00]">FITNESS WORLD.</span>
          </h1>

          <p className="mt-5 font-heading text-xs sm:text-sm font-bold tracking-[0.18em] text-[#F3F3F3]">
            STRENGTH. ENERGY. PASSION. EXPERIENCE.
          </p>

          <p className="mt-4 max-w-xl font-body text-sm sm:text-base leading-relaxed text-[#B8B8B8]">
            Take a visual look inside Gold&apos;s Gym Dhanbad — explore our workout
            environment, equipment, training spaces and fitness energy.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreGallery}
              className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-7 font-heading text-xs sm:text-[13px] font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap transition-colors hover:bg-[#FFE83D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
            >
              <span>EXPLORE GALLERY</span>
              <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
