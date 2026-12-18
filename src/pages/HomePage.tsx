import { HeroSection } from '../components/HeroSection';
import { TrustHighlights } from '../components/TrustHighlights';
import { MembershipPlans } from '../components/MembershipPlans';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { FinalCTA } from '../components/FinalCTA';
import { DynamicSectionRenderer } from '../components/cms/DynamicSectionRenderer';
import { useCms } from '../cms/CmsContext';
import type { CmsPageSection } from '../cms/types';

interface HomePageProps {
  onOpenEnquiry: (planName?: string, prefillMessage?: string) => void;
}

function getSectionVisibilityClass(section: CmsPageSection): string {
  if (!section.visible) return 'hidden';
  if (!section.desktopVisible && !section.mobileVisible) return 'hidden';
  if (!section.desktopVisible) return 'lg:hidden';
  if (!section.mobileVisible) return 'hidden lg:block';
  return 'block';
}

export function HomePage({ onOpenEnquiry }: HomePageProps) {
  const { activeCms } = useCms();

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const orderedSections = [...activeCms.pages.home.sections].sort((a, b) => a.order - b.order);

  return (
    <main aria-label="Gold's Gym Dhanbad Home">
      {orderedSections.map((section) => {
        if (!section.visible) return null;
        const visClass = getSectionVisibilityClass(section);

        switch (section.builtinKey) {
          case 'home_hero':
            return (
              <div key={section.id} className={visClass}>
                <HeroSection
                  onJoinClick={() => onOpenEnquiry('ANNUAL MEMBERSHIP')}
                  onExploreClick={() => scrollToSection('home-highlights')}
                />
              </div>
            );
          case 'home_highlights':
            return (
              <div key={section.id} id="home-highlights" className={`scroll-mt-20 ${visClass}`}>
                <TrustHighlights />
              </div>
            );
          case 'home_memberships':
            return (
              <div key={section.id} id="membership" className={`scroll-mt-20 ${visClass}`}>
                <MembershipPlans onSelectPlan={(planName) => onOpenEnquiry(planName)} />
              </div>
            );
          case 'home_testimonials':
            return (
              <div key={section.id} className={visClass}>
                <TestimonialsSection />
              </div>
            );
          case 'home_final_cta':
            return (
              <div key={section.id} className={visClass}>
                <FinalCTA onJoinClick={() => onOpenEnquiry('PROMOTIONAL ANNUAL MEMBERSHIP')} />
              </div>
            );
          default:
            return (
              <DynamicSectionRenderer
                key={section.id}
                section={section}
                onActionClick={(_url, label) => onOpenEnquiry(label || 'ANNUAL MEMBERSHIP')}
              />
            );
        }
      })}
    </main>
  );
}
