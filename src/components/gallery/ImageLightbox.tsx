import { useCallback, useEffect, useRef, type TouchEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { LightboxImageItem } from '../../data/galleryData';

interface ImageLightboxProps {
  images: LightboxImageItem[];
  currentIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function ImageLightbox({
  images,
  currentIndex,
  onClose,
  onChangeIndex,
}: ImageLightboxProps) {
  const isOpen = currentIndex !== null && images.length > 0;
  const activeItem =
    isOpen && currentIndex !== null ? images[currentIndex] : null;
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handlePrev = useCallback(() => {
    if (currentIndex === null || images.length <= 1) return;
    onChangeIndex((currentIndex - 1 + images.length) % images.length);
  }, [currentIndex, images.length, onChangeIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex === null || images.length <= 1) return;
    onChangeIndex((currentIndex + 1) % images.length);
  }, [currentIndex, images.length, onChangeIndex]);

  // Keyboard navigation + body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, handlePrev, handleNext]);

  // Mobile swipe navigation
  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;
    touchStartX.current = event.touches[0].clientX;
    touchStartY.current = event.touches[0].clientY;
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const endY = event.changedTouches[0]?.clientY ?? touchStartY.current;
    const deltaX = endX - touchStartX.current;
    const deltaY = endY - touchStartY.current;

    touchStartX.current = null;
    touchStartY.current = null;

    // Trigger swipe only when horizontal gesture clearly dominates vertical scroll
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && activeItem && currentIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Image lightbox: ${activeItem.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-[#080808]/95 backdrop-blur-md p-4 sm:p-6 lg:p-8"
        >
          {/* Top Bar: Counter & Close Button */}
          <div
            className="mx-auto flex w-full max-w-[1300px] items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-heading text-xs sm:text-[13px] font-bold tracking-[0.16em] text-[#FFDE00] tabular-nums whitespace-nowrap">
                Image {currentIndex + 1} of {images.length}
              </span>
              <span className="hidden sm:inline text-white/25" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline font-heading text-xs font-bold tracking-[0.14em] text-[#B8B8B8] truncate">
                {activeItem.categoryLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close full-screen image viewer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/15 bg-[#191919] text-white transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Main Image Stage with Prev/Next Controls */}
          <div
            className="relative mx-auto my-4 flex w-full max-w-[1200px] flex-1 items-center justify-center min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous image"
                className="absolute left-0 sm:left-2 z-10 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-[4px] border border-white/15 bg-[#080808]/85 text-white transition-colors hover:border-[#FFDE00] hover:bg-[#FFDE00] hover:text-[#080808] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <motion.figure
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="flex max-h-[70vh] w-full flex-col items-center justify-center px-12 sm:px-16"
            >
              <img
                src={activeItem.imageUrl}
                alt={activeItem.altText}
                referrerPolicy="no-referrer"
                className="max-h-[66vh] max-w-full rounded-[6px] border border-white/10 object-contain shadow-2xl"
              />
            </motion.figure>

            {images.length > 1 && (
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next image"
                className="absolute right-0 sm:right-2 z-10 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-[4px] border border-white/15 bg-[#080808]/85 text-white transition-colors hover:border-[#FFDE00] hover:bg-[#FFDE00] hover:text-[#080808] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Caption Bar */}
          <div
            className="mx-auto w-full max-w-[900px] border-t border-white/10 pt-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-heading text-[11px] font-bold tracking-[0.18em] text-[#FFDE00] sm:hidden">
              {activeItem.categoryLabel}
            </p>
            <h3 className="mt-1 sm:mt-0 font-heading text-lg sm:text-xl font-extrabold text-white">
              {activeItem.title}
            </h3>
            {activeItem.description && (
              <p className="mx-auto mt-1.5 max-w-2xl font-body text-xs sm:text-sm text-[#B8B8B8]">
                {activeItem.description}
              </p>
            )}
            <p className="mt-2 font-body text-[11px] text-[#B8B8B8]/70">
              {activeItem.isPlaceholder
                ? 'Illustrative preview visual · Ready for official club photography · '
                : ''}
              Use arrow keys or swipe to navigate
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
