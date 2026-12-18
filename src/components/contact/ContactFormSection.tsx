import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  CONTACT_INTEREST_OPTIONS,
  CONTACT_LOCATION,
} from '../../data/contactData';
import { buildWhatsAppUrl } from '../../data/homepageData';
import { submitPublicEnquiry } from '../../cms/cmsService';

type FormStatus =
  | { state: 'idle' }
  | { state: 'submitting' }
  | { state: 'backend_required' }
  | { state: 'success' }
  | { state: 'error'; message: string };

interface FieldErrors {
  fullName?: string;
  mobile?: string;
  email?: string;
  interestedIn?: string;
}

function normalizeIndianMobile(value: string): string {
  const digits = value.replace(/[\s\-()]/g, '');
  if (digits.startsWith('+91') && digits.length === 13) return digits.slice(3);
  if (digits.startsWith('91') && digits.length === 12) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 11) return digits.slice(1);
  return digits;
}

function validateIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeIndianMobile(value));
}

function validateOptionalEmail(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export function ContactFormSection() {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [interestedIn, setInterestedIn] = useState<string>('');
  const [preferredVisitDate, setPreferredVisitDate] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>({ state: 'idle' });

  const todayIsoDate = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, []);

  const buildDirectWhatsAppHref = () => {
    const cleanedMobile = normalizeIndianMobile(mobile);
    const lines = [
      "Hello Gold's Gym Dhanbad, I would like to submit an enquiry:",
      `Name: ${fullName.trim()}`,
      `Mobile: +91 ${cleanedMobile}`,
      `Interested In: ${interestedIn}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      preferredVisitDate ? `Preferred Visit Date: ${preferredVisitDate}` : null,
      message.trim() ? `Message: ${message.trim()}` : null,
    ].filter(Boolean);

    return buildWhatsAppUrl(lines.join('\n'));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.state === 'submitting') return;

    const nextErrors: FieldErrors = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    if (!validateIndianMobile(mobile)) {
      nextErrors.mobile =
        'Please enter a valid 10-digit Indian mobile number (starting with 6–9).';
    }

    if (!validateOptionalEmail(email)) {
      nextErrors.email = 'Please enter a valid email address or leave this field blank.';
    }

    if (!interestedIn) {
      nextErrors.interestedIn = 'Please select what you are interested in.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStatus({ state: 'submitting' });

    try {
      await submitPublicEnquiry({
        fullName: fullName.trim(),
        mobile: `+91${normalizeIndianMobile(mobile)}`,
        email: email.trim(),
        interestedIn,
        preferredVisitDate,
        message: message.trim(),
        source: 'contact_page',
      });
      setStatus({ state: 'success' });
    } catch {
      setStatus({
        state: 'error',
        message:
          'We could not submit your enquiry right now. Please try again or reach our desk directly via WhatsApp or phone.',
      });
    }
  };

  const handleReset = () => {
    setFullName('');
    setMobile('');
    setEmail('');
    setInterestedIn('');
    setPreferredVisitDate('');
    setMessage('');
    setErrors({});
    setStatus({ state: 'idle' });
  };

  return (
    <section
      id="contact-enquiry-form"
      aria-labelledby="contact-form-heading"
      className="w-full bg-[#080808] py-20 sm:py-24 lg:py-28 border-b border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Heading + Direct Assistance Info */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00]">
              MEMBERSHIP &amp; TRAINING ENQUIRY
            </p>
            <h2
              id="contact-form-heading"
              className="mt-3 font-heading text-3xl sm:text-4xl lg:text-[42px] font-black tracking-[-0.02em] leading-[1.08] text-white text-balance"
            >
              HAVE A QUESTION? <span className="text-[#FFDE00]">LET&apos;S TALK.</span>
            </h2>
            <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8]">
              Fill out the form below and our team will get in touch with you.
            </p>

            {/* Direct Reception Assistance Box */}
            <div className="mt-8 rounded-[6px] border border-white/[0.08] bg-[#191919] p-6 sm:p-7">
              <h3 className="font-heading text-sm font-extrabold tracking-[0.12em] text-white">
                PREFER TO SPEAK DIRECTLY?
              </h3>
              <div className="mt-2.5 h-[2px] w-10 bg-[#FFDE00]" aria-hidden="true" />
              <p className="mt-4 font-body text-sm leading-relaxed text-[#B8B8B8]">
                Connect directly with our reception desk at Ozone Plaza, Bank More for immediate
                assistance with membership plans, timings, or personal training.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3">
                <a
                  href={CONTACT_LOCATION.primaryPhoneHref}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 font-heading text-xs font-extrabold tracking-[0.12em] text-[#080808] whitespace-nowrap transition-colors hover:bg-[#FFE83D]"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">{CONTACT_LOCATION.primaryPhoneDisplay}</span>
                </a>
                <a
                  href={CONTACT_LOCATION.whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[4px] border border-[#FFDE00]/70 bg-[#111111] px-4 font-heading text-xs font-bold tracking-[0.12em] text-white whitespace-nowrap transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
                >
                  <MessageCircle className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
                  <span>WHATSAPP US</span>
                </a>
              </div>

              <div className="mt-6 pt-5 border-t border-white/[0.08] space-y-1.5 font-body text-xs text-[#B8B8B8]">
                {CONTACT_LOCATION.hours.map((entry) => (
                  <p key={entry.days}>
                    <span className="font-medium text-white">{entry.days}:</span>{' '}
                    <span className="tabular-nums">{entry.time}</span>
                  </p>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Column: Enquiry Form Surface */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 overflow-hidden rounded-[6px] border border-white/[0.08] bg-[#191919]"
          >
            <div className="h-[3px] w-full bg-[#FFDE00]" aria-hidden="true" />

            <div className="p-6 sm:p-8 lg:p-10">
              {status.state === 'success' ? (
                <div className="space-y-6" role="status" aria-live="polite">
                  <div className="rounded-[4px] border border-[#FFDE00]/45 bg-[#111111] p-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 text-[#FFDE00] shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-heading text-base font-extrabold tracking-[0.04em] text-white">
                          ENQUIRY RECEIVED
                        </h3>
                        <p className="mt-2 font-body text-sm leading-relaxed text-[#F3F3F3]/90">
                          Thank you for contacting Gold&apos;s Gym Dhanbad! Your enquiry has been
                          submitted successfully. Our team will contact you soon.
                        </p>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-[4px] bg-[#FFDE00] px-7 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] cursor-pointer transition-colors hover:bg-[#FFE83D]"
                  >
                    SEND ANOTHER ENQUIRY
                  </button>
                </div>
              ) : status.state === 'backend_required' ? (
                <div className="space-y-6" role="status" aria-live="polite">
                  <div className="rounded-[4px] border border-[#FFDE00]/45 bg-[#111111] p-6">
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 text-[#FFDE00] shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-heading text-sm sm:text-base font-extrabold tracking-[0.04em] text-white">
                          Backend Configuration Required
                        </h3>
                        <p className="mt-2 font-body text-sm leading-relaxed text-[#B8B8B8]">
                          An online enquiry backend endpoint is not connected yet, so your form was
                          not stored on a server. Your enquiry details are validated—send them
                          instantly to Gold&apos;s Gym Dhanbad on WhatsApp or call our front desk
                          now.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary of validated details */}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-[4px] border border-white/[0.08] bg-[#111111] p-4 font-body text-xs">
                    <div>
                      <dt className="text-[#B8B8B8]">Full Name</dt>
                      <dd className="mt-0.5 font-medium text-white">{fullName.trim()}</dd>
                    </div>
                    <div>
                      <dt className="text-[#B8B8B8]">Mobile Number</dt>
                      <dd className="mt-0.5 font-medium text-white tabular-nums">
                        +91 {normalizeIndianMobile(mobile)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#B8B8B8]">Interested In</dt>
                      <dd className="mt-0.5 font-medium text-[#FFDE00]">{interestedIn}</dd>
                    </div>
                    {preferredVisitDate && (
                      <div>
                        <dt className="text-[#B8B8B8]">Preferred Visit Date</dt>
                        <dd className="mt-0.5 font-medium text-white tabular-nums">
                          {preferredVisitDate}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href={buildDirectWhatsAppHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#FFDE00] px-5 font-heading text-xs font-extrabold tracking-[0.12em] text-[#080808] transition-colors hover:bg-[#FFE83D]"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>SEND VIA WHATSAPP</span>
                    </a>
                    <a
                      href={CONTACT_LOCATION.primaryPhoneHref}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] border border-[#FFDE00]/75 bg-[#111111] px-5 font-heading text-xs font-bold tracking-[0.12em] text-white transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
                    >
                      <Phone className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">{CONTACT_LOCATION.primaryPhoneDisplay}</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStatus({ state: 'idle' })}
                    className="font-heading text-xs font-bold tracking-[0.1em] text-[#B8B8B8] cursor-pointer transition-colors hover:text-[#FFDE00]"
                  >
                    Edit Enquiry Details
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* 1. Full Name */}
                    <div>
                      <label
                        htmlFor="contact-full-name"
                        className="block font-heading text-[11px] font-bold tracking-[0.12em] text-[#F3F3F3]"
                      >
                        FULL NAME <span className="text-[#FFDE00]">*</span>
                      </label>
                      <input
                        id="contact-full-name"
                        name="fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) {
                            setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }
                        }}
                        placeholder="Enter your full name"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'contact-full-name-error' : undefined}
                        className="mt-2 h-12 w-full rounded-[4px] border border-white/15 bg-[#080808] px-4 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#FFDE00] focus:outline-none"
                      />
                      {errors.fullName && (
                        <p
                          id="contact-full-name-error"
                          role="alert"
                          className="mt-1.5 font-body text-xs text-[#FFDE00]"
                        >
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    {/* 2. Mobile Number with +91 Indian country prefix */}
                    <div>
                      <label
                        htmlFor="contact-mobile"
                        className="block font-heading text-[11px] font-bold tracking-[0.12em] text-[#F3F3F3]"
                      >
                        MOBILE NUMBER <span className="text-[#FFDE00]">*</span>
                      </label>
                      <div className="mt-2 flex h-12 w-full overflow-hidden rounded-[4px] border border-white/15 bg-[#080808] transition-colors focus-within:border-[#FFDE00]">
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center border-r border-white/15 bg-[#111111] px-3.5 font-heading text-xs font-bold tracking-[0.06em] text-[#FFDE00] tabular-nums select-none"
                        >
                          +91
                        </span>
                        <input
                          id="contact-mobile"
                          name="mobile"
                          type="tel"
                          inputMode="numeric"
                          required
                          autoComplete="tel-national"
                          maxLength={14}
                          value={mobile}
                          onChange={(e) => {
                            setMobile(e.target.value);
                            if (errors.mobile) {
                              setErrors((prev) => ({ ...prev, mobile: undefined }));
                            }
                          }}
                          placeholder="98765 43210"
                          aria-invalid={Boolean(errors.mobile)}
                          aria-describedby={errors.mobile ? 'contact-mobile-error' : undefined}
                          className="h-full w-full bg-transparent px-3.5 font-body text-sm tabular-nums text-white placeholder:text-white/35 focus:outline-none"
                        />
                      </div>
                      {errors.mobile && (
                        <p
                          id="contact-mobile-error"
                          role="alert"
                          className="mt-1.5 font-body text-xs text-[#FFDE00]"
                        >
                          {errors.mobile}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* 3. Email Address (Optional) */}
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-heading text-[11px] font-bold tracking-[0.12em] text-[#F3F3F3]"
                      >
                        EMAIL ADDRESS{' '}
                        <span className="font-normal text-[#B8B8B8]">(Optional)</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        className="mt-2 h-12 w-full rounded-[4px] border border-white/15 bg-[#080808] px-4 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#FFDE00] focus:outline-none"
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 font-body text-xs text-[#FFDE00]"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* 4. Interested In (Required Dropdown) */}
                    <div>
                      <label
                        htmlFor="contact-interested-in"
                        className="block font-heading text-[11px] font-bold tracking-[0.12em] text-[#F3F3F3]"
                      >
                        INTERESTED IN <span className="text-[#FFDE00]">*</span>
                      </label>
                      <select
                        id="contact-interested-in"
                        name="interestedIn"
                        required
                        value={interestedIn}
                        onChange={(e) => {
                          setInterestedIn(e.target.value);
                          if (errors.interestedIn) {
                            setErrors((prev) => ({ ...prev, interestedIn: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.interestedIn)}
                        aria-describedby={
                          errors.interestedIn ? 'contact-interested-error' : undefined
                        }
                        className="mt-2 h-12 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3.5 font-body text-sm text-white transition-colors focus:border-[#FFDE00] focus:outline-none"
                      >
                        <option value="" className="bg-[#080808] text-[#B8B8B8]">
                          Select an option
                        </option>
                        {CONTACT_INTEREST_OPTIONS.map((option) => (
                          <option key={option} value={option} className="bg-[#080808] text-white">
                            {option}
                          </option>
                        ))}
                      </select>
                      {errors.interestedIn && (
                        <p
                          id="contact-interested-error"
                          role="alert"
                          className="mt-1.5 font-body text-xs text-[#FFDE00]"
                        >
                          {errors.interestedIn}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 5. Preferred Visit Date (Optional) */}
                  <div>
                    <label
                      htmlFor="contact-visit-date"
                      className="block font-heading text-[11px] font-bold tracking-[0.12em] text-[#F3F3F3]"
                    >
                      PREFERRED VISIT DATE{' '}
                      <span className="font-normal text-[#B8B8B8]">(Optional)</span>
                    </label>
                    <div className="relative mt-2">
                      <Calendar
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FFDE00]/80"
                        aria-hidden="true"
                      />
                      <input
                        id="contact-visit-date"
                        name="preferredVisitDate"
                        type="date"
                        min={todayIsoDate}
                        value={preferredVisitDate}
                        onChange={(e) => setPreferredVisitDate(e.target.value)}
                        className="h-12 w-full rounded-[4px] border border-white/15 bg-[#080808] pl-10 pr-4 font-body text-sm tabular-nums text-white [color-scheme:dark] transition-colors focus:border-[#FFDE00] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* 6. Your Message (Optional) */}
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-heading text-[11px] font-bold tracking-[0.12em] text-[#F3F3F3]"
                    >
                      YOUR MESSAGE{' '}
                      <span className="font-normal text-[#B8B8B8]">(Optional)</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your fitness goals, preferred workout schedule, or any questions..."
                      className="mt-2 w-full rounded-[4px] border border-white/15 bg-[#080808] px-4 py-3 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#FFDE00] focus:outline-none resize-y"
                    />
                  </div>

                  {status.state === 'error' && (
                    <p
                      role="alert"
                      className="rounded-[4px] border border-[#FFDE00]/45 bg-[#111111] px-4 py-3 font-body text-xs text-[#FFDE00]"
                    >
                      {status.message}
                    </p>
                  )}

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={status.state === 'submitting'}
                      className="inline-flex min-h-[50px] w-full sm:w-auto sm:min-w-[230px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FFDE00] px-8 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] cursor-pointer transition-all duration-150 hover:bg-[#FFE83D] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#191919]"
                    >
                      {status.state === 'submitting' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>SENDING...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>SEND ENQUIRY</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
