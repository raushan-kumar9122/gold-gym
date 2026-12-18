import { motion } from 'motion/react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import { sanitizeHref } from '../../cms/sanitize';

export function ContactInfoCards() {
  const { activeCms } = useCms();
  const c = activeCms.contact;

  return (
    <section
      aria-labelledby="contact-info-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 border-b border-white/[0.06]"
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
            DIRECT CONTACT DETAILS
          </p>
          <h2
            id="contact-info-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white text-balance"
          >
            GET IN TOUCH <span className="text-[#FFDE00]">WITH US</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8]">
            Have questions about memberships, personal training or fitness programs? Our team is
            here to help you.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: VISIT OUR GYM */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col rounded-[6px] border border-white/[0.08] bg-[#191919] p-6 sm:p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFDE00]/50"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] text-[#FFDE00] transition-colors duration-200 group-hover:border-[#FFDE00]/50">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-heading text-sm font-extrabold tracking-[0.12em] text-white">
              VISIT OUR GYM
            </h3>
            <div className="mt-2.5 h-[2px] w-8 bg-[#FFDE00]" aria-hidden="true" />
            <p className="mt-4 font-body text-sm leading-[1.7] text-[#B8B8B8]">{c.address}</p>
          </motion.article>

          {/* Card 2: CALL US */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col rounded-[6px] border border-white/[0.08] bg-[#191919] p-6 sm:p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFDE00]/50"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] text-[#FFDE00] transition-colors duration-200 group-hover:border-[#FFDE00]/50">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-heading text-sm font-extrabold tracking-[0.12em] text-white">
              CALL US
            </h3>
            <div className="mt-2.5 h-[2px] w-8 bg-[#FFDE00]" aria-hidden="true" />
            <div className="mt-4 flex flex-col gap-2.5 font-body text-sm tabular-nums">
              {c.phones.map((phone) => (
                <a
                  key={phone.href}
                  href={sanitizeHref(phone.href, '#')}
                  className="font-medium text-white transition-colors duration-150 hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] rounded-xs w-fit"
                >
                  {phone.display}
                </a>
              ))}
            </div>
            <p className="mt-4 font-body text-xs text-[#B8B8B8]">
              Tap any number to speak directly with our Dhanbad front desk.
            </p>
          </motion.article>

          {/* Card 3: EMAIL US */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col rounded-[6px] border border-white/[0.08] bg-[#191919] p-6 sm:p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFDE00]/50"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] text-[#FFDE00] transition-colors duration-200 group-hover:border-[#FFDE00]/50">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-heading text-sm font-extrabold tracking-[0.12em] text-white">
              EMAIL US
            </h3>
            <div className="mt-2.5 h-[2px] w-8 bg-[#FFDE00]" aria-hidden="true" />
            <a
              href={`mailto:${c.email}`}
              className="mt-4 font-body text-sm font-medium text-white break-all transition-colors duration-150 hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] rounded-xs"
            >
              {c.email}
            </a>
            <p className="mt-4 font-body text-xs text-[#B8B8B8]">
              Send us membership or general fitness questions anytime.
            </p>
          </motion.article>

          {/* Card 4: OPENING HOURS */}
          <motion.article
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col rounded-[6px] border border-white/[0.08] bg-[#191919] p-6 sm:p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#FFDE00]/50"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] text-[#FFDE00] transition-colors duration-200 group-hover:border-[#FFDE00]/50">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-heading text-sm font-extrabold tracking-[0.12em] text-white">
              OPENING HOURS
            </h3>
            <div className="mt-2.5 h-[2px] w-8 bg-[#FFDE00]" aria-hidden="true" />
            <dl className="mt-4 space-y-3 font-body text-sm">
              {c.openingHours.map((entry) => (
                <div key={entry.days}>
                  <dt className="font-medium text-white">{entry.days}</dt>
                  <dd className="mt-0.5 text-[#FFDE00] tabular-nums">{entry.time}</dd>
                </div>
              ))}
            </dl>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
