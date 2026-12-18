import { motion } from 'motion/react';
import { ABOUT_FACILITIES } from '../../data/aboutData';

export function FacilitiesSection() {
  const visibleFacilities = ABOUT_FACILITIES.filter((item) => item.enabled);

  return (
    <section
      aria-labelledby="facilities-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            FITNESS FACILITIES
          </p>
          <h2
            id="facilities-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white"
          >
            EVERYTHING YOU NEED TO{' '}
            <span className="text-[#FFDE00]">FOCUS ON FITNESS.</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8]">
            Explore the available facilities and amenities at Gold&apos;s Gym Dhanbad.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {visibleFacilities.map((facility, index) => (
            <motion.article
              key={facility.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: (index % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group flex h-full flex-col overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#191919] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FFDE00]/55"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#080808]">
                <img
                  src={facility.image}
                  alt={facility.imageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#191919] via-transparent to-transparent opacity-65"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-heading text-base sm:text-[17px] font-extrabold tracking-[0.06em] text-[#FFDE00]">
                  {facility.title}
                </h3>
                <p className="mt-3 font-body text-sm leading-[1.7] text-[#F3F3F3]/90">
                  {facility.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <p className="mt-8 font-body text-xs text-[#B8B8B8]">
          Facility listings and amenity availability can be updated by club administration and are
          subject to confirmation at the Gold&apos;s Gym Dhanbad reception desk.
        </p>
      </div>
    </section>
  );
}
