import { motion } from 'motion/react';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import {
  buildServiceWhatsAppUrl,
  type DetailedServiceConfig,
  type ServiceOptionName,
} from '../../data/servicesData';

interface ServiceFeatureSectionProps {
  service: DetailedServiceConfig;
  imagePosition: 'left' | 'right';
  surface: 'black' | 'secondary';
  onEnquire: (serviceName: ServiceOptionName) => void;
}

export function ServiceFeatureSection({
  service,
  imagePosition,
  surface,
  onEnquire,
}: ServiceFeatureSectionProps) {
  if (!service.enabled) return null;

  const bgClass = surface === 'black' ? 'bg-[#080808]' : 'bg-[#111111]';
  const isImageLeft = imagePosition === 'left';

  return (
    <section
      id={service.id}
      aria-labelledby={`${service.id}-heading`}
      className={`w-full ${bgClass} py-16 sm:py-20 lg:py-24 border-t border-white/[0.06] scroll-mt-20`}
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-10 lg:gap-14">
          {/* Image Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-6 flex ${isImageLeft ? 'lg:order-1' : 'lg:order-2'}`}
          >
            <div className="group relative w-full overflow-hidden rounded-[6px] border border-white/10 bg-[#191919] aspect-[4/3] lg:aspect-auto lg:min-h-[420px]">
              <img
                src={service.image}
                alt={service.imageAlt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/65 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute bottom-0 inset-x-0 h-[3px] bg-[#FFDE00]"
                aria-hidden="true"
              />
            </div>
          </motion.div>

          {/* Editorial Content Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className={`lg:col-span-6 flex flex-col justify-center ${
              isImageLeft ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            {/* Clean Editorial Index & Service Label */}
            <div className="flex items-center gap-3">
              <span className="font-heading text-xl sm:text-2xl font-black text-[#FFDE00] tabular-nums leading-none">
                {service.number}.
              </span>
              <span className="h-[1px] w-7 bg-[#FFDE00]/60 shrink-0" aria-hidden="true" />
              <p className="font-heading text-xs font-extrabold tracking-[0.2em] text-[#FFDE00]">
                {service.name}
              </p>
            </div>

            <h2
              id={`${service.id}-heading`}
              className="mt-4 font-heading text-2xl sm:text-3xl lg:text-[36px] font-black tracking-[-0.02em] leading-[1.12] text-white"
            >
              {service.headline}
            </h2>

            <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8]">
              {service.description}
            </p>

            {/* Key Highlights */}
            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-5 border-t border-white/10">
              {service.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 font-body text-sm text-[#F3F3F3]"
                >
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-[3px] bg-[#FFDE00]/15 text-[#FFDE00] shrink-0"
                    aria-hidden="true"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.6]" />
                  </span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            {/* Service CTAs: Enquiry Modal + Dynamic Service WhatsApp */}
            <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => onEnquire(service.optionValue)}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-6 text-[12px] font-heading font-extrabold tracking-[0.12em] text-[#080808] whitespace-nowrap cursor-pointer transition-all duration-200 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
              >
                <span>{service.ctaLabel}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <a
                href={buildServiceWhatsAppUrl(service.optionValue)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ask about ${service.optionValue} on WhatsApp`}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-white/20 bg-[#191919] px-5 text-[12px] font-heading font-bold tracking-[0.12em] text-white whitespace-nowrap transition-colors duration-200 hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00]"
              >
                <MessageCircle className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
                <span>WHATSAPP</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
