import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Eye, X } from 'lucide-react';
import { CmsProvider, useCms } from './cms/CmsContext';
import type { CmsPageSlug } from './cms/types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header, type NavItemId } from './components/Header';
import { Footer } from './components/Footer';
import { MembershipEnquiryModal } from './components/MembershipEnquiryModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardLayout } from './pages/admin/AdminDashboardLayout';
import { SERVICES_WHATSAPP_DEFAULT_MESSAGE } from './data/servicesData';
import { GALLERY_WHATSAPP_DEFAULT_MESSAGE } from './data/galleryData';
import { CONTACT_WHATSAPP_DEFAULT_MESSAGE } from './data/contactData';

type PublicRoute = '/' | '/about' | '/services' | '/gallery' | '/contact';
type AppRoute = PublicRoute | '/admin' | '/admin/login';

const NAV_TO_ROUTE: Record<NavItemId, PublicRoute> = {
  home: '/',
  about: '/about',
  services: '/services',
  gallery: '/gallery',
  contact: '/contact',
};

const ROUTE_TO_NAV: Record<PublicRoute, NavItemId> = {
  '/': 'home',
  '/about': 'about',
  '/services': 'services',
  '/gallery': 'gallery',
  '/contact': 'contact',
};

const ROUTE_TO_SLUG: Record<PublicRoute, CmsPageSlug> = {
  '/': 'home',
  '/about': 'about',
  '/services': 'services',
  '/gallery': 'gallery',
  '/contact': 'contact',
};

function parseRoute(pathname: string): AppRoute {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin/login') return '/admin/login';
  if (path === '/admin' || path.startsWith('/admin/')) return '/admin';
  if (path === '/about') return '/about';
  if (path === '/services') return '/services';
  if (path === '/gallery') return '/gallery';
  if (path === '/contact') return '/contact';
  return '/';
}

