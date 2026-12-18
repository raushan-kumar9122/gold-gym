import { useCms } from '../cms/CmsContext';
import { buildWhatsAppUrl } from '../data/homepageData';

export const WHATSAPP_URL = buildWhatsAppUrl();

interface WhatsAppButtonProps {
  customMessage?: string;
}

export function WhatsAppButton({ customMessage }: WhatsAppButtonProps) {
  const { activeCms } = useCms();

  if (!activeCms.site.floatingWhatsAppVisible) return null;

  const waNumber = activeCms.contact.whatsappNumber.replace(/[^\d]/g, '') || '919234666007';
  const msg = customMessage || activeCms.contact.whatsappDefaultMessage;
  const href = `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Gold's Gym Dhanbad on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(0,0,0,0.65)] ring-2 ring-[#080808] transition-transform duration-200 hover:scale-105 hover:bg-[#22C35E] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366] animate-whatsapp-pulse"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 32 32"
        className="relative z-10 h-6 w-6 fill-current"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M16.004 3C8.836 3 3 8.835 3 16c0 2.54.736 4.91 2.008 6.912L3.69 28.43a.75.75 0 0 0 .915.908l5.664-1.482A12.93 12.93 0 0 0 16.004 29C23.172 29 29 23.165 29 16S23.172 3 16.004 3Zm0 23.625a10.56 10.56 0 0 1-5.388-1.473l-.387-.23-3.44.9.918-3.354-.252-.4A10.56 10.56 0 0 1 5.379 16c0-5.858 4.767-10.625 10.625-10.625S26.63 10.142 26.63 16s-4.768 10.625-10.626 10.625Zm5.829-7.959c-.319-.16-1.889-.932-2.182-1.038-.293-.107-.506-.16-.719.16-.213.319-.826 1.038-1.012 1.251-.186.213-.373.24-.692.08-.32-.16-1.35-.497-2.571-1.586-.95-.847-1.592-1.894-1.778-2.213-.187-.32-.02-.493.14-.652.144-.143.32-.373.48-.56.16-.186.213-.32.319-.532.106-.213.053-.4-.027-.56-.08-.16-.719-1.73-.985-2.369-.26-.622-.523-.538-.719-.548l-.613-.011a1.17 1.17 0 0 0-.852.4c-.293.32-1.119 1.092-1.119 2.663 0 1.57 1.145 3.088 1.305 3.301.16.213 2.253 3.44 5.458 4.823.763.33 1.358.526 1.822.673.766.243 1.463.209 2.014.127.614-.092 1.889-.772 2.156-1.518.266-.745.266-1.384.186-1.518-.08-.133-.293-.213-.612-.373Z" />
      </svg>
    </a>
  );
}
