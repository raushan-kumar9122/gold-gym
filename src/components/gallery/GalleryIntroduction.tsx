import { motion } from 'motion/react';
import { Expand } from 'lucide-react';
import {
  GALLERY_MEDIA,
  type LightboxImageItem,
} from '../../data/galleryData';

interface GalleryIntroductionProps {
  onOpenPreview: (items: LightboxImageItem[], startIndex: number) => void;
}

const INTRO_PHOTO: LightboxImageItem = {
  id: 'intro-gym-interior',
  title: 'Training Floor & Environment',
  description:
    'A focused workout setting built around modern fitness equipment, structured training zones, and consistent athletic energy.',
  categoryLabel: 'INSIDE GOLD’S GYM',
  imageUrl: GALLERY_MEDIA.workoutFloor,
  altText: 'Illustrative preview of modern gym interior and strength floor',
  isPlaceholder: true,
};

export function GalleryIntroduction({ onOpenPreview }: GalleryIntroductionProps) {
  return (
    <section
      aria-labelledby="gallery-intro-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28 border-b border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT: Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              INSIDE GOLD&apos;S GYM
            </p>

            <h2
              id="gallery-intro-heading"
              className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white"
            >
              EXPERIENCE THE ENERGY.
              <span className="block text-[#FFDE00]">SEE THE DIFFERENCE.</span>
            </h2>

            <div className="mt-5 h-[2px] w-14 bg-[#FFDE00]" aria-hidden="true" />

            <p className="mt-6 font-body text-sm sm:text-base leading-relaxed text-[#F3F3F3]/90">
              Fitness is not just about workouts — it is about the environment that
              inspires you to stay consistent and push your limits.
            </p>

            <p className="mt-4 font-body text-sm sm:text-base leading-relaxed text-[#B8B8B8]">
              Explore photographs of our workout spaces, gym facilities, training zones
              and fitness environment at Gold&apos;s Gym Dhanbad. Filter by training area,
              open full-screen views, and browse gym video highlights below.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-heading text-xs font-bold tracking-[0.14em] text-[#FFDE00]">
                  SPACES
                </p>
                <p className="mt-1 font-body text-xs sm:text-[13px] text-[#B8B8B8]">
                  Interior &amp; Floor Zones
                </p>
              </div>
              <div>
                <p className="font-heading text-xs font-bold tracking-[0.14em] text-[#FFDE00]">
                  TRAINING
                </p>
                <p className="mt-1 font-body text-xs sm:text-[13px] text-[#B8B8B8]">
                  Strength, Cardio &amp; Group
                </p>
              </div>
              <div>
                <p className="font-heading text-xs font-bold tracking-[0.14em] text-[#FFDE00]">
                  MEDIA
                </p>
                <p className="mt-1 font-body text-xs sm:text-[13px] text-[#B8B8B8]">
                  Lightbox &amp; Video Ready
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: Large Gym Interior Photograph */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <button
              type="button"
              onClick={() => onOpenPreview([INTRO_PHOTO], 0)}
              aria-label="Open full-screen view of Training Floor and Environment"
              className="group relative block w-full overflow-hidden rounded-[6px] border border-white/10 bg-[#191919] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={INTRO_PHOTO.imageUrl}
                  alt={INTRO_PHOTO.altText}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-transparent to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <p className="font-heading text-[11px] font-bold tracking-[0.18em] text-[#FFDE00]">
                    GOLD&apos;S GYM DHANBAD · BANK MORE
                  </p>
                  <p className="mt-1 font-heading text-base sm:text-lg font-extrabold text-white">
                    {INTRO_PHOTO.title}
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-white/20 bg-[#080808]/75 text-white transition-colors group-hover:border-[#FFDE00] group-hover:text-[#FFDE00]">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </button>
            <p className="mt-3 font-body text-xs text-[#B8B8B8]/80">
              Illustrative preview photography shown until official Gold&apos;s Gym Dhanbad
              branch photographs are uploaded.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
