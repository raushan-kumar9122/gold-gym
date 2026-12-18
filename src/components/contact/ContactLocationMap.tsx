import { motion } from 'motion/react';
import { Clock, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { CONTACT_LOCATION } from '../../data/contactData';

function buildContactMapsEmbedUrl(): string | null {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  if (!apiKey || apiKey === 'MY_GOOGLE_MAPS_API_KEY') {
    return null;
  }

  const params = new URLSearchParams({
    key: apiKey,
    q: CONTACT_LOCATION.mapSearchQuery,
    language: 'en',
    region: 'IN',
    solution_id: 'gmp_mcp_codeassist_v1_aistudio',
  });

  return `https://www.google.com/maps/embed/v1/place?${params.toString()}`;
}

export function ContactLocationMap() {
  const mapsEmbedUrl = buildContactMapsEmbedUrl();

  return (
    <section
      id="contact-location-map"
      aria-labelledby="contact-map-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28 border-b border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            OZONE PLAZA · BANK MORE
          </p>
          <h2
            id="contact-map-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white text-balance"
          >
            FIND US IN <span className="text-[#FFDE00]">DHANBAD</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8]">
            Visit Gold&apos;s Gym Dhanbad and take the first step towards your fitness goals.
          </p>
        </motion.div>

        {/* Address Card + Interactive Google Map */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Address & Directions Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 flex flex-col justify-between rounded-[6px] border border-white/[0.08] bg-[#191919] p-6 sm:p-8"
          >
            <div>
              <h3 className="font-heading text-lg font-extrabold tracking-[0.04em] text-white">
                {CONTACT_LOCATION.brandName}
              </h3>
              <div className="mt-3 h-[2px] w-12 bg-[#FFDE00]" aria-hidden="true" />

              <dl className="mt-7 space-y-6">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] shrink-0">
                    <MapPin className="h-4 w-4 text-[#FFDE00]" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="font-heading text-[11px] font-bold tracking-[0.16em] text-[#FFDE00]">
                      GYM ADDRESS
                    </dt>
                    <dd className="mt-1.5 font-body text-sm leading-relaxed text-[#F3F3F3]/90">
                      {CONTACT_LOCATION.fullAddress}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] shrink-0">
                    <Clock className="h-4 w-4 text-[#FFDE00]" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="font-heading text-[11px] font-bold tracking-[0.16em] text-[#FFDE00]">
                      OPENING HOURS
                    </dt>
                    <dd className="mt-1.5 space-y-1.5 font-body text-sm text-[#B8B8B8]">
                      {CONTACT_LOCATION.hours.map((entry) => (
                        <div key={entry.days}>
                          <span className="font-medium text-white">{entry.days}:</span>{' '}
                          <span className="tabular-nums">{entry.time}</span>
                        </div>
                      ))}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/[0.08] bg-[#111111] shrink-0">
                    <Phone className="h-4 w-4 text-[#FFDE00]" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="font-heading text-[11px] font-bold tracking-[0.16em] text-[#FFDE00]">
                      FRONT DESK
                    </dt>
                    <dd className="mt-1.5 flex flex-col gap-1 font-body text-sm tabular-nums">
                      {CONTACT_LOCATION.phones.map((phone) => (
                        <a
                          key={phone.href}
                          href={phone.href}
                          className="text-white transition-colors hover:text-[#FFDE00] w-fit"
                        >
                          {phone.display}
                        </a>
                      ))}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.08]">
              <a
                href={CONTACT_LOCATION.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-5 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] whitespace-nowrap transition-colors hover:bg-[#FFE83D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#191919]"
              >
                <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>GET DIRECTIONS</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* Right: Verified Google Maps Embed */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 flex flex-col overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#191919]"
          >
            <div className="relative flex-1 min-h-[380px] sm:min-h-[450px] w-full bg-[#080808]">
              {mapsEmbedUrl ? (
                <iframe
                  title="Gold's Gym Dhanbad — Ozone Plaza, Bank More on Google Maps"
                  src={mapsEmbedUrl}
                  width="600"
                  height="450"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="h-full min-h-[380px] sm:min-h-[450px] w-full border-0"
                />
              ) : (
                <div className="flex h-full min-h-[380px] sm:min-h-[450px] flex-col items-center justify-center p-8 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#FFDE00]/45 bg-[#191919] text-[#FFDE00]">
                    <MapPin className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-heading text-lg font-extrabold text-white">
                    {CONTACT_LOCATION.brandName}
                  </h3>
                  <p className="mt-2 max-w-md font-body text-sm text-[#B8B8B8]">
                    {CONTACT_LOCATION.fullAddress}
                  </p>
                  <a
                    href={CONTACT_LOCATION.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#FFDE00] px-6 font-heading text-xs font-extrabold tracking-[0.12em] text-[#080808] hover:bg-[#FFE83D]"
                  >
                    <span>GET DIRECTIONS</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-white/[0.08] bg-[#191919] px-5 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <MapPin className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
                <p className="font-body text-xs sm:text-[13px] text-[#F3F3F3] truncate">
                  {CONTACT_LOCATION.shortAddress}
                </p>
              </div>
              <a
                href={CONTACT_LOCATION.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-heading text-[11px] font-bold tracking-[0.14em] text-[#FFDE00] whitespace-nowrap shrink-0 transition-colors hover:text-white"
              >
                <span>OPEN IN GOOGLE MAPS</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
