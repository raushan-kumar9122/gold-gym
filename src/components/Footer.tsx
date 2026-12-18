import React from 'react';
import { Clock, Mail, MapPin, Phone, ExternalLink, ShieldCheck } from 'lucide-react';
import { useCms } from '../cms/CmsContext';
import { isValidHexColor, sanitizeHref } from '../cms/sanitize';

interface FooterProps {
  onNavigate?: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { activeCms } = useCms();
  const { footer, branding } = activeCms;

  if (!footer.visible) return null;

  const bg = isValidHexColor(footer.footerBackground) ? footer.footerBackground : '#080808';
  const textColor = isValidHexColor(footer.footerTextColor) ? footer.footerTextColor : '#B8B8B8';

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate && href.startsWith('/')) {
      e.preventDefault();
      onNavigate(href);
    }
  };

  return (
    <footer
      className="w-full border-t border-[#FFDE00]/35"
      style={{ backgroundColor: bg, color: textColor }}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={footer.logo || branding.footerLogo || branding.mainLogo}
                alt={`${branding.brandName} Logo`}
                className="h-12 w-auto object-contain shrink-0"
              />
              <div className="flex flex-col leading-none">
                <span className="text-base font-extrabold tracking-[0.06em] text-[#FFDE00]">
                  {branding.brandName}
                </span>
                <span className="mt-1 text-[10px] font-semibold tracking-[0.28em] text-white/90">
                  {branding.brandSubline}
                </span>
              </div>
            </div>
            <p className="text-sm leading-relaxed">{footer.aboutText}</p>
            {footer.socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {footer.socialLinks.map((soc) => (
                  <a
                    key={soc.id}
                    href={sanitizeHref(soc.url, '#')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-white/90 transition-colors hover:border-[#FFDE00] hover:text-[#FFDE00]"
                  >
                    <span>{soc.platform}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-white mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {footer.quickLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={sanitizeHref(link.href, '/')}
                    onClick={(e) => handleNav(e, link.href)}
                    className="transition-colors hover:text-[#FFDE00]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="pt-1">
                <a
                  href="/admin"
                  onClick={(e) => handleNav(e, '/admin')}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#FFDE00] transition-colors hover:text-[#FFE83D]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>Admin Panel</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-white mb-4">
              Contact Details
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#FFDE00] shrink-0 mt-0.5" />
                <span>{footer.address}</span>
              </li>
              {footer.phones.map((phone) => (
                <li key={phone} className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#FFDE00] shrink-0" />
                  <a
                    href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                    className="hover:text-[#FFDE00] tabular-nums"
                  >
                    {phone}
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#FFDE00] shrink-0" />
                <a href={`mailto:${footer.email}`} className="hover:text-[#FFDE00] break-all">
                  {footer.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.2em] text-white mb-4">
              Opening Hours
            </h3>
            <ul className="space-y-3 text-sm">
              {footer.openingHours.map((item) => (
                <li key={item.days} className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-[#FFDE00] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">{item.days}</p>
                    <p>{item.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs sm:flex-row">
          <p>{footer.copyrightText}</p>
          <a
            href="/admin"
            onClick={(e) => handleNav(e, '/admin')}
            className="inline-flex items-center gap-2 rounded-[4px] border border-[#FFDE00]/45 bg-[#FFDE00]/10 px-4 py-2 font-heading text-xs font-extrabold uppercase tracking-wider text-[#FFDE00] transition-colors hover:bg-[#FFDE00] hover:text-[#080808]"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Admin Panel</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
