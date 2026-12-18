import { motion } from 'motion/react';
import { ArrowDownRight, ArrowRight, ChevronRight } from 'lucide-react';
import { ABOUT_MEDIA } from '../../data/aboutData';

interface AboutHeroProps {
  onNavigateHome: () => void;
  onExploreGym: () => void;
  onJoinClick: () => void;
}

export function AboutHero({
  onNavigateHome,
  onExploreGym,
  onJoinClick,
}: AboutHeroProps) {
  return (
    <section
      aria-labelledby="about-hero-heading"
      className="relative w-full overflow-hidden bg-[#080808] md:min-h-[480px] lg:min-h-[530px] flex flex-col justify-center border-b border-white/[0.08]"
    >
      {/* Mobile separated top athlete visual so text stays completely unobstructed */}
      <div className="relative h-[230px] sm:h-[290px] w-full overflow-hidden md:hidden">
        <img
          src={ABOUT_MEDIA.heroAthlete}
          alt="Focused athlete training with dumbbells inside Gold's Gym Dhanbad"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[72%_25%] animate-hero-zoom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/35 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Desktop & Tablet full-width cinematic background */}
      <div className="pointer-events-none absolute inset-0 hidden md:block overflow-hidden">
        <img
          src={ABOUT_MEDIA.heroAthlete}
          alt="Focused athlete performing dumbbell training in a dark gym with golden lighting"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[75%_25%] lg:object-right animate-hero-zoom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-[#080808]/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/35"
          aria-hidden="true"
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1300px] px-4 sm:px-6 lg:px-8 pt-6 pb-14 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 font-body text-xs sm:text-[13px] text-[#B8B8B8]">
              <li>
                <a
                  href="/"
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigateHome();
                  }}
                  className="transition-colors duration-150 hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] rounded-xs"
                >
                  Home
                </a>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5 text-[#FFDE00]/70" />
              </li>
              <li aria-current="page" className="font-medium text-[#FFDE00]">
                About Us
              </li>
            </ol>
          </nav>

          {/* Top Label */}
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-[#FFDE00] shrink-0" aria-hidden="true" />
            <p className="font-heading text-[11px] sm:text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              WELCOME TO GOLD&apos;S GYM DHANBAD
            </p>
          </div>

          {/* Main Heading */}
          <h1
            id="about-hero-heading"
            className="mt-4 font-heading font-black tracking-[-0.02em] leading-[1.04] text-white text-[clamp(2.35rem,5vw,4.15rem)]"
          >
            ABOUT <span className="text-[#FFDE00]">GOLD&apos;S GYM</span>
          </h1>

          {/* Subheading */}
          <p className="mt-4 font-heading text-xs sm:text-sm font-extrabold tracking-[0.22em] text-[#F3F3F3]">
            STRENGTH. <span className="text-[#FFDE00]">·</span> DISCIPLINE.{' '}
            <span className="text-[#FFDE00]">·</span> FITNESS.{' '}
            <span className="text-[#FFDE00]">·</span> LIFESTYLE.
          </p>

          {/* Description */}
          <div className="mt-5 space-y-3 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8] max-w-xl">
            <p>
              Discover a fitness environment where dedication, consistency and determination come
              together.
            </p>
            <p>
              At Gold&apos;s Gym Dhanbad, we aim to inspire individuals to take charge of their
              fitness journey and work towards a stronger and healthier lifestyle.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={onExploreGym}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] border border-white/25 bg-[#111111]/85 px-7 text-[12px] font-heading font-bold tracking-[0.14em] text-white whitespace-nowrap cursor-pointer transition-all duration-200 hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00]"
            >
              <span>EXPLORE OUR GYM</span>
              <ArrowDownRight
                className="h-4 w-4 text-[#FFDE00] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onJoinClick}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-8 text-[12px] font-heading font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <span>JOIN NOW</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
