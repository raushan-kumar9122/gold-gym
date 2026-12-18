import { motion } from 'motion/react';
import { Compass, Target } from 'lucide-react';
import { MISSION_VISION } from '../../data/aboutData';

export function MissionVision() {
  return (
    <section
      aria-labelledby="mission-vision-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            OUR PURPOSE
          </p>
          <h2
            id="mission-vision-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[44px] font-black tracking-[-0.02em] leading-[1.08] text-white"
          >
            WHAT DRIVES US <span className="text-[#FFDE00]">FORWARD.</span>
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Card 1: Mission */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col rounded-[6px] border border-white/10 bg-[#191919] p-8 sm:p-10 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFDE00]/60"
          >
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-[4px] bg-[#FFDE00] text-[#080808] shadow-[0_8px_24px_rgba(255,222,0,0.18)]">
              <Target className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
            </div>

            <h3 className="mt-6 font-heading text-2xl sm:text-[26px] font-black tracking-[0.04em] text-white">
              {MISSION_VISION.mission.heading}
            </h3>

            <div className="mt-3.5 h-[3px] w-12 bg-[#FFDE00]" aria-hidden="true" />

            <p className="mt-5 font-body text-sm sm:text-[15px] leading-[1.8] text-[#B8B8B8]">
              {MISSION_VISION.mission.content}
            </p>
          </motion.article>

          {/* Card 2: Vision */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col rounded-[6px] border border-white/10 bg-[#111111] p-8 sm:p-10 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFDE00]/60"
          >
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-[4px] bg-[#FFDE00] text-[#080808] shadow-[0_8px_24px_rgba(255,222,0,0.18)]">
              <Compass className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
            </div>

            <h3 className="mt-6 font-heading text-2xl sm:text-[26px] font-black tracking-[0.04em] text-white">
              {MISSION_VISION.vision.heading}
            </h3>

            <div className="mt-3.5 h-[3px] w-12 bg-[#FFDE00]" aria-hidden="true" />

            <p className="mt-5 font-body text-sm sm:text-[15px] leading-[1.8] text-[#B8B8B8]">
              {MISSION_VISION.vision.content}
            </p>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
