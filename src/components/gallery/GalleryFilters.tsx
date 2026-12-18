import {
  GALLERY_CATEGORIES,
  type GalleryCategoryId,
} from '../../data/galleryData';

interface GalleryFiltersProps {
  activeCategory: GalleryCategoryId;
  onSelectCategory: (category: GalleryCategoryId) => void;
  counts: Record<GalleryCategoryId, number>;
}

export function GalleryFilters({
  activeCategory,
  onSelectCategory,
  counts,
}: GalleryFiltersProps) {
  return (
    <div
      id="gallery-filters"
      className="sticky top-[74px] sm:top-[82px] z-30 w-full border-y border-white/[0.08] bg-[#080808]/95 backdrop-blur-md"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8 py-3.5">
        <div
          role="tablist"
          aria-label="Filter gallery by category"
          className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            const count = counts[category.id] ?? 0;

            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category.id)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-[4px] border px-4 font-heading text-[11px] sm:text-xs font-bold tracking-[0.14em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00] ${
                  isActive
                    ? 'border-[#FFDE00] bg-[#FFDE00] text-[#080808]'
                    : 'border-white/10 bg-[#191919] text-[#F3F3F3] hover:border-[#FFDE00]/60 hover:text-[#FFDE00]'
                }`}
              >
                <span>{category.label}</span>
                <span
                  className={`font-body text-[11px] tabular-nums ${
                    isActive ? 'text-[#080808]/75 font-semibold' : 'text-[#B8B8B8]'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
