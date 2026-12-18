import { useCallback, useMemo, useState } from 'react';
import { GalleryHero } from '../components/gallery/GalleryHero';
import { GalleryIntroduction } from '../components/gallery/GalleryIntroduction';
import { GalleryFilters } from '../components/gallery/GalleryFilters';
import { FeaturedGallery } from '../components/gallery/FeaturedGallery';
import { InteriorGallery } from '../components/gallery/InteriorGallery';
import { TrainingGallery } from '../components/gallery/TrainingGallery';
import { VideoGallery } from '../components/gallery/VideoGallery';
import { ImageLightbox } from '../components/gallery/ImageLightbox';
import { DynamicSectionRenderer } from '../components/cms/DynamicSectionRenderer';
import { useCms } from '../cms/CmsContext';
import {
  GALLERY_CATEGORIES,
  getPublishedPhotos,
  getPublishedVideos,
  type GalleryCategoryId,
  type LightboxImageItem,
} from '../data/galleryData';
import type { CmsPageSection } from '../cms/types';

interface GalleryPageProps {
  onNavigateHome: () => void;
}

function getVis(section: CmsPageSection): string {
  if (!section.visible) return 'hidden';
  if (!section.desktopVisible && !section.mobileVisible) return 'hidden';
  if (!section.desktopVisible) return 'lg:hidden';
  if (!section.mobileVisible) return 'hidden lg:block';
  return 'block';
}

export function GalleryPage({ onNavigateHome }: GalleryPageProps) {
  const { activeCms } = useCms();
  const [activeCategory, setActiveCategory] = useState<GalleryCategoryId>('all');
  const [lightboxImages, setLightboxImages] = useState<LightboxImageItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const publishedFeatured = useMemo(
    () => getPublishedPhotos(activeCms.gallery.featuredPhotos),
    [activeCms.gallery.featuredPhotos],
  );
  const publishedInterior = useMemo(
    () => getPublishedPhotos(activeCms.gallery.interiorPhotos),
    [activeCms.gallery.interiorPhotos],
  );
  const publishedTraining = useMemo(
    () => getPublishedPhotos(activeCms.gallery.trainingPhotos),
    [activeCms.gallery.trainingPhotos],
  );
  const publishedVideos = useMemo(
    () => getPublishedVideos(activeCms.gallery.videos),
    [activeCms.gallery.videos],
  );

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'all') return publishedFeatured;
    if (activeCategory === 'videos') return [];
    return publishedFeatured.filter((item) => item.category === activeCategory);
  }, [activeCategory, publishedFeatured]);

  const categoryCounts = useMemo<Record<GalleryCategoryId, number>>(() => {
    const counts = {} as Record<GalleryCategoryId, number>;
    for (const cat of GALLERY_CATEGORIES) {
      if (cat.id === 'all') {
        counts[cat.id] = publishedFeatured.length;
      } else if (cat.id === 'videos') {
        counts[cat.id] = publishedVideos.length;
      } else {
        counts[cat.id] = publishedFeatured.filter((item) => item.category === cat.id).length;
      }
    }
    return counts;
  }, [publishedFeatured, publishedVideos]);

  const activeCategoryLabel =
    GALLERY_CATEGORIES.find((cat) => cat.id === activeCategory)?.label ?? 'ALL';

  const handleOpenLightbox = useCallback(
    (images: LightboxImageItem[], startIndex: number) => {
      setLightboxImages(images);
      setLightboxIndex(startIndex);
    },
    [],
  );

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const orderedSections = [...activeCms.pages.gallery.sections].sort((a, b) => a.order - b.order);

  return (
    <main aria-label="Gold's Gym Dhanbad Gallery" className="w-full bg-[#080808] text-white">
      {orderedSections.map((section) => {
        if (!section.visible) return null;
        const vis = getVis(section);

        switch (section.builtinKey) {
          case 'gallery_hero':
            return (
              <div key={section.id} className={vis}>
                <GalleryHero
                  onNavigateHome={onNavigateHome}
                  onExploreGallery={() => scrollToElement('gallery-filters')}
                />
              </div>
            );
          case 'gallery_intro':
            return (
              <div key={section.id} className={vis}>
                <GalleryIntroduction onOpenPreview={handleOpenLightbox} />
              </div>
            );
          case 'gallery_catalog':
            return (
              <div key={section.id} className={vis}>
                <GalleryFilters
                  activeCategory={activeCategory}
                  onSelectCategory={setActiveCategory}
                  counts={categoryCounts}
                />
                <FeaturedGallery
                  activeCategory={activeCategory}
                  activeCategoryLabel={activeCategoryLabel}
                  items={filteredPhotos}
                  videoCount={publishedVideos.length}
                  onOpenLightbox={handleOpenLightbox}
                  onResetFilter={() => setActiveCategory('all')}
                  onJumpToVideos={() => scrollToElement('video-gallery')}
                />
                <InteriorGallery
                  items={publishedInterior}
                  onOpenLightbox={handleOpenLightbox}
                />
                <TrainingGallery
                  items={publishedTraining}
                  onOpenLightbox={handleOpenLightbox}
                />
                <VideoGallery videos={publishedVideos} />
              </div>
            );
          default:
            return <DynamicSectionRenderer key={section.id} section={section} />;
        }
      })}

      {/* Fullscreen Image Lightbox */}
      <ImageLightbox
        images={lightboxImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </main>
  );
}
