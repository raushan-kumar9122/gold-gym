import { motion } from 'motion/react';
import { Camera, Expand, Film, ArrowDown } from 'lucide-react';
import {
  type GalleryCategoryId,
  type GalleryPhotoItem,
  type LightboxImageItem,
  toLightboxItems,
} from '../../data/galleryData';

interface FeaturedGalleryProps {
  activeCategory: GalleryCategoryId;
  activeCategoryLabel: string;
  items: GalleryPhotoItem[];
  videoCount: number;
  onOpenLightbox: (images: LightboxImageItem[], index: number) => void;
  onResetFilter: () => void;
  onJumpToVideos: () => void;
}

export function FeaturedGallery({
  activeCategory,
  activeCategoryLabel,
  items,
  videoCount,
  onOpenLightbox,
  onResetFilter,
  onJumpToVideos,
}: FeaturedGalleryProps) {
  const lightboxList = toLightboxItems(items);
  const isAllView = activeCategory === 'all';
  const isVideosSelected = activeCategory === 'videos';

  return (
    <section
      id="featured-gallery"
      aria-labelledby="featured-gallery-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28 scroll-mt-32"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              OUR FITNESS WORLD
            </p>
            <h2
              id="featured-gallery-heading"
              className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white"
            >
              A CLOSER LOOK AT{' '}
              <span className="text-[#FFDE00]">OUR GYM.</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-[13px] font-body text-[#B8B8B8]">
            <span>
              Showing:{' '}
              <strong className="font-heading font-bold tracking-[0.1em] text-white">
                {activeCategoryLabel}
              </strong>
            </span>
            {!isAllView && (
              <button
                type="button"
                onClick={onResetFilter}
                className="font-heading text-[11px] font-bold tracking-[0.14em] text-[#FFDE00] underline underline-offset-4 transition-colors hover:text-white"
              >
                SHOW ALL
              </button>
            )}
          </div>
        </div>

        {/* VIDEOS filter state: guides directly into the Video Showcase section */}
        {isVideosSelected ? (
          <motion.div
            key="videos-notice"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-12 rounded-[6px] border border-[#FFDE00]/30 bg-[#191919] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[4px] border border-[#FFDE00]/40 bg-[#111111] text-[#FFDE00]">
                <Film className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-heading text-xs font-bold tracking-[0.18em] text-[#FFDE00]">
                  VIDEO SHOWCASE SELECTED · {videoCount} SLOTS
                </p>
                <h3 className="mt-1.5 font-heading text-xl font-extrabold text-white">
                  Explore Fitness Videos &amp; Club Walkthroughs
                </h3>
                <p className="mt-2 max-w-xl font-body text-sm text-[#B8B8B8]">
                  Browse our dedicated video gallery below for Gym Tour, Workout
                  Sessions, Fitness Activities, Training Videos, and Promotional Video
                  previews.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onJumpToVideos}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#FFDE00] px-6 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap transition-colors hover:bg-[#FFE83D]"
              >
                <span>GO TO VIDEOS</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onResetFilter}
                className="inline-flex min-h-[46px] items-center justify-center rounded-[4px] border border-white/15 px-5 font-heading text-xs font-bold tracking-[0.14em] text-white whitespace-nowrap transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
              >
                VIEW PHOTOS
              </button>
            </div>
          </motion.div>
        ) : items.length === 0 ? (
          /* Clean Empty State (e.g., EVENTS before real club event photos are added) */
          <motion.div
            key={`empty-${activeCategory}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-12 rounded-[6px] border border-white/10 bg-[#191919] px-6 py-16 text-center"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[4px] border border-[#FFDE00]/35 bg-[#111111] text-[#FFDE00]">
              <Camera className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-5 font-heading text-xs font-bold tracking-[0.2em] text-[#FFDE00]">
              {activeCategoryLabel}
            </p>
            <h3 className="mt-2 font-heading text-2xl font-extrabold text-white">
              Photos Coming Soon
            </h3>
            <p className="mx-auto mt-3 max-w-md font-body text-sm leading-relaxed text-[#B8B8B8]">
              Official {activeCategoryLabel.toLowerCase()} photographs from Gold&apos;s
              Gym Dhanbad will appear here as soon as they are published by our team.
            </p>
            <button
              type="button"
              onClick={onResetFilter}
              className="mt-7 inline-flex min-h-[46px] items-center justify-center rounded-[4px] bg-[#FFDE00] px-6 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] transition-colors hover:bg-[#FFE83D]"
            >
              BROWSE ALL PHOTOS
            </button>
          </motion.div>
        ) : (
          /* Editorial Asymmetric Grid on ALL view; Clean Responsive Grid on filtered views */
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            className={`mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6 ${
              isAllView ? 'auto-rows-[260px] sm:auto-rows-[270px]' : ''
            }`}
          >
            {items.map((item, idx) => {
              let spanClasses = 'lg:col-span-4';
              let aspectClasses = 'aspect-[4/3]';

              if (isAllView) {
                if (idx === 0) {
                  // 1 large featured photo
                  spanClasses = 'sm:col-span-2 lg:col-span-7 lg:row-span-2';
                  aspectClasses = 'h-full';
                } else if (idx === 1 || idx === 2) {
                  // 2 medium editorial photos stacked beside the featured frame
                  spanClasses = 'lg:col-span-5 lg:row-span-1';
                  aspectClasses = 'h-full';
                } else {
                  // 3+ smaller photos in balanced 3-column rows below
                  spanClasses = 'lg:col-span-4 lg:row-span-1';
                  aspectClasses = 'h-full';
                }
              } else if (items.length === 1) {
                spanClasses = 'sm:col-span-2 lg:col-span-8';
                aspectClasses = 'aspect-[16/10]';
              } else if (items.length === 2) {
                spanClasses = 'lg:col-span-6';
                aspectClasses = 'aspect-[4/3]';
              }

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(idx * 0.04, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  onClick={() => onOpenLightbox(lightboxList, idx)}
                  aria-label={`Open ${item.title} in full-screen lightbox`}
                  className={`group relative block w-full overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#191919] text-left transition-colors hover:border-[#FFDE00]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00] ${spanClasses} ${aspectClasses}`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.altText}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/25 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-95"
                  />

                  <div className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/15 bg-[#080808]/70 text-white opacity-90 transition-all duration-300 group-hover:border-[#FFDE00] group-hover:bg-[#FFDE00] group-hover:text-[#080808]">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="font-heading text-[10px] sm:text-[11px] font-bold tracking-[0.18em] text-[#FFDE00]">
                      {item.categoryLabel}
                    </p>
                    <h3
                      className={`mt-1 font-heading font-extrabold text-white leading-snug ${
                        isAllView && idx === 0
                          ? 'text-xl sm:text-2xl'
                          : 'text-base sm:text-lg'
                      }`}
                    >
                      {item.title}
                    </h3>
                    {isAllView && idx === 0 && (
                      <p className="mt-2 max-w-lg font-body text-xs sm:text-sm leading-relaxed text-[#F3F3F3]/80 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
