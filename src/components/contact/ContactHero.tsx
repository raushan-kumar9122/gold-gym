import { motion } from 'motion/react';
import { ArrowRight, ChevronRight, Phone } from 'lucide-react';
import { CONTACT_LOCATION, CONTACT_MEDIA } from '../../data/contactData';

interface ContactHeroProps {
  onNavigateHome: () => void;
  onGetMembership: () => void;
}

export function ContactHero({ onNavigateHome, onGetMembership }: ContactHeroProps) {
  return (
    <section
      aria-labelledby="contact-hero-heading"
      className="relative w-full overflow-hidden bg-[#080808] md:min-h-[480px] lg:min-h-[540px] flex flex-col justify-center border-b border-white/[0.08]"
    >
      {/* Mobile separated reception visual so headline stays legible and unobstructed */}
      <div className="relative h-[225px] sm:h-[290px] w-full overflow-hidden md:hidden">
        <img
          src={CONTACT_MEDIA.heroReception}
          alt="Modern black and gold reception desk and training floor inside Gold's Gym Dhanbad"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center animate-hero-zoom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/40 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Desktop & Tablet full-width cinematic reception background */}
      <div className="pointer-events-none absolute inset-0 hidden md:block overflow-hidden">
        <img
          src={CONTACT_MEDIA.heroReception}
          alt="Luxury dark reception desk and workout interior at Gold's Gym Dhanbad"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-right animate-hero-zoom"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/88 to-[#080808]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/40"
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
          {/* Breadcrumb */}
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
                Contact Us
              </li>
            </ol>
          </nav>

          {/* Brand Eyebrow */}
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-[#FFDE00] shrink-0" aria-hidden="true" />
            <p className="font-heading text-[11px] sm:text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              GOLD&apos;S GYM DHANBAD
            </p>
          </div>

          {/* Main Heading */}
          <h1
            id="contact-hero-heading"
            className="mt-4 font-heading font-black tracking-[-0.02em] leading-[1.04] text-white text-[clamp(2.3rem,5vw,4.25rem)] text-balance"
          >
            <span className="block">LET&apos;S GET YOU</span>
            <span className="block text-[#FFDE00]">STARTED.</span>
          </h1>

          {/* Supporting Text */}
          <p className="mt-5 font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8] max-w-xl">
            Your fitness journey starts with one conversation. Connect with Gold&apos;s Gym
            Dhanbad and take the first step towards a stronger, healthier and more confident you.
          </p>

          {/* Hero CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4">
            <a
              href={CONTACT_LOCATION.primaryPhoneHref}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] border border-[#FFDE00]/75 bg-[#111111]/85 px-7 text-[12px] font-heading font-bold tracking-[0.14em] text-white whitespace-nowrap transition-all duration-200 hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00]"
            >
              <Phone className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
              <span>CALL NOW</span>
            </a>

            <button
              type="button"
              onClick={onGetMembership}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-8 text-[12px] font-heading font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <span>GET MEMBERSHIP</span>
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
