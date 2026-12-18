import { ContactHero } from '../components/contact/ContactHero';
import { ContactInfoCards } from '../components/contact/ContactInfoCards';
import { ContactFormSection } from '../components/contact/ContactFormSection';
import { ContactLocationMap } from '../components/contact/ContactLocationMap';
import { ContactQuickCTA } from '../components/contact/ContactQuickCTA';
import { ContactFAQ } from '../components/contact/ContactFAQ';
import { DynamicSectionRenderer } from '../components/cms/DynamicSectionRenderer';
import { useCms } from '../cms/CmsContext';
import type { CmsPageSection } from '../cms/types';

interface ContactPageProps {
  onNavigateHome: () => void;
  onOpenMembershipModal: (planName?: string, prefillMessage?: string) => void;
}

function getVis(section: CmsPageSection): string {
  if (!section.visible) return 'hidden';
  if (!section.desktopVisible && !section.mobileVisible) return 'hidden';
  if (!section.desktopVisible) return 'lg:hidden';
  if (!section.mobileVisible) return 'hidden lg:block';
  return 'block';
}

export function ContactPage({
  onNavigateHome,
  onOpenMembershipModal,
}: ContactPageProps) {
  const { activeCms } = useCms();
  const orderedSections = [...activeCms.pages.contact.sections].sort((a, b) => a.order - b.order);

  return (
    <main aria-label="Contact Gold's Gym Dhanbad" className="w-full bg-[#080808] text-white">
      {orderedSections.map((section) => {
        if (!section.visible) return null;
        const vis = getVis(section);

        switch (section.builtinKey) {
          case 'contact_hero':
            return (
              <div key={section.id} className={vis}>
                <ContactHero
                  onNavigateHome={onNavigateHome}
                  onGetMembership={() =>
                    onOpenMembershipModal(
                      'GENERAL MEMBERSHIP ENQUIRY',
                      "Hello Gold's Gym Dhanbad, I would like to enquire about gym membership options.",
                    )
                  }
                />
              </div>
            );
          case 'contact_info':
            return (
              <div key={section.id} className={vis}>
                <ContactInfoCards />
              </div>
            );
          case 'contact_form':
            return (
              <div key={section.id} className={vis}>
                <ContactFormSection />
              </div>
            );
          case 'contact_map':
            return (
              <div key={section.id} className={vis}>
                <ContactLocationMap />
              </div>
            );
          case 'contact_quick_cta':
            return (
              <div key={section.id} className={vis}>
                <ContactQuickCTA />
              </div>
            );
          case 'contact_faq':
            return (
              <div key={section.id} className={vis}>
                <ContactFAQ />
              </div>
            );
          default:
            return (
              <DynamicSectionRenderer
                key={section.id}
                section={section}
                onActionClick={(_url, label) =>
                  onOpenMembershipModal(label || 'GENERAL MEMBERSHIP ENQUIRY')
                }
              />
            );
        }
      })}
    </main>
  );
}
