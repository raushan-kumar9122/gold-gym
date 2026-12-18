import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageSquareQuote,
  Star,
} from 'lucide-react';
import { BUSINESS_INFO, MEMBER_TESTIMONIALS } from '../data/homepageData';

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const hasTestimonials = MEMBER_TESTIMONIALS.length > 0;

  const handlePrev = () => {
    if (!hasTestimonials) return;
    setActiveIndex((prev) =>
      prev === 0 ? MEMBER_TESTIMONIALS.length - 1 : prev - 1,
    );
  };

  const handleNext = () => {
    if (!hasTestimonials) return;
    setActiveIndex((prev) =>
      prev === MEMBER_TESTIMONIALS.length - 1 ? 0 : prev + 1,
    );
  };

  const activeTestimonial = hasTestimonials
    ? MEMBER_TESTIMONIALS[activeIndex]
    : null;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28 border-t border-white/[0.06]"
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
            MEMBER EXPERIENCES
          </p>
          <h2
            id="testimonials-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[44px] font-black tracking-[-0.02em] leading-[1.08] text-white"
          >
            REAL PEOPLE.{' '}
            <span className="text-[#FFDE00]">REAL FITNESS JOURNEYS.</span>
          </h2>
          <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.7] text-[#B8B8B8]">
            Every fitness journey is different. Discover genuine experiences shared by members of
            Gold&apos;s Gym Dhanbad.
          </p>
        </motion.div>

        {/* Testimonial Slider / Authentic Placeholder */}
        <div className="mx-auto mt-12 max-w-4xl">
          {hasTestimonials && activeTestimonial ? (
            <div className="relative rounded-[6px] border border-white/10 bg-[#191919] p-7 sm:p-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial.id}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8"
                >
                  <img
                    src={activeTestimonial.photo}
                    alt={activeTestimonial.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-20 w-20 rounded-full object-cover border-2 border-[#FFDE00] shrink-0"
                  />

                  <div className="flex-1 text-center sm:text-left">
                    <div
                      className="flex items-center justify-center sm:justify-start gap-1"
                      aria-label={`${activeTestimonial.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          className={`h-4 w-4 ${
                            starIndex < activeTestimonial.rating
                              ? 'fill-[#FFDE00] text-[#FFDE00]'
                              : 'text-white/20'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    <blockquote className="mt-4 font-body text-base leading-[1.75] text-white">
                      &ldquo;{activeTestimonial.review}&rdquo;
                    </blockquote>

                    <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
                      <p className="font-heading text-sm font-extrabold tracking-[0.06em] text-[#FFDE00]">
                        {activeTestimonial.name}
                      </p>
                      {activeTestimonial.googleReviewUrl && (
                        <>
                          <span className="text-white/30" aria-hidden="true">
                            ·
                          </span>
                          <a
                            href={activeTestimonial.googleReviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-body text-xs text-[#B8B8B8] hover:text-[#FFDE00] transition-colors"
                          >
                            View Google Review
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {MEMBER_TESTIMONIALS.length > 1 && (
                <div className="mt-8 flex items-center justify-between pt-6 border-t border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    {MEMBER_TESTIMONIALS.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View testimonial ${idx + 1}`}
                        className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                          idx === activeIndex
                            ? 'w-7 bg-[#FFDE00]'
                            : 'w-2 bg-white/25 hover:bg-white/45'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous testimonial"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/15 bg-[#111111] text-white cursor-pointer transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next testimonial"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-white/15 bg-[#111111] text-white cursor-pointer transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-[6px] border border-white/10 bg-[#191919] px-6 py-12 sm:px-12 sm:py-14 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#FFDE00]/35 bg-[#111111] text-[#FFDE00]">
                <MessageSquareQuote className="h-6 w-6" aria-hidden="true" />
              </div>

              <div
                className="mt-5 flex items-center justify-center gap-1.5"
                aria-hidden="true"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-[#FFDE00]/65" />
                ))}
              </div>

              <h3 className="mt-5 font-heading text-lg sm:text-xl font-extrabold tracking-[0.02em] text-white">
                Member testimonials will be updated soon.
              </h3>

              <p className="mx-auto mt-3 max-w-lg font-body text-sm leading-relaxed text-[#B8B8B8]">
                We only publish authentic, verified member stories. Check our official Google
                listing to read community reviews directly.
              </p>
            </motion.div>
          )}

          {/* CTA Button */}
          <div className="mt-8 flex justify-center">
            <a
              href={BUSINESS_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[4px] border border-[#FFDE00] px-7 text-[12px] font-heading font-extrabold tracking-[0.14em] text-[#FFDE00] whitespace-nowrap transition-all duration-200 hover:bg-[#FFDE00] hover:text-[#080808] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111111]"
            >
              <span>READ MEMBER REVIEWS</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
