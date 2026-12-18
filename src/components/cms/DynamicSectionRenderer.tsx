import { useState } from 'react';
import { ChevronDown, MapPin, Phone, Mail, Clock, Play } from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import {
  isValidHexColor,
  parseSafeVideoEmbed,
  sanitizeCustomHtml,
  sanitizeHref,
  sanitizeRichText,
} from '../../cms/sanitize';
import type { CmsPageSection } from '../../cms/types';

interface DynamicSectionRendererProps {
  section: CmsPageSection;
  onActionClick?: (url: string, label?: string) => void;
}

export function DynamicSectionRenderer({ section, onActionClick }: DynamicSectionRendererProps) {
  const { activeCms } = useCms();
  const [openFaqId, setOpenFaqId] = useState<string | null>(section.faqItems?.[0]?.id ?? null);

  if (!section.visible) return null;

  const visibilityClass =
    !section.desktopVisible && !section.mobileVisible
      ? 'hidden'
      : !section.desktopVisible
        ? 'lg:hidden'
        : !section.mobileVisible
          ? 'hidden lg:block'
          : 'block';

  const padClass =
    section.styles.padding === 'compact'
      ? 'py-10 sm:py-12'
      : section.styles.padding === 'spacious'
        ? 'py-20 sm:py-28'
        : 'py-14 sm:py-20';

  const alignClass =
    section.styles.alignment === 'center'
      ? 'text-center items-center'
      : section.styles.alignment === 'right'
        ? 'text-right items-end'
        : 'text-left items-start';

  const sectionBg =
    section.styles.backgroundColor && isValidHexColor(section.styles.backgroundColor)
      ? section.styles.backgroundColor
      : undefined;
  const sectionText =
    section.styles.textColor && isValidHexColor(section.styles.textColor)
      ? section.styles.textColor
      : undefined;
  const accentColor =
    section.styles.accentColor && isValidHexColor(section.styles.accentColor)
      ? section.styles.accentColor
      : activeCms.theme.primaryColor;

  const handleLinkClick = (url: string, label?: string) => {
    if (onActionClick) {
      onActionClick(url, label);
    }
  };

  // 1. HERO
  if (section.type === 'hero') {
    return (
      <section
        className={`${visibilityClass} relative w-full overflow-hidden border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#080808', color: sectionText || '#FFFFFF' }}
      >
        {section.imageUrl && (
          <div className="absolute inset-0">
            <img
              src={section.imageUrl}
              alt={section.imageAlt || section.heading}
              className="h-full w-full object-cover"
              style={{ objectPosition: section.imageFocalPosition || 'center' }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/95 via-[#080808]/80 to-[#080808]/55" />
          </div>
        )}
        <div className={`relative mx-auto flex max-w-[1320px] flex-col gap-5 px-4 sm:px-6 lg:px-8 ${alignClass}`}>
          {section.eyebrow && (
            <span
              className="text-xs font-bold tracking-[0.22em] uppercase"
              style={{ color: accentColor }}
            >
              {section.eyebrow}
            </span>
          )}
          <h2 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[1.06] max-w-4xl">
            {section.heading}{' '}
            {section.highlightText && (
              <span style={{ color: accentColor }}>{section.highlightText}</span>
            )}
          </h2>
          {section.subheading && (
            <p className="max-w-2xl text-base sm:text-lg text-[#B8B8B8] leading-relaxed">
              {section.subheading}
            </p>
          )}
          {section.richHtml && (
            <div
              className="cms-rich-text max-w-2xl text-base text-[#B8B8B8]"
              dangerouslySetInnerHTML={{ __html: sanitizeRichText(section.richHtml) }}
            />
          )}
          {(section.buttonText || section.secondaryButtonText) && (
            <div className="mt-2 flex flex-wrap gap-3">
              {section.buttonText && (
                <a
                  href={sanitizeHref(section.buttonUrl || '#enquire')}
                  onClick={(e) => {
                    if (section.buttonUrl === '#enquire' || section.buttonUrl === '#membership') {
                      e.preventDefault();
                      handleLinkClick(section.buttonUrl, section.buttonText);
                    }
                  }}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] px-7 text-xs font-extrabold tracking-[0.14em] uppercase transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: accentColor,
                    color: activeCms.theme.buttonText || '#080808',
                  }}
                >
                  {section.buttonText}
                </a>
              )}
              {section.secondaryButtonText && (
                <a
                  href={sanitizeHref(section.secondaryButtonUrl || '/contact')}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-white/25 bg-black/50 px-7 text-xs font-bold tracking-[0.14em] uppercase text-white hover:border-[#FFDE00] hover:text-[#FFDE00]"
                >
                  {section.secondaryButtonText}
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  // 2. IMAGE + TEXT
  if (section.type === 'image_with_text') {
    const imgFirst = section.layout === 'image-left';
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#111111', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className={imgFirst ? 'order-1' : 'order-2 lg:order-2'}>
            {section.imageUrl ? (
              <div className="overflow-hidden rounded-[6px] border border-white/10 bg-[#191919] aspect-[16/11]">
                <img
                  src={section.imageUrl}
                  alt={section.imageAlt || section.heading}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: section.imageFocalPosition || 'center' }}
                />
              </div>
            ) : (
              <div className="flex aspect-[16/11] items-center justify-center rounded-[6px] border border-dashed border-white/20 bg-[#191919] text-xs uppercase tracking-widest text-white/40">
                Select an image in the Visual Editor
              </div>
            )}
          </div>
          <div className={`flex flex-col gap-4 ${imgFirst ? 'order-2' : 'order-1 lg:order-1'} ${alignClass}`}>
            {section.eyebrow && (
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase tracking-tight">
              {section.heading}
            </h2>
            {section.description && (
              <p className="text-[#B8B8B8] leading-relaxed">{section.description}</p>
            )}
            {section.richHtml && (
              <div
                className="cms-rich-text text-[#B8B8B8]"
                dangerouslySetInnerHTML={{ __html: sanitizeRichText(section.richHtml) }}
              />
            )}
            {section.buttonText && (
              <div className="pt-2">
                <a
                  href={sanitizeHref(section.buttonUrl || '#enquire')}
                  onClick={(e) => {
                    if (section.buttonUrl === '#enquire' || section.buttonUrl === '#membership') {
                      e.preventDefault();
                      handleLinkClick(section.buttonUrl, section.buttonText);
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[4px] px-6 text-xs font-extrabold tracking-[0.14em] uppercase"
                  style={{ backgroundColor: accentColor, color: '#080808' }}
                >
                  {section.buttonText}
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 3. VIDEO SECTION
  if (section.type === 'video_section') {
    const safeEmbed = parseSafeVideoEmbed(section.videoUrl || '');
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#080808', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <div className={`mb-8 flex flex-col gap-3 ${alignClass}`}>
            {section.eyebrow && (
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
            {section.description && (
              <p className="max-w-2xl text-[#B8B8B8]">{section.description}</p>
            )}
          </div>
          <div className="overflow-hidden rounded-[6px] border border-white/15 bg-[#151515] aspect-video">
            {safeEmbed?.provider === 'direct' ? (
              <video
                src={safeEmbed.embedUrl}
                poster={section.imageUrl || undefined}
                controls
                className="h-full w-full object-cover"
              />
            ) : safeEmbed ? (
              <iframe
                src={safeEmbed.embedUrl}
                title={section.heading || 'Gold\'s Gym Video'}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                {section.imageUrl && (
                  <img
                    src={section.imageUrl}
                    alt={section.imageAlt || section.heading}
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}
                <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-[#FFDE00]/60 bg-black/70 text-[#FFDE00]">
                  <Play className="h-6 w-6 ml-0.5" />
                </div>
                <p className="relative z-10 text-sm text-white/80">
                  Add a YouTube, Vimeo, or MP4/WEBM video URL in Video Manager.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // 4. SERVICES CARDS
  if (section.type === 'services_cards') {
    const publishedServices = activeCms.services
      .filter((s) => s.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#111111', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className={`mb-10 flex flex-col gap-3 ${alignClass}`}>
            {section.eyebrow && (
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
            {section.description && <p className="max-w-2xl text-[#B8B8B8]">{section.description}</p>}
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {publishedServices.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-col overflow-hidden rounded-[6px] border border-white/10 bg-[#191919]"
              >
                {svc.image && (
                  <img
                    src={svc.image}
                    alt={svc.imageAlt || svc.name}
                    className="h-48 w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <span className="text-[11px] font-bold tracking-[0.18em] uppercase" style={{ color: accentColor }}>
                    {svc.number} • {svc.category}
                  </span>
                  <h3 className="font-heading text-lg font-extrabold uppercase text-white">{svc.name}</h3>
                  <p className="text-sm text-[#B8B8B8] flex-1">{svc.description}</p>
                  <button
                    type="button"
                    onClick={() => handleLinkClick('#enquire', svc.name)}
                    className="mt-2 inline-flex min-h-[42px] items-center justify-center rounded-[4px] px-4 text-xs font-extrabold tracking-[0.12em] uppercase cursor-pointer"
                    style={{ backgroundColor: accentColor, color: '#080808' }}
                  >
                    {svc.buttonText || 'ENQUIRE NOW'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 5. MEMBERSHIP PLANS
  if (section.type === 'membership_plans') {
    const publishedPlans = activeCms.memberships
      .filter((p) => p.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#080808', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className={`mb-10 flex flex-col gap-3 ${alignClass}`}>
            {section.eyebrow && (
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {publishedPlans.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col rounded-[6px] border p-6 ${
                  plan.featured ? 'border-[#FFDE00] bg-[#161616]' : 'border-white/10 bg-[#191919]'
                }`}
              >
                {plan.highlightLabel && (
                  <span className="mb-3 text-[11px] font-bold tracking-[0.18em] uppercase text-[#FFDE00]">
                    {plan.highlightLabel}
                  </span>
                )}
                <h3 className="font-heading text-xl font-extrabold uppercase text-white">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-heading text-3xl font-extrabold text-[#FFDE00]">
                    {plan.promoPrice || plan.regularPrice}
                  </span>
                  {plan.promoPrice && plan.regularPrice && plan.promoPrice !== plan.regularPrice && (
                    <span className="text-sm text-white/40 line-through">{plan.regularPrice}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-white/60">
                  {plan.duration} {!plan.verified && '• Subject to confirmation'}
                </p>
                <p className="mt-4 text-sm text-[#B8B8B8] flex-1">{plan.description}</p>
                <button
                  type="button"
                  onClick={() => handleLinkClick('#membership', plan.name)}
                  className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-[4px] px-5 text-xs font-extrabold tracking-[0.12em] uppercase cursor-pointer"
                  style={{ backgroundColor: accentColor, color: '#080808' }}
                >
                  {plan.ctaLabel || 'ENQUIRE NOW'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 6. IMAGE GALLERY
  if (section.type === 'image_gallery') {
    const photos = activeCms.gallery.featuredPhotos.filter((p) => p.published).slice(0, 6);
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#111111', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className={`mb-8 flex flex-col gap-3 ${alignClass}`}>
            {section.eyebrow && (
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <figure
                key={photo.id}
                className="overflow-hidden rounded-[6px] border border-white/10 bg-[#191919]"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.altText || photo.title}
                  className="h-56 w-full object-cover"
                />
                <figcaption className="p-3.5 text-sm font-semibold text-white">
                  {photo.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // 7. FAQ
  if (section.type === 'faq') {
    const items = section.faqItems ?? [];
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#080808', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
          <div className={`mb-8 flex flex-col gap-2 ${alignClass}`}>
            {section.eyebrow && (
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
          </div>
          <div className="space-y-3">
            {items.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-[6px] border border-white/10 bg-[#151515] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-white cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#FFDE00] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/10 px-5 py-4 text-sm text-[#B8B8B8] leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  // 8. CONTACT INFO
  if (section.type === 'contact_info') {
    const c = activeCms.contact;
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#111111', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className={`mb-8 flex flex-col gap-2 ${alignClass}`}>
            {section.eyebrow && (
              <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
                {section.eyebrow}
              </span>
            )}
            <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[6px] border border-white/10 bg-[#191919] p-5">
              <MapPin className="h-5 w-5 text-[#FFDE00] mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-white">Location</h3>
              <p className="mt-2 text-sm text-[#B8B8B8]">{c.address}</p>
            </div>
            <div className="rounded-[6px] border border-white/10 bg-[#191919] p-5">
              <Phone className="h-5 w-5 text-[#FFDE00] mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-white">Phone</h3>
              <div className="mt-2 space-y-1">
                {c.phones.map((p) => (
                  <a key={p.href} href={sanitizeHref(p.href)} className="block text-sm text-[#B8B8B8] hover:text-[#FFDE00]">
                    {p.display}
                  </a>
                ))}
              </div>
            </div>
            <div className="rounded-[6px] border border-white/10 bg-[#191919] p-5">
              <Mail className="h-5 w-5 text-[#FFDE00] mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-white">Email</h3>
              <a href={`mailto:${c.email}`} className="mt-2 block text-sm text-[#B8B8B8] hover:text-[#FFDE00] break-all">
                {c.email}
              </a>
            </div>
            <div className="rounded-[6px] border border-white/10 bg-[#191919] p-5">
              <Clock className="h-5 w-5 text-[#FFDE00] mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-white">Opening Hours</h3>
              <div className="mt-2 space-y-1 text-sm text-[#B8B8B8]">
                {c.openingHours.map((h) => (
                  <p key={h.days}>
                    {h.days}: {h.time}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // 9. CTA BANNER
  if (section.type === 'cta_banner') {
    return (
      <section
        className={`${visibilityClass} relative w-full overflow-hidden border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#111111', color: sectionText || '#FFFFFF' }}
      >
        {section.imageUrl && (
          <img
            src={section.imageUrl}
            alt={section.imageAlt || section.heading}
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className={`relative mx-auto flex max-w-[1100px] flex-col gap-4 px-4 sm:px-6 lg:px-8 ${alignClass}`}>
          {section.eyebrow && (
            <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
              {section.eyebrow}
            </span>
          )}
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
          {section.description && <p className="max-w-2xl text-[#B8B8B8]">{section.description}</p>}
          {section.buttonText && (
            <div className="pt-2">
              <a
                href={sanitizeHref(section.buttonUrl || '#enquire')}
                onClick={(e) => {
                  if (section.buttonUrl === '#enquire' || section.buttonUrl === '#membership') {
                    e.preventDefault();
                    handleLinkClick(section.buttonUrl, section.buttonText);
                  }
                }}
                className="inline-flex min-h-[46px] items-center justify-center rounded-[4px] px-7 text-xs font-extrabold tracking-[0.14em] uppercase"
                style={{ backgroundColor: accentColor, color: '#080808' }}
              >
                {section.buttonText}
              </a>
            </div>
          )}
        </div>
      </section>
    );
  }

  // 10. CUSTOM HTML (Strictly Sanitized)
  if (section.type === 'custom_html') {
    return (
      <section
        className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
        style={{ backgroundColor: sectionBg || '#080808', color: sectionText || '#FFFFFF' }}
      >
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div
            className="cms-rich-text"
            dangerouslySetInnerHTML={{
              __html: sanitizeCustomHtml(section.customHtml || section.richHtml || ''),
            }}
          />
        </div>
      </section>
    );
  }

  // 11. TEXT CONTENT & TESTIMONIALS FALLBACK
  return (
    <section
      className={`${visibilityClass} w-full border-b border-white/10 ${padClass}`}
      style={{ backgroundColor: sectionBg || '#111111', color: sectionText || '#FFFFFF' }}
    >
      <div className={`mx-auto flex max-w-[1160px] flex-col gap-4 px-4 sm:px-6 lg:px-8 ${alignClass}`}>
        {section.eyebrow && (
          <span className="text-xs font-bold tracking-[0.2em] uppercase" style={{ color: accentColor }}>
            {section.eyebrow}
          </span>
        )}
        {section.heading && (
          <h2 className="font-heading text-2xl sm:text-4xl font-extrabold uppercase">{section.heading}</h2>
        )}
        {section.description && (
          <p className="max-w-3xl text-[#B8B8B8] leading-relaxed">{section.description}</p>
        )}
        {section.richHtml && (
          <div
            className="cms-rich-text max-w-3xl text-[#B8B8B8]"
            dangerouslySetInnerHTML={{ __html: sanitizeRichText(section.richHtml) }}
          />
        )}
      </div>
    </section>
  );
}
