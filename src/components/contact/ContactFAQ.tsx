import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus } from 'lucide-react';
import { CONTACT_FAQS } from '../../data/contactData';

export function ContactFAQ() {
  const [openId, setOpenId] = useState<string | null>(CONTACT_FAQS[0]?.id ?? null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleToggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = CONTACT_FAQS.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      triggerRefs.current[(index + 1) % count]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      triggerRefs.current[(index - 1 + count) % count]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      triggerRefs.current[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      triggerRefs.current[count - 1]?.focus();
    }
  };

  return (
    <section
      id="contact-faq"
      aria-labelledby="contact-faq-heading"
      className="w-full bg-[#111111] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
            QUICK ANSWERS
          </p>
          <h2
            id="contact-faq-heading"
            className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white text-balance"
          >
            FREQUENTLY ASKED <span className="text-[#FFDE00]">QUESTIONS</span>
          </h2>
        </motion.div>

        <div className="mt-12 space-y-3.5">
          {CONTACT_FAQS.map((faq, index) => {
            const isOpen = openId === faq.id;
            const buttonId = `faq-trigger-${faq.id}`;
            const panelId = `faq-panel-${faq.id}`;

            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-[6px] border transition-colors duration-200 ${
                  isOpen
                    ? 'border-[#FFDE00]/55 bg-[#191919]'
                    : 'border-white/[0.08] bg-[#191919] hover:border-white/20'
                }`}
              >
                <h3>
                  <button
                    ref={(el) => {
                      triggerRefs.current[index] = el;
                    }}
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleToggle(faq.id)}
                    onKeyDown={(event) => handleKeyDown(event, index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 sm:px-7 sm:py-6 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FFDE00]"
                  >
                    <span
                      className={`font-heading text-sm sm:text-[15px] font-bold tracking-[0.02em] leading-snug transition-colors duration-150 ${
                        isOpen ? 'text-[#FFDE00]' : 'text-white'
                      }`}
                    >
                      {faq.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-200 ${
                        isOpen
                          ? 'border-[#FFDE00] bg-[#FFDE00] text-[#080808]'
                          : 'border-white/15 bg-[#111111] text-[#FFDE00]'
                      }`}
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-white/[0.06] px-5 pb-6 pt-4 sm:px-7">
                        <p className="font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8]">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
