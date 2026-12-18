import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { HOMEPAGE_MEDIA } from '../data/homepageData';
import { useCms } from '../cms/CmsContext';
import { sanitizeRichText } from '../cms/sanitize';

interface HeroSectionProps {
  onJoinClick: () => void;
  onExploreClick: () => void;
}

export function HeroSection({ onJoinClick, onExploreClick }: HeroSectionProps) {
  const { activeCms } = useCms();
  const cmsHero = activeCms.pages.home.sections.find((s) => s.builtinKey === 'home_hero');

  const heroImage = cmsHero?.imageUrl || HOMEPAGE_MEDIA.heroAthlete;
  const heroAlt =
    cmsHero?.imageAlt ||
    "Athlete performing heavy barbell strength training at Gold's Gym Dhanbad";
  const focalPos = cmsHero?.imageFocalPosition || '74% center';
  const eyebrow = cmsHero?.eyebrow || "WELCOME TO GOLD'S GYM DHANBAD";
  const heading = cmsHero?.heading || 'BUILD YOUR';
  const highlight = cmsHero?.highlightText || 'STRONGER SELF.';
  const subheading =
    cmsHero?.subheading || 'Where Strength Meets Passion. Where Fitness Becomes a Lifestyle.';
  const primaryBtn = cmsHero?.buttonText || 'JOIN NOW';
  const secondaryBtn = cmsHero?.secondaryButtonText || 'EXPLORE OUR GYM';

  return (
    <section
      id="home"
      aria-label="Gold's Gym Dhanbad Hero"
      className="relative w-full overflow-hidden bg-[#080808] md:min-h-[620px] lg:min-h-[700px] flex flex-col justify-center"
    >
      {/* Mobile-first separated athlete banner so image never collides with text */}
      <div className="relative h-[250px] sm:h-[320px] w-full overflow-hidden md:hidden">
        <img
          src={heroImage}
          alt={heroAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover animate-hero-zoom"
          style={{ objectPosition: focalPos }}
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/35 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Desktop & Tablet full-bleed cinematic background image */}
      <div className="pointer-events-none absolute inset-0 hidden md:block overflow-hidden">
        <img
          src={heroImage}
          alt={heroAlt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover animate-hero-zoom"
          style={{ objectPosition: focalPos }}
        />
        {/* Layered directional dark scrim for razor-sharp headline contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-[#080808]/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/30"
          aria-hidden="true"
        />
      </div>

      {/* Foreground Content Container (max-width 1300px) */}
      <div className="relative z-10 mx-auto w-full max-w-[1300px] px-4 sm:px-6 lg:px-8 pt-6 pb-14 md:py-24 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          {/* Top Brand Label */}
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-[#FFDE00] shrink-0" aria-hidden="true" />
            <p className="font-heading text-[11px] sm:text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              {eyebrow}
            </p>
          </div>

          {/* Oversized Athletic Display Headline */}
          <h1 className="mt-5 font-heading font-black tracking-[-0.02em] leading-[1.03] text-white text-[clamp(2.4rem,5.2vw,4.5rem)]">
            <span className="block">{heading}</span>
            {highlight && <span className="block text-[#FFDE00]">{highlight}</span>}
          </h1>

          {/* Subheading */}
          <p className="mt-5 font-heading text-base sm:text-lg lg:text-xl font-bold tracking-[0.01em] text-[#F3F3F3]">
            {subheading}
          </p>

          {/* Supporting Copy */}
          {cmsHero?.richHtml ? (
            <div
              className="cms-rich-text mt-4 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8] max-w-xl"
              dangerouslySetInnerHTML={{ __html: sanitizeRichText(cmsHero.richHtml) }}
            />
          ) : cmsHero?.description ? (
            <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8] max-w-xl">
              {cmsHero.description}
            </p>
          ) : (
            <div className="mt-4 space-y-3 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8] max-w-xl">
              <p>
                Experience premium fitness facilities, professional training and a motivating
                workout environment at Gold&apos;s Gym Dhanbad.
              </p>
              <p>
                Whether you are beginning your fitness journey or looking to push your limits,
                discover a fitness experience designed to inspire you.
              </p>
            </div>
          )}

          {/* CTA Action Row */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={onJoinClick}
              className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-8 text-[13px] font-heading font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <span>{primaryBtn}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onExploreClick}
              className="group inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[4px] border border-white/25 bg-[#111111]/80 px-7 text-[13px] font-heading font-bold tracking-[0.12em] text-white whitespace-nowrap cursor-pointer transition-all duration-200 hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <span>{secondaryBtn}</span>
              <ArrowDownRight
                className="h-4 w-4 text-[#FFDE00] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Closing Brand Mantra */}
          <p className="mt-8 pt-6 border-t border-white/10 font-heading text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#B8B8B8]">
            YOUR FITNESS. <span className="text-[#FFDE00]">·</span> YOUR JOURNEY.{' '}
            <span className="text-[#FFDE00]">·</span> YOUR TRANSFORMATION.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
