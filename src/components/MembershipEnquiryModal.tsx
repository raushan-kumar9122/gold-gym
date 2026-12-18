import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import { LOGO_SRC } from './Header';
import {
  BUSINESS_INFO,
  MEMBERSHIP_PLANS,
  buildWhatsAppUrl,
} from '../data/homepageData';
import { submitPublicEnquiry } from '../cms/cmsService';

interface MembershipEnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPlan?: string;
  initialMessage?: string;
}

const PLAN_OPTIONS = [
  ...MEMBERSHIP_PLANS.map((plan) => plan.name),
  'GENERAL MEMBERSHIP ENQUIRY',
];

const WORKOUT_TIMES = [
  'Morning (6:00 AM – 10:00 AM)',
  'Midday (10:00 AM – 4:00 PM)',
  'Evening (4:00 PM – 9:00 PM)',
  'Flexible',
];

type SubmissionState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'backend_required' }
  | { status: 'success' }
  | { status: 'error'; message: string };

function validateIndianMobile(value: string): boolean {
  const cleaned = value.replace(/[\s\-()]/g, '');
  const normalized = cleaned.startsWith('+91')
    ? cleaned.slice(3)
    : cleaned.startsWith('91') && cleaned.length === 12
      ? cleaned.slice(2)
      : cleaned.startsWith('0') && cleaned.length === 11
        ? cleaned.slice(1)
        : cleaned;
  return /^[6-9]\d{9}$/.test(normalized);
}

