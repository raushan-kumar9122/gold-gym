import { AboutHero } from '../components/about/AboutHero';
import { WhoWeAre } from '../components/about/WhoWeAre';
import { FitnessPhilosophy } from '../components/about/FitnessPhilosophy';
import { MissionVision } from '../components/about/MissionVision';
import { FacilitiesSection } from '../components/about/FacilitiesSection';
import { WhyChooseUs } from '../components/about/WhyChooseUs';
import { DynamicSectionRenderer } from '../components/cms/DynamicSectionRenderer';
import { useCms } from '../cms/CmsContext';
import type { CmsPageSection } from '../cms/types';

interface AboutPageProps {
  onNavigateHome: () => void;
  onOpenEnquiry: (planName?: string, prefillMessage?: string) => void;
}

function getVis(section: CmsPageSection): string {
  if (!section.visible) return 'hidden';
  if (!section.desktopVisible && !section.mobileVisible) return 'hidden';
  if (!section.desktopVisible) return 'lg:hidden';
  if (!section.mobileVisible) return 'hidden lg:block';
  return 'block';
}

export function AboutPage({ onNavigateHome, onOpenEnquiry }: AboutPageProps) {
  const { activeCms } = useCms();

  const scrollToElement = (elementId: string) => {
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const orderedSections = [...activeCms.pages.about.sections].sort((a, b) => a.order - b.order);

  return (
    <main aria-label="About Gold's Gym Dhanbad">
      {orderedSections.map((section) => {
        if (!section.visible) return null;
        const vis = getVis(section);

        switch (section.builtinKey) {
          case 'about_hero':
            return (
              <div key={section.id} className={vis}>
                <AboutHero
                  onNavigateHome={onNavigateHome}
                  onExploreGym={() => scrollToElement('who-we-are')}
                  onJoinClick={() => onOpenEnquiry('ANNUAL MEMBERSHIP')}
                />
              </div>
            );
          case 'about_who_we_are':
            return (
              <div key={section.id} className={vis}>
                <WhoWeAre onDiscoverExperience={() => scrollToElement('fitness-philosophy')} />
              </div>
            );
          case 'about_philosophy':
            return (
              <div key={section.id} className={vis}>
                <FitnessPhilosophy />
              </div>
            );
          case 'about_mission_vision':
            return (
              <div key={section.id} className={vis}>
                <MissionVision />
              </div>
            );
          case 'about_facilities':
            return (
              <div key={section.id} className={vis}>
                <FacilitiesSection />
              </div>
            );
          case 'about_why_choose':
            return (
              <div key={section.id} className={vis}>
                <WhyChooseUs />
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
