import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { ABOUT_MEDIA, WHO_WE_ARE_HIGHLIGHTS } from '../../data/aboutData';

interface WhoWeAreProps {
  onDiscoverExperience: () => void;
}

export function WhoWeAre({ onDiscoverExperience }: WhoWeAreProps) {
  return (
    <section
      id="who-we-are"
      aria-labelledby="who-we-are-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-14">
          {/* LEFT: Large Gym Interior Photograph */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex"
          >
            <div className="group relative w-full overflow-hidden rounded-[6px] border border-white/10 bg-[#191919] min-h-[300px] sm:min-h-[380px] lg:min-h-full">
              <img
                src={ABOUT_MEDIA.gymInterior}
                alt="Gold's Gym Dhanbad modern gym interior and strength training racks"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/60 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute bottom-0 inset-x-0 h-[3px] bg-[#FFDE00]"
                aria-hidden="true"
              />
            </div>
          </motion.div>

          {/* RIGHT: Editorial Story & Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              WHO WE ARE
            </p>

            <div className="mt-3 h-[3px] w-14 bg-[#FFDE00]" aria-hidden="true" />

            <h2
              id="who-we-are-heading"
              className="mt-5 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.1] text-white"
            >
              MORE THAN A GYM.
              <span className="block text-[#FFDE00]">A FITNESS LIFESTYLE.</span>
            </h2>

            <div className="mt-6 space-y-4 font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8]">
              <p>
                Gold&apos;s Gym Dhanbad is a fitness destination for individuals who want to improve
                their <span className="font-medium text-white">strength</span>,{' '}
                <span className="font-medium text-white">fitness</span> and overall lifestyle.
              </p>
              <p>
                We believe that fitness is not just about physical appearance. It is about{' '}
                <span className="font-medium text-[#FFDE00]">discipline</span>,{' '}
                <span className="font-medium text-[#FFDE00]">consistency</span>,{' '}
                <span className="font-medium text-[#FFDE00]">confidence</span> and building healthy
                habits.
              </p>
              <p>
                Our fitness environment brings together workout facilities, training options and
                group fitness activities to encourage people to stay active and work towards their
                individual goals.
              </p>
            </div>

            <ul className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-6 border-t border-white/10">
              {WHO_WE_ARE_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 font-body text-sm font-medium text-[#F3F3F3]"
                >
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-[3px] bg-[#FFDE00]/15 text-[#FFDE00] shrink-0"
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <button
                type="button"
                onClick={onDiscoverExperience}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-7 text-[12px] font-heading font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
              >
                <span>DISCOVER OUR FITNESS EXPERIENCE</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
