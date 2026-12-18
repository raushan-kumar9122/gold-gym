import { motion } from 'motion/react';
import { Expand } from 'lucide-react';
import {
  type GalleryPhotoItem,
  type LightboxImageItem,
  toLightboxItems,
} from '../../data/galleryData';

interface TrainingGalleryProps {
  items: GalleryPhotoItem[];
  onOpenLightbox: (images: LightboxImageItem[], index: number) => void;
}

export function TrainingGallery({
  items,
  onOpenLightbox,
}: TrainingGalleryProps) {
  const lightboxList = toLightboxItems(items);

  return (
    <section
      id="training-gallery"
      aria-labelledby="training-gallery-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06]"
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
            TRAINING IN ACTION
          </p>
          <h2
            id="training-gallery-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white text-balance"
          >
            WORKOUT MOMENTS &amp;{' '}
            <span className="text-[#FFDE00]">TRAINING ENERGY.</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-base leading-relaxed text-[#B8B8B8]">
            Visual glimpses across personal coaching, barbell strength sessions,
            cardio endurance, group fitness, yoga, Zumba, and HIIT routines.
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
              aria-label={`View ${item.title} training photograph in full screen`}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#191919] text-left cursor-pointer transition-colors hover:border-[#FFDE00]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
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
                className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/25 to-transparent"
              />
              <span className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-white/15 bg-[#080808]/75 text-white transition-all duration-300 group-hover:border-[#FFDE00] group-hover:bg-[#FFDE00] group-hover:text-[#080808]">
                <Expand className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-heading text-[10px] font-bold tracking-[0.18em] text-[#FFDE00]">
                  {item.categoryLabel}
                </p>
                <h3 className="mt-1 font-heading text-base sm:text-lg font-extrabold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 font-body text-xs text-[#B8B8B8] line-clamp-2">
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