function validateEmail(value: string): boolean {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function MembershipEnquiryModal({
  isOpen,
  onClose,
  initialPlan,
  initialMessage,
}: MembershipEnquiryModalProps) {
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(
    initialPlan && PLAN_OPTIONS.includes(initialPlan)
      ? initialPlan
      : PLAN_OPTIONS[0],
  );
  const [preferredTime, setPreferredTime] = useState('');
  const [message, setMessage] = useState(initialMessage ?? '');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    mobile?: string;
    email?: string;
  }>({});
  const [submission, setSubmission] = useState<SubmissionState>({ status: 'idle' });

  useEffect(() => {
    if (isOpen) {
      if (initialPlan && PLAN_OPTIONS.includes(initialPlan)) {
        setSelectedPlan(initialPlan);
      } else if (!initialPlan) {
        setSelectedPlan(PLAN_OPTIONS[0]);
      }
      if (initialMessage !== undefined) {
        setMessage(initialMessage);
      }
      setFieldErrors({});
      setSubmission({ status: 'idle' });
    }
  }, [isOpen, initialPlan, initialMessage]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && submission.status !== 'submitting') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, submission.status]);

  const handleClose = () => {
    if (submission.status === 'submitting') return;
    onClose();
  };

  const buildDirectWhatsAppEnquiry = () => {
    const lines = [
      "Hello Gold's Gym Dhanbad, I would like to submit a membership enquiry:",
      `Name: ${fullName.trim()}`,
      `Mobile: ${mobile.trim()}`,
      `Membership Plan: ${selectedPlan}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      preferredTime ? `Preferred Workout Time: ${preferredTime}` : null,
      message.trim() ? `Message: ${message.trim()}` : null,
    ].filter(Boolean);

    return buildWhatsAppUrl(lines.join('\n'));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submission.status === 'submitting') return;

    const errors: { fullName?: string; mobile?: string; email?: string } = {};

    if (fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    if (!validateIndianMobile(mobile)) {
      errors.mobile =
        'Please enter a valid 10-digit Indian mobile number (starting with 6–9).';
    }

    if (!validateEmail(email)) {
      errors.email = 'Please enter a valid email address or leave it blank.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setSubmission({ status: 'submitting' });

    try {
      await submitPublicEnquiry({
        fullName: fullName.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        interestedIn: selectedPlan,
        preferredVisitDate: preferredTime,
        message: message.trim(),
        source: 'membership_modal',
      });
      setSubmission({ status: 'success' });
    } catch {
      setSubmission({
        status: 'error',
        message:
          'We could not submit your enquiry right now. Please try again or contact us directly via WhatsApp or phone.',
      });
    }
  };

  const handleResetAndClose = () => {
    setFullName('');
    setMobile('');
    setEmail('');
    setPreferredTime('');
    setMessage('');
    setFieldErrors({});
    setSubmission({ status: 'idle' });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="membership-enquiry-title"
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/82 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Dialog Surface */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 my-auto w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-[6px] border border-white/12 bg-[#191919] shadow-[0_24px_64px_rgba(0,0,0,0.92)]"
          >
            <div className="h-[3px] w-full bg-[#FFDE00]" aria-hidden="true" />

            <div className="p-5 sm:p-7">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={LOGO_SRC}
                    alt="Gold's Gym Official Logo"
                    referrerPolicy="no-referrer"
                    className="h-10 w-auto object-contain shrink-0"
                  />
                  <div>
                    <h2
                      id="membership-enquiry-title"
                      className="font-heading text-base sm:text-lg font-black tracking-[0.04em] text-white"
                    >
                      START YOUR FITNESS JOURNEY
                    </h2>
                    <p className="mt-0.5 font-heading text-[11px] font-bold tracking-[0.14em] text-[#FFDE00]">
                      {BUSINESS_INFO.shortName}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close membership enquiry modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-white/70 cursor-pointer transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {submission.status === 'success' ? (
                <div className="mt-6 space-y-5">
                  <div className="rounded-[4px] border border-[#FFDE00]/40 bg-[#111111] p-5">
                    <div className="flex items-center gap-2.5 text-[#FFDE00]">
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span className="font-heading text-sm font-bold tracking-[0.04em]">
                        Enquiry Submitted Successfully
                      </span>
                    </div>
                    <p className="mt-2.5 font-body text-sm leading-relaxed text-[#F3F3F3]/85">
                      Thank you, <span className="font-semibold text-white">{fullName}</span>. Our
                      team will contact you regarding{' '}
                      <span className="font-semibold text-[#FFDE00]">{selectedPlan}</span>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="inline-flex min-h-[46px] w-full items-center justify-center rounded-[4px] bg-[#FFDE00] px-5 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] cursor-pointer hover:bg-[#FFE83D]"
                  >
                    CLOSE
                  </button>
                </div>
              ) : submission.status === 'backend_required' ? (
                <div className="mt-6 space-y-5">
                  <div
                    role="status"
                    className="rounded-[4px] border border-[#FFDE00]/45 bg-[#111111] p-5"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className="mt-0.5 h-5 w-5 text-[#FFDE00] shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-heading text-sm font-bold tracking-[0.04em] text-white">
                          Backend Configuration Required
                        </h3>
                        <p className="mt-2 font-body text-xs sm:text-[13px] leading-relaxed text-[#B8B8B8]">
                          An online enquiry backend endpoint is not connected yet, so your form was
                          not saved to a server. Your details are validated—send them directly to
                          our Dhanbad desk on WhatsApp or call us immediately.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <a
                      href={buildDirectWhatsAppEnquiry()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 font-heading text-xs font-extrabold tracking-[0.1em] text-[#080808] transition-colors hover:bg-[#FFE83D]"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>SEND VIA WHATSAPP</span>
                    </a>
                    <a
                      href={BUSINESS_INFO.primaryPhoneHref}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-[4px] border border-[#FFDE00]/70 bg-[#111111] px-4 font-heading text-xs font-bold tracking-[0.1em] text-white transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
                    >
                      <Phone className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
                      <span className="tabular-nums">{BUSINESS_INFO.primaryPhoneDisplay}</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmission({ status: 'idle' })}
                    className="w-full py-2 font-heading text-xs font-semibold tracking-[0.1em] text-[#B8B8B8] cursor-pointer hover:text-white"
                  >
                    Edit Enquiry Details
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-full-name"
                        className="block font-heading text-[11px] font-bold tracking-[0.1em] text-[#F3F3F3]"
                      >
                        FULL NAME <span className="text-[#FFDE00]">*</span>
                      </label>
                      <input
                        id="enquiry-full-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        className="mt-1.5 h-11 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#FFDE00] focus:outline-none"
                      />
                      {fieldErrors.fullName && (
                        <p role="alert" className="mt-1 font-body text-xs text-[#FFDE00]">
                          {fieldErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-mobile"
                        className="block font-heading text-[11px] font-bold tracking-[0.1em] text-[#F3F3F3]"
                      >
                        MOBILE NUMBER <span className="text-[#FFDE00]">*</span>
                      </label>
                      <input
                        id="enquiry-mobile"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="+91 98765 43210"
                        aria-invalid={Boolean(fieldErrors.mobile)}
                        className="mt-1.5 h-11 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3.5 font-body text-sm tabular-nums text-white placeholder:text-white/35 transition-colors focus:border-[#FFDE00] focus:outline-none"
                      />
                      {fieldErrors.mobile && (
                        <p role="alert" className="mt-1 font-body text-xs text-[#FFDE00]">
                          {fieldErrors.mobile}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="block font-heading text-[11px] font-bold tracking-[0.1em] text-[#F3F3F3]"
                      >
                        EMAIL ADDRESS <span className="text-[#B8B8B8] font-normal">(Optional)</span>
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        className="mt-1.5 h-11 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#FFDE00] focus:outline-none"
                      />
                      {fieldErrors.email && (
                        <p role="alert" className="mt-1 font-body text-xs text-[#FFDE00]">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-workout-time"
                        className="block font-heading text-[11px] font-bold tracking-[0.1em] text-[#F3F3F3]"
                      >
                        PREFERRED WORKOUT TIME
                      </label>
                      <select
                        id="enquiry-workout-time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3 font-body text-sm text-white transition-colors focus:border-[#FFDE00] focus:outline-none"
                      >
                        <option value="" className="bg-[#080808] text-white">
                          Select timing (Optional)
                        </option>
                        {WORKOUT_TIMES.map((slot) => (
                          <option key={slot} value={slot} className="bg-[#080808] text-white">
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-plan"
                      className="block font-heading text-[11px] font-bold tracking-[0.1em] text-[#F3F3F3]"
                    >
                      MEMBERSHIP PLAN
                    </label>
                    <select
                      id="enquiry-plan"
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-[4px] border border-[#FFDE00]/50 bg-[#080808] px-3.5 font-heading text-xs font-bold tracking-[0.06em] text-[#FFDE00] transition-colors focus:border-[#FFDE00] focus:outline-none"
                    >
                      {PLAN_OPTIONS.map((planName) => (
                        <option key={planName} value={planName} className="bg-[#080808] text-white">
                          {planName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="block font-heading text-[11px] font-bold tracking-[0.1em] text-[#F3F3F3]"
                    >
                      MESSAGE <span className="text-[#B8B8B8] font-normal">(Optional)</span>
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your fitness goals or any questions about timings and plans..."
                      className="mt-1.5 w-full rounded-[4px] border border-white/15 bg-[#080808] px-3.5 py-2.5 font-body text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#FFDE00] focus:outline-none resize-none"
                    />
                  </div>

                  {submission.status === 'error' && (
                    <p
                      role="alert"
                      className="rounded-[4px] border border-[#FFDE00]/40 bg-[#111111] px-3.5 py-2.5 font-body text-xs text-[#FFDE00]"
                    >
                      {submission.message}
                    </p>
                  )}

                  <div className="pt-1 space-y-3">
                    <button
                      type="submit"
                      disabled={submission.status === 'submitting'}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-[#FFDE00] px-5 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] cursor-pointer transition-all duration-150 hover:bg-[#FFE83D] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {submission.status === 'submitting' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>PROCESSING...</span>
                        </>
                      ) : (
                        <span>SUBMIT ENQUIRY</span>
                      )}
                    </button>

                    <p className="text-center font-body text-xs text-[#B8B8B8]">
                      Need immediate assistance? Call{' '}
                      <a
                        href={BUSINESS_INFO.primaryPhoneHref}
                        className="font-semibold text-[#FFDE00] tabular-nums hover:underline"
                      >
                        {BUSINESS_INFO.primaryPhoneDisplay}
                      </a>
                    </p>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
