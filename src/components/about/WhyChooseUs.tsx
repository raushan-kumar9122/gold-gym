import { motion } from 'motion/react';
import {
  Building2,
  Dumbbell,
  MapPin,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { ABOUT_WHY_CHOOSE_ITEMS, type AboutWhyItem } from '../../data/aboutData';

function AboutWhyIcon({ icon }: { icon: AboutWhyItem['icon'] }) {
  const cls = 'h-6 w-6 text-[#FFDE00] transition-transform duration-200 group-hover:scale-110';
  switch (icon) {
    case 'sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'dumbbell':
      return <Dumbbell className={cls} aria-hidden="true" />;
    case 'user-check':
      return <UserCheck className={cls} aria-hidden="true" />;
    case 'users':
      return <Users className={cls} aria-hidden="true" />;
    case 'building':
      return <Building2 className={cls} aria-hidden="true" />;
    case 'map-pin':
      return <MapPin className={cls} aria-hidden="true" />;
  }
}

export function WhyChooseUs() {
  return (
    <section
      aria-labelledby="about-why-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06]"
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
            THE GOLD&apos;S GYM EXPERIENCE
          </p>
          <h2
            id="about-why-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white"
          >
            YOUR FITNESS JOURNEY DESERVES{' '}
            <span className="text-[#FFDE00]">THE RIGHT ENVIRONMENT.</span>
          </h2>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ABOUT_WHY_CHOOSE_ITEMS.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: (index % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="group flex flex-col rounded-[6px] border border-[#FFDE00]/22 bg-[#191919] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFDE00]/70"
            >
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#FFDE00]/25 bg-[#111111]">
                <AboutWhyIcon icon={item.icon} />
              </div>

              <h3 className="font-heading text-[15px] sm:text-base font-extrabold tracking-[0.05em] text-white">
                {item.title}
              </h3>

              <p className="mt-3 font-body text-sm leading-[1.7] text-[#B8B8B8]">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
