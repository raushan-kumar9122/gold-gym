import { motion } from 'motion/react';
import { Expand } from 'lucide-react';
import {
  type GalleryPhotoItem,
  type LightboxImageItem,
  toLightboxItems,
} from '../../data/galleryData';

interface InteriorGalleryProps {
  items: GalleryPhotoItem[];
  onOpenLightbox: (images: LightboxImageItem[], index: number) => void;
}

export function InteriorGallery({
  items,
  onOpenLightbox,
}: InteriorGalleryProps) {
  const lightboxList = toLightboxItems(items);

  return (
    <section
      id="interior-gallery"
      aria-labelledby="interior-gallery-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            OUR FITNESS SPACE
          </p>
          <h2
            id="interior-gallery-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white"
          >
            A PLACE TO FOCUS ON{' '}
            <span className="text-[#FFDE00]">YOUR FITNESS.</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-base leading-relaxed text-[#B8B8B8]">
            Explore dedicated spaces across the gym — from the entrance and reception
            area to the main workout floor, weight training zone, cardio area, and
            available post-workout facilities.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.42,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => onOpenLightbox(lightboxList, idx)}
              aria-label={`View ${item.title} photograph in full screen`}
              className="group flex flex-col overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#191919] text-left transition-colors hover:border-[#FFDE00]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080808]">
                <img
                  src={item.imageUrl}
                  alt={item.altText}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#080808]/60 via-transparent to-transparent"
                />
                <span className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/15 bg-[#080808]/75 text-white transition-all duration-300 group-hover:border-[#FFDE00] group-hover:bg-[#FFDE00] group-hover:text-[#080808]">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="font-heading text-[10px] font-bold tracking-[0.18em] text-[#FFDE00]">
                  {item.categoryLabel}
                </p>
                <h3 className="mt-1.5 font-heading text-lg font-extrabold text-white transition-colors group-hover:text-[#FFDE00]">
                  {item.title}
                </h3>
                <p className="mt-2 font-body text-xs sm:text-sm leading-relaxed text-[#B8B8B8]">
                  {item.description}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
