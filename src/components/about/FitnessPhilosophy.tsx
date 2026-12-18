import { motion } from 'motion/react';
import { Dumbbell, Flame, Heart, ShieldCheck } from 'lucide-react';
import { PHILOSOPHY_PILLARS, type PhilosophyPillar } from '../../data/aboutData';

function PillarIcon({ icon }: { icon: PhilosophyPillar['icon'] }) {
  const cls = 'h-6 w-6 text-[#FFDE00] transition-transform duration-200 group-hover:scale-110';
  switch (icon) {
    case 'dumbbell':
      return <Dumbbell className={cls} aria-hidden="true" />;
    case 'flame':
      return <Flame className={cls} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case 'heart':
      return <Heart className={cls} aria-hidden="true" />;
  }
}

export function FitnessPhilosophy() {
  return (
    <section
      id="fitness-philosophy"
      aria-labelledby="philosophy-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06] scroll-mt-20"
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
            OUR PHILOSOPHY
          </p>
          <h2
            id="philosophy-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white"
          >
            FITNESS IS NOT A DESTINATION.
            <span className="block text-[#FFDE00]">IT&apos;S A LIFESTYLE.</span>
          </h2>
          <div className="mt-4 space-y-2.5 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8]">
            <p>
              We believe that meaningful fitness progress comes from dedication, discipline and
              consistency.
            </p>
            <p>
              Every individual has different fitness goals. Our aim is to provide a motivating
              workout environment where people can focus on their personal fitness journey.
            </p>
          </div>
        </motion.div>

        {/* Four Philosophy Cards */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PHILOSOPHY_PILLARS.map((pillar, index) => (
            <motion.article
              key={pillar.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col rounded-[6px] border border-white/[0.08] bg-[#191919] p-7 transition-all duration-200 hover:-translate-y-1.5 hover:border-[#FFDE00]/55"
            >
              <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] transition-colors duration-200 group-hover:border-[#FFDE00]/50">
                <PillarIcon icon={pillar.icon} />
              </div>

              <h3 className="font-heading text-base font-extrabold tracking-[0.08em] text-white">
                {pillar.title}
              </h3>

              <div className="mt-3 h-[2px] w-8 bg-[#FFDE00]/70 transition-all duration-200 group-hover:w-12 group-hover:bg-[#FFDE00]" />

              <p className="mt-4 font-body text-sm leading-[1.7] text-[#B8B8B8]">
                {pillar.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
