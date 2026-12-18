import { useCallback, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ServicesHero } from '../components/services/ServicesHero';
import { ServicesIntroduction } from '../components/services/ServicesIntroduction';
import { ServiceEnquiryModal } from '../components/services/ServiceEnquiryModal';
import { DynamicSectionRenderer } from '../components/cms/DynamicSectionRenderer';
import { useCms } from '../cms/CmsContext';
import type { ServiceOptionName } from '../data/servicesData';
import type { CmsPageSection } from '../cms/types';

interface ServicesPageProps {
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

export function ServicesPage({
  onNavigateHome,
  onOpenMembershipModal,
}: ServicesPageProps) {
  const { activeCms } = useCms();
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [selectedService, setSelectedService] =
    useState<ServiceOptionName>('Personal Training');

  const handleEnquireService = useCallback((serviceName: string) => {
    setSelectedService((serviceName as ServiceOptionName) || 'Personal Training');
    setIsServiceModalOpen(true);
  }, []);

  const scrollToServicesListing = () => {
    const el = document.getElementById('service-personal-training') || document.getElementById('cms-services-listing');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const orderedSections = [...activeCms.pages.services.sections].sort((a, b) => a.order - b.order);
  const publishedServices = [...activeCms.services]
    .filter((s) => s.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <main aria-label="Gold's Gym Dhanbad Fitness Services">
      {orderedSections.map((section) => {
        if (!section.visible) return null;
        const vis = getVis(section);

        switch (section.builtinKey) {
          case 'services_hero':
            return (
              <div key={section.id} className={vis}>
                <ServicesHero
                  onNavigateHome={onNavigateHome}
                  onExploreServices={scrollToServicesListing}
                  onJoinClick={() => onOpenMembershipModal('ANNUAL MEMBERSHIP')}
                />
              </div>
            );
          case 'services_intro':
            return (
              <div key={section.id} className={vis}>
                <ServicesIntroduction />
              </div>
            );
          case 'services_list':
            return (
              <div key={section.id} id="cms-services-listing" className={vis}>
                {publishedServices.map((svc, idx) => {
                  const isAlternate = idx % 2 === 1;
                  return (
                    <section
                      key={svc.id}
                      id={svc.id}
                      className={`w-full border-t border-white/[0.06] py-16 sm:py-20 lg:py-24 scroll-mt-20 ${
                        isAlternate ? 'bg-[#111111]' : 'bg-[#080808]'
                      }`}
                    >
                      <div className="mx-auto grid max-w-[1300px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12 px-4 sm:px-6 lg:px-8">
                        <div className={`lg:col-span-6 ${isAlternate ? 'lg:order-2' : 'lg:order-1'}`}>
                          <div className="relative overflow-hidden rounded-[6px] border border-white/10 bg-[#191919] aspect-[16/11]">
                            <img
                              src={svc.image}
                              alt={svc.imageAlt || svc.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute left-4 top-4 rounded-[4px] bg-[#080808]/85 border border-[#FFDE00]/50 px-3 py-1 font-heading text-xs font-extrabold tracking-[0.18em] text-[#FFDE00]">
                              {svc.number}
                            </div>
                          </div>
                        </div>

                        <div className={`lg:col-span-6 ${isAlternate ? 'lg:order-1' : 'lg:order-2'}`}>
                          <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#FFDE00] uppercase">
                            {svc.name}
                          </p>
                          <h2 className="mt-3 font-heading text-2xl sm:text-3xl lg:text-[38px] font-black tracking-[-0.02em] leading-[1.1] text-white uppercase">
                            {svc.heading}
                          </h2>
                          <p className="mt-4 font-body text-sm sm:text-[15px] leading-[1.75] text-[#B8B8B8]">
                            {svc.description}
                          </p>

                          {svc.highlights.length > 0 && (
                            <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {svc.highlights.map((item, i) => (
                                <li
                                  key={`${svc.id}-hl-${i}`}
                                  className="flex items-start gap-2.5 font-body text-sm text-[#F3F3F3]/90"
                                >
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-[#FFDE00] shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {!svc.confirmedAvailable && (
                            <p className="mt-4 text-xs text-[#FFDE00]/80">
                              * Availability subject to schedule confirmation at reception.
                            </p>
                          )}

                          <div className="mt-8">
                            <button
                              type="button"
                              onClick={() => handleEnquireService(svc.category || svc.name)}
                              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] bg-[#FFDE00] px-7 font-heading text-xs font-extrabold tracking-[0.14em] text-[#080808] uppercase cursor-pointer transition-colors hover:bg-[#FFE83D]"
                            >
                              <span>{svc.buttonText || 'ENQUIRE NOW'}</span>
                              <ArrowRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>
            );
          default:
            return (
              <DynamicSectionRenderer
                key={section.id}
                section={section}
                onActionClick={(_url, label) => handleEnquireService(label || 'Personal Training')}
              />
            );
        }
      })}

      <ServiceEnquiryModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        initialService={selectedService}
      />
    </main>
  );
}
