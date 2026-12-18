import { motion } from 'motion/react';
import { ArrowDownRight } from 'lucide-react';
import { DETAILED_SERVICES } from '../../data/servicesData';

const QUICK_INDEX = Object.values(DETAILED_SERVICES).filter((s) => s.enabled);

export function ServicesIntroduction() {
  const scrollToService = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      aria-labelledby="services-intro-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-14">
          {/* LEFT: Gym Interior Photograph */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex"
          >
            <div className="group relative w-full overflow-hidden rounded-[6px] border border-white/10 bg-[#191919] min-h-[290px] sm:min-h-[370px] lg:min-h-full">
              <img
                src="/assets/aistudio/urirenataadrienn-dog-10593863_640_2781e135.jpg"
                alt="Black and white puppy lying on grass with a spiky ball"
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

          {/* RIGHT: Editorial Intro & Quick Jump Directory */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              DISCOVER OUR FITNESS EXPERIENCE
            </p>

            <div className="mt-3 h-[3px] w-14 bg-[#FFDE00]" aria-hidden="true" />

            <h2
              id="services-intro-heading"
              className="mt-5 font-heading text-3xl sm:text-4xl lg:text-[40px] font-black tracking-[-0.02em] leading-[1.1] text-white"
            >
              MORE WAYS TO MOVE.
              <span className="block text-[#FFDE00]">MORE REASONS TO STAY FIT.</span>
            </h2>

            <div className="mt-6 space-y-4 font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8]">
              <p>
                At Gold&apos;s Gym Dhanbad, we offer a range of fitness activities and training
                options to support different workout preferences and fitness goals.
              </p>
              <p>
                From strength training and cardio workouts to group fitness activities, explore the
                available options and find what works best for you.
              </p>
            </div>

            {/* Interactive Quick-Jump Service Directory */}
            <div className="mt-7 pt-6 border-t border-white/10">
              <p className="font-heading text-[11px] font-bold tracking-[0.18em] text-[#B8B8B8]">
                EXPLORE PROGRAMS ON THIS PAGE
              </p>
              <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {QUICK_INDEX.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => scrollToService(service.id)}
                    className="group flex items-center justify-between py-1.5 border-b border-white/[0.07] text-left cursor-pointer transition-colors hover:border-[#FFDE00]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] rounded-xs"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-heading text-xs font-extrabold text-[#FFDE00] tabular-nums">
                        {service.number}.
                      </span>
                      <span className="font-heading text-xs font-bold tracking-[0.06em] text-[#F3F3F3] transition-colors group-hover:text-[#FFDE00]">
                        {service.name}
                      </span>
                    </span>
                    <ArrowDownRight
                      className="h-3.5 w-3.5 text-[#B8B8B8] transition-colors group-hover:text-[#FFDE00]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
