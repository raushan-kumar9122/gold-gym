import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Film, Play, X } from 'lucide-react';
import {
  extractYouTubeEmbedUrl,
  type GalleryVideoItem,
} from '../../data/galleryData';

interface VideoGalleryProps {
  videos: GalleryVideoItem[];
}

export function VideoGallery({ videos }: VideoGalleryProps) {
  const [activeVideo, setActiveVideo] = useState<GalleryVideoItem | null>(null);

  useEffect(() => {
    if (!activeVideo) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveVideo(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeVideo]);

  const activeYoutubeEmbed =
    activeVideo?.videoUrl && activeVideo.videoType === 'youtube'
      ? extractYouTubeEmbedUrl(activeVideo.videoUrl)
      : null;

  return (
    <section
      id="video-gallery"
      aria-labelledby="video-gallery-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06] scroll-mt-24"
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
            VIDEO SHOWCASE
          </p>
          <h2
            id="video-gallery-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white text-balance"
          >
            GYM VIDEOS &amp;{' '}
            <span className="text-[#FFDE00]">WALKTHROUGHS.</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-base leading-relaxed text-[#B8B8B8]">
            Watch gym walkthroughs, training highlights, and club showcases as official
            Gold&apos;s Gym Dhanbad videos are published.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video, idx) => (
            <motion.button
              key={video.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.42,
                delay: Math.min(idx * 0.05, 0.25),
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => setActiveVideo(video)}
              aria-label={`Open video: ${video.title}`}
              className="group flex flex-col overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#191919] text-left cursor-pointer transition-colors hover:border-[#FFDE00]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFDE00]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#080808]">
                <img
                  src={video.thumbnailUrl}
                  alt={video.thumbnailAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[#080808]/45 transition-colors group-hover:bg-[#080808]/35"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#FFDE00] text-[#080808] shadow-lg transition-transform duration-200 group-hover:scale-105">
                    <Play className="h-6 w-6 fill-current translate-x-0.5" aria-hidden="true" />
                  </span>
                </span>
                {video.duration && (
                  <span className="absolute bottom-3 right-3 rounded-[4px] bg-[#080808]/85 px-2.5 py-1 font-heading text-[10px] font-bold tracking-[0.14em] text-[#FFDE00]">
                    {video.duration.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <p className="font-heading text-[10px] font-bold tracking-[0.18em] text-[#FFDE00]">
                  {video.category.toUpperCase()}
                </p>
                <h3 className="mt-1.5 font-heading text-base sm:text-lg font-extrabold text-white transition-colors group-hover:text-[#FFDE00]">
                  {video.title}
                </h3>
                <p className="mt-2 font-body text-xs sm:text-sm leading-relaxed text-[#B8B8B8]">
                  {video.description}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {activeVideo && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeVideo.title}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setActiveVideo(null)}
              className="fixed inset-0 bg-[#080808]/92 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-4xl overflow-hidden rounded-[6px] border border-white/15 bg-[#191919]"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-heading text-[10px] font-bold tracking-[0.18em] text-[#FFDE00]">
                    {activeVideo.category.toUpperCase()}
                  </p>
                  <h3 className="mt-0.5 font-heading text-base sm:text-lg font-extrabold text-white truncate">
                    {activeVideo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  aria-label="Close video player"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-white/15 bg-[#111111] text-white cursor-pointer transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="aspect-video w-full bg-[#080808]">
                {activeYoutubeEmbed ? (
                  <iframe
                    src={activeYoutubeEmbed}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : activeVideo.videoUrl ? (
                  <video
                    src={activeVideo.videoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#FFDE00]/45 bg-[#191919] text-[#FFDE00]">
                      <Film className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h4 className="mt-4 font-heading text-lg font-extrabold text-white">
                      Official Video Coming Soon
                    </h4>
                    <p className="mt-2 max-w-md font-body text-sm leading-relaxed text-[#B8B8B8]">
                      This gallery slot is ready for official Gold&apos;s Gym Dhanbad video
                      footage. Once uploaded, it will stream directly inside this player.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
