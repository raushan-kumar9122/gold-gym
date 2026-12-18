import { motion } from 'motion/react';
import { Award, CalendarDays, Dumbbell, Star } from 'lucide-react';
import { TRUST_HIGHLIGHTS, type HighlightItem } from '../data/homepageData';

function HighlightIcon({ icon }: { icon: HighlightItem['icon'] }) {
  const iconClass = 'h-6 w-6 text-[#FFDE00]';
  switch (icon) {
    case 'star':
      return <Star className={iconClass} aria-hidden="true" />;
    case 'dumbbell':
      return <Dumbbell className={iconClass} aria-hidden="true" />;
    case 'award':
      return <Award className={iconClass} aria-hidden="true" />;
    case 'calendar':
      return <CalendarDays className={iconClass} aria-hidden="true" />;
  }
}

export function TrustHighlights() {
  return (
    <section
      aria-label="Gym Highlights"
      className="w-full bg-[#111111] border-y border-white/[0.08]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-white/[0.08]">
          {TRUST_HIGHLIGHTS.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.38, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className={`group flex flex-col items-start px-4 sm:px-6 lg:px-7 py-7 sm:py-9 transition-colors duration-200 hover:bg-[#191919]/60 ${
                index % 2 === 1 ? 'border-l border-white/[0.08] lg:border-l-0' : ''
              } ${index >= 2 ? 'border-t border-white/[0.08] lg:border-t-0' : ''}`}
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-[4px] bg-[#191919] border border-white/[0.08] transition-colors duration-200 group-hover:border-[#FFDE00]/50">
                <HighlightIcon icon={item.icon} />
              </div>

              <p className="font-heading text-2xl sm:text-[28px] font-black tracking-[-0.01em] text-white tabular-nums leading-none">
                {item.title}
              </p>

              <p className="mt-2 font-heading text-[11px] sm:text-xs font-bold tracking-[0.16em] text-[#FFDE00]">
                {item.label}
              </p>

              <p className="mt-2 font-body text-xs sm:text-[13px] leading-relaxed text-[#B8B8B8]">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