function AppShell() {
  const { activeCms, previewMode, setPreviewMode, isAuthenticatedAdmin } = useCms();

  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | undefined>(undefined);
  const [enquiryPrefillMessage, setEnquiryPrefillMessage] = useState<string | undefined>(
    undefined,
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const isAdminRoute = route === '/admin' || route === '/admin/login';

  // Sync browser back/forward navigation across all routes
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamically update document title, meta tags, Open Graph, and canonical URL from CMS SEO settings
  useEffect(() => {
    if (isAdminRoute) {
      document.title =
        route === '/admin/login'
          ? "Admin Login | Gold's Gym Dhanbad CMS"
          : "Admin CMS Dashboard | Gold's Gym Dhanbad";
      return;
    }

    const slug = ROUTE_TO_SLUG[route as PublicRoute];
    const seo = activeCms.seo[slug];

    document.title = seo.title;

    const updateMeta = (selector: string, content: string) => {
      if (!content) return;
      const tag = document.querySelector<HTMLMetaElement>(selector);
      if (tag) tag.content = content;
    };

    updateMeta('meta[name="description"]', seo.metaDescription);
    updateMeta('meta[property="og:title"]', seo.ogTitle || seo.title);
    updateMeta('meta[property="og:description"]', seo.ogDescription || seo.metaDescription);
    if (seo.socialImage) {
      updateMeta('meta[property="og:image"]', seo.socialImage);
    }
    updateMeta('meta[name="twitter:title"]', seo.ogTitle || seo.title);
    updateMeta('meta[name="twitter:description"]', seo.ogDescription || seo.metaDescription);

    const canonicalHref = seo.canonicalUrl?.startsWith('http')
      ? seo.canonicalUrl
      : window.location.origin + (seo.canonicalUrl || route);
    const existingCanonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (existingCanonical) {
      existingCanonical.href = canonicalHref;
    } else {
      const link = document.createElement('link');
      link.rel = 'canonical';
      link.href = canonicalHref;
      document.head.appendChild(link);
    }
  }, [route, isAdminRoute, activeCms.seo]);

  // Listen for Google Maps Platform Demo Key quota notifications
  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const navigateToRoute = useCallback((nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleHeaderNavSelect = useCallback(
    (id: NavItemId) => {
      navigateToRoute(NAV_TO_ROUTE[id]);
    },
    [navigateToRoute],
  );

  const openEnquiryModal = useCallback((planName?: string, prefillMessage?: string) => {
    setSelectedPlan(planName);
    setEnquiryPrefillMessage(prefillMessage ?? '');
    setIsEnquiryOpen(true);
  }, []);

  // Admin Login Route (/admin/login)
  if (route === '/admin/login') {
    return (
      <AdminLoginPage
        onLoginSuccess={() => navigateToRoute('/admin')}
        onBackToWebsite={() => {
          setPreviewMode(false);
          navigateToRoute('/');
        }}
      />
    );
  }

  // Protected Admin CMS Dashboard Route (/admin)
  if (route === '/admin') {
    return (
      <AdminDashboardLayout
        onRedirectToLogin={() => navigateToRoute('/admin/login')}
        onNavigatePublic={(targetRoute, enableDraftPreview) => {
          setPreviewMode(enableDraftPreview);
          navigateToRoute(parseRoute(targetRoute));
        }}
      />
    );
  }

  const publicRoute = route as PublicRoute;
  const activeNav = ROUTE_TO_NAV[publicRoute];

  const whatsappMessage =
    publicRoute === '/services'
      ? SERVICES_WHATSAPP_DEFAULT_MESSAGE
      : publicRoute === '/gallery'
        ? GALLERY_WHATSAPP_DEFAULT_MESSAGE
        : publicRoute === '/contact'
          ? CONTACT_WHATSAPP_DEFAULT_MESSAGE
          : undefined;

  return (
    <div className="cms-public-root min-h-screen bg-[#080808] text-white">
      {/* Admin Draft Preview Bar */}
      {previewMode && isAuthenticatedAdmin && (
        <div className="sticky top-0 z-[70] flex flex-wrap items-center justify-between gap-2 border-b border-[#FFDE00]/40 bg-[#14140A] px-4 py-2 text-xs text-white shadow-lg">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[#FFDE00]" />
            <span className="font-bold uppercase tracking-wider text-[#FFDE00]">
              Admin Draft Preview Mode
            </span>
            <span className="hidden text-[#B8B8B8] sm:inline">
              — Viewing unpublished CMS changes live across public pages
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToRoute('/admin')}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Admin
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className="inline-flex items-center gap-1 rounded-[4px] border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Exit Preview
            </button>
          </div>
        </div>
      )}

      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-[60] shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        activeItem={activeNav}
        onSelectNav={handleHeaderNavSelect}
        onJoinClick={() => openEnquiryModal('ANNUAL MEMBERSHIP')}
      />

      {publicRoute === '/' && <HomePage onOpenEnquiry={openEnquiryModal} />}

      {publicRoute === '/about' && (
        <AboutPage
          onNavigateHome={() => navigateToRoute('/')}
          onOpenEnquiry={openEnquiryModal}
        />
      )}

      {publicRoute === '/services' && (
        <ServicesPage
          onNavigateHome={() => navigateToRoute('/')}
          onOpenMembershipModal={openEnquiryModal}
        />
      )}

      {publicRoute === '/gallery' && (
        <GalleryPage onNavigateHome={() => navigateToRoute('/')} />
      )}

      {publicRoute === '/contact' && (
        <ContactPage
          onNavigateHome={() => navigateToRoute('/')}
          onOpenMembershipModal={openEnquiryModal}
        />
      )}

      <Footer onNavigate={(path) => navigateToRoute(parseRoute(path))} />

      <MembershipEnquiryModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        initialPlan={selectedPlan}
        initialMessage={enquiryPrefillMessage}
      />

      <WhatsAppButton customMessage={whatsappMessage} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CmsProvider>
        <AppShell />
      </CmsProvider>
    </ErrorBoundary>
  );
}
