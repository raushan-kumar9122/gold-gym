import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Phone, X } from 'lucide-react';
import { useCms } from '../cms/CmsContext';
import { isValidHexColor, sanitizeHref } from '../cms/sanitize';

export type NavItemId = 'home' | 'about' | 'services' | 'gallery' | 'contact';

export interface NavItem {
  id: NavItemId;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'HOME', href: '/' },
  { id: 'about', label: 'ABOUT US', href: '/about' },
  { id: 'services', label: 'SERVICES', href: '/services' },
  { id: 'gallery', label: 'GALLERY', href: '/gallery' },
  { id: 'contact', label: 'CONTACT US', href: '/contact' },
];

export const PHONE_DISPLAY = '+91 92346 66007';
export const PHONE_HREF = 'tel:+919234666007';
export const LOGO_SRC = '/assets/aistudio/gold_gym_01456e30.webp';

interface HeaderProps {
  activeItem?: NavItemId;
  onSelectNav?: (id: NavItemId) => void;
  onNavigateUrl?: (href: string) => void;
  onJoinClick: () => void;
}

export function Header({ activeItem, onSelectNav, onNavigateUrl, onJoinClick }: HeaderProps) {
  const { activeCms } = useCms();
  const [internalActive, setInternalActive] = useState<NavItemId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const currentActive = activeItem ?? internalActive;
  const { header, branding, contact } = activeCms;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!header.visible) return null;

  const visibleNavItems = [...header.navItems]
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  const primaryPhone = contact.phones[0] ?? { display: PHONE_DISPLAY, href: PHONE_HREF };
  const activeLogo = header.logo || branding.headerLogo || branding.mainLogo || LOGO_SRC;
  const customBg = isValidHexColor(header.headerBackground) ? header.headerBackground : undefined;
  const customText = isValidHexColor(header.headerTextColor) ? header.headerTextColor : undefined;

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
    href: string,
  ) => {
    const isKnownId = ['home', 'about', 'services', 'gallery', 'contact'].includes(id);
    if (href.startsWith('/')) {
      event.preventDefault();
      if (isKnownId && onSelectNav) {
        onSelectNav(id as NavItemId);
      } else if (onNavigateUrl) {
        onNavigateUrl(href);
      } else if (isKnownId) {
        setInternalActive(id as NavItemId);
      }
      setMobileMenuOpen(false);
    }
  };

  const handleMobileJoinClick = () => {
    setMobileMenuOpen(false);
    onJoinClick();
  };

  return (
    <header
      style={customBg && customBg !== '#080808' ? { backgroundColor: customBg } : undefined}
      className={`${header.sticky ? 'sticky top-0' : 'relative'} z-50 w-full bg-[#080808]/95 backdrop-blur-md border-b transition-all duration-200 ${
        isScrolled
          ? 'border-[#FFDE00] shadow-[0_12px_32px_rgba(0,0,0,0.8)]'
          : 'border-[#FFDE00]/80 shadow-none'
      }`}
    >
      <div className="mx-auto flex h-[72px] sm:h-[80px] lg:h-[84px] max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* LEFT: Original Gold's Gym Logo & Brand Identity */}
        <a
          href="/"
          onClick={(event) => handleNavClick(event, 'home', '/')}
          aria-label={`${branding.brandName} ${branding.brandSubline} — Home`}
          className="group flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] rounded-sm"
        >
          {!logoError ? (
            <img
              src={activeLogo}
              alt={`${branding.brandName} Official Logo`}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-11 sm:h-12 lg:h-[54px] w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border-2 border-[#FFDE00] bg-[#151515] text-xs font-extrabold text-[#FFDE00] shrink-0">
              GG
            </div>
          )}

          <div className="flex flex-col leading-none whitespace-nowrap">
            <span className="text-[15px] sm:text-[17px] font-extrabold tracking-[0.06em] text-[#FFDE00]">
              {branding.brandName}
            </span>
            <span className="mt-1 text-[10px] sm:text-[11px] font-semibold tracking-[0.28em] text-white/90">
              {branding.brandSubline}
            </span>
          </div>
        </a>

        {/* CENTER: Desktop Navigation Menu */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7 xl:gap-9">
          {visibleNavItems.map((item) => {
            const isActive = currentActive === item.id;
            return (
              <a
                key={item.id}
                href={sanitizeHref(item.href, '/')}
                onClick={(event) => handleNavClick(event, item.id, item.href)}
                aria-current={isActive ? 'page' : undefined}
                style={!isActive && customText ? { color: customText } : undefined}
                className={`relative py-2 text-[13px] font-semibold tracking-[0.12em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-4 focus-visible:ring-offset-[#080808] rounded-xs ${
                  isActive ? 'text-[#FFDE00]' : 'text-white hover:text-[#FFDE00]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="desktopActiveNavUnderline"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute bottom-0 left-1/2 h-[2px] w-7 -translate-x-1/2 bg-[#FFDE00]"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* RIGHT: Desktop Action Buttons */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <a
            href={sanitizeHref(header.callButtonLink || primaryPhone.href, primaryPhone.href)}
            aria-label={`Call Now at ${primaryPhone.display}`}
            title={`Call Now: ${primaryPhone.display}`}
            className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#FFDE00]/65 bg-[#151515] px-4 text-[12px] font-bold tracking-[0.1em] text-white whitespace-nowrap shrink-0 transition-colors duration-200 hover:border-[#FFDE00] hover:bg-[#1E1E1E] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
          >
            <Phone className="h-3.5 w-3.5 text-[#FFDE00] shrink-0" aria-hidden="true" />
            <span>{header.callButtonText || 'CALL NOW'}</span>
            <span className="hidden xl:inline text-white/30" aria-hidden="true">
              |
            </span>
            <span className="hidden xl:inline font-semibold tracking-[0.04em] tabular-nums text-[#FFDE00]">
              {primaryPhone.display}
            </span>
          </a>

          <button
            type="button"
            onClick={onJoinClick}
            className="inline-flex h-10 items-center justify-center rounded-[4px] bg-[#FFDE00] px-6 text-[12px] font-extrabold tracking-[0.12em] text-[#080808] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 hover:bg-[#FFE83D] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
          >
            {header.joinButtonText || 'JOIN NOW'}
          </button>
        </div>

        {/* MOBILE / TABLET: Hamburger Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation-menu"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-[4px] border border-white/15 bg-[#151515] text-white cursor-pointer transition-colors duration-150 hover:border-[#FFDE00] hover:text-[#FFDE00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFDE00]"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* MOBILE / TABLET: Slide-Down Navigation Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden absolute inset-x-0 top-full border-b border-[#FFDE00]/70 bg-[#151515] shadow-[0_20px_44px_rgba(0,0,0,0.88)]"
          >
            <nav aria-label="Mobile Navigation" className="mx-auto max-w-[1440px] px-4 sm:px-6 pt-3 pb-6">
              <ul className="divide-y divide-white/[0.07]">
                {visibleNavItems.map((item) => {
                  const isActive = currentActive === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={sanitizeHref(item.href, '/')}
                        onClick={(event) => handleNavClick(event, item.id, item.href)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex min-h-[48px] items-center justify-between py-3 text-[13px] font-semibold tracking-[0.14em] transition-colors duration-150 ${
                          isActive ? 'text-[#FFDE00]' : 'text-white hover:text-[#FFDE00]'
                        }`}
                      >
                        <span className="relative py-1">
                          {item.label}
                          {isActive && (
                            <span
                              className="absolute bottom-0 left-0 h-[2px] w-7 bg-[#FFDE00]"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/10">
                <a
                  href={sanitizeHref(header.callButtonLink || primaryPhone.href, primaryPhone.href)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-[4px] border border-[#FFDE00]/70 bg-[#080808] px-4 text-[12px] font-bold tracking-[0.1em] text-white transition-colors duration-150 hover:border-[#FFDE00] hover:text-[#FFDE00]"
                >
                  <Phone className="h-4 w-4 text-[#FFDE00] shrink-0" aria-hidden="true" />
                  <span>{header.callButtonText || 'CALL NOW'}</span>
                  <span className="text-white/30" aria-hidden="true">
                    |
                  </span>
                  <span className="tabular-nums text-[#FFDE00]">{primaryPhone.display}</span>
                </a>

                <button
                  type="button"
                  onClick={handleMobileJoinClick}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[4px] bg-[#FFDE00] px-5 text-[13px] font-extrabold tracking-[0.12em] text-[#080808] cursor-pointer transition-colors duration-150 hover:bg-[#FFE83D] active:scale-[0.99]"
                >
                  {header.joinButtonText || 'JOIN NOW'}
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

