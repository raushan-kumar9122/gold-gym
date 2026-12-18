import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CreditCard,
  DatabaseBackup,
  Dumbbell,
  ExternalLink,
  Eye,
  FileSearch,
  FileText,
  Images,
  Inbox,
  Layers,
  LayoutDashboard,
  LayoutPanelTop,
  Loader2,
  LogOut,
  Menu,
  Palette,
  PanelBottom,
  PhoneCall,
  Settings,
  ShieldCheck,
  Type,
  UploadCloud,
  UserCog,
  Video,
  X,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsPageSlug } from '../../cms/types';
import { LOGO_SRC } from '../../components/Header';
import { DashboardOverview } from '../../components/admin/DashboardOverview';
import { PageManager } from '../../components/admin/PageManager';
import { VisualWebsiteEditor } from '../../components/admin/VisualWebsiteEditor';
import { HeaderFooterManager } from '../../components/admin/HeaderFooterManager';
import { TextContentManager } from '../../components/admin/TextContentManager';
import { ImageManager } from '../../components/admin/ImageManager';
import { VideoManager } from '../../components/admin/VideoManager';
import { BrandingManager } from '../../components/admin/BrandingManager';
import { ThemeTypographyManager } from '../../components/admin/ThemeTypographyManager';
import { SectionManager } from '../../components/admin/SectionManager';
import { GalleryManager } from '../../components/admin/GalleryManager';
import { ServicesManager } from '../../components/admin/ServicesManager';
import { MembershipManager } from '../../components/admin/MembershipManager';
import { ContactManager } from '../../components/admin/ContactManager';
import { EnquiryManager } from '../../components/admin/EnquiryManager';
import { SeoManager } from '../../components/admin/SeoManager';
import { WebsiteSettingsManager } from '../../components/admin/WebsiteSettingsManager';
import { BackupRestoreManager } from '../../components/admin/BackupRestoreManager';
import { AdminProfileManager } from '../../components/admin/AdminProfileManager';
import { ConfirmDialog } from '../../components/admin/ConfirmDialog';

type AdminModuleId =
  | 'dashboard'
  | 'pages'
  | 'visual_editor'
  | 'header'
  | 'footer'
  | 'content'
  | 'images'
  | 'videos'
  | 'branding'
  | 'theme'
  | 'sections'
  | 'gallery'
  | 'services'
  | 'memberships'
  | 'contact'
  | 'enquiries'
  | 'seo'
  | 'settings'
  | 'backup'
  | 'profile';

interface NavEntry {
  id: AdminModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_MODULES: NavEntry[] = [
  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'pages', label: 'Page Manager', icon: FileText },
  { id: 'header', label: 'Header Manager', icon: LayoutPanelTop },
  { id: 'footer', label: 'Footer Manager', icon: PanelBottom },
  { id: 'content', label: 'Text & Content', icon: Type },
  { id: 'images', label: 'Image Manager', icon: Images },
  { id: 'videos', label: 'Video Manager', icon: Video },
  { id: 'branding', label: 'Logo & Branding', icon: Award },
  { id: 'theme', label: 'Theme & Colors', icon: Palette },
  { id: 'sections', label: 'Section Manager', icon: Layers },
  { id: 'gallery', label: 'Gallery Manager', icon: Images },
  { id: 'services', label: 'Services Manager', icon: Dumbbell },
  { id: 'memberships', label: 'Membership Manager', icon: CreditCard },
  { id: 'contact', label: 'Contact Information', icon: PhoneCall },
  { id: 'enquiries', label: 'Enquiry Manager', icon: Inbox },
  { id: 'seo', label: 'SEO Manager', icon: FileSearch },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'backup', label: 'Backup & Restore', icon: DatabaseBackup },
  { id: 'profile', label: 'Admin Profile', icon: UserCog },
];

interface AdminDashboardLayoutProps {
  onRedirectToLogin: () => void;
  onNavigatePublic: (route: string, enableDraftPreview: boolean) => void;
}

export function AdminDashboardLayout({
  onRedirectToLogin,
  onNavigatePublic,
}: AdminDashboardLayoutProps) {
  const {
    authReady,
    isAuthenticatedAdmin,
    isFirebaseAdmin,
    serverSession,
    adminDisplayName,
    draftCms,
    dirtyDocCount,
    enquiries,
    toast,
    clearToast,
    signInWithGoogleAdmin,
    publishAllDirtyDocs,
    logoutAdmin,
    showToast,
  } = useCms();

  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');
  const [editorSlug, setEditorSlug] = useState<CmsPageSlug>('home');
  const [seoSlug, setSeoSlug] = useState<CmsPageSlug>('home');
  const [sectionSlug, setSectionSlug] = useState<CmsPageSlug>('home');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmPublishAll, setConfirmPublishAll] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [publishingAll, setPublishingAll] = useState(false);
  const [connectingGoogle, setConnectingGoogle] = useState(false);

  // Protect /admin route
  useEffect(() => {
    if (!authReady) return;
    if (!isAuthenticatedAdmin || serverSession?.mustChangePassword) {
      onRedirectToLogin();
    }
  }, [authReady, isAuthenticatedAdmin, serverSession, onRedirectToLogin]);

  if (!authReady || !isAuthenticatedAdmin || serverSession?.mustChangePassword) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#FFDE00]" />
      </div>
    );
  }

  const newEnquiryCount = enquiries.filter((e) => e.status === 'New').length;

  const openVisualEditor = (slug: CmsPageSlug) => {
    setEditorSlug(slug);
    setActiveModule('visual_editor');
    setMobileMenuOpen(false);
  };

  const openSeoForPage = (slug: CmsPageSlug) => {
    setSeoSlug(slug);
    setActiveModule('seo');
    setMobileMenuOpen(false);
  };

  const openSectionManagerForPage = (slug: CmsPageSlug) => {
    setSectionSlug(slug);
    setActiveModule('sections');
    setMobileMenuOpen(false);
  };

  const handleSelectModule = (id: AdminModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  const handlePublishAll = async () => {
    setPublishingAll(true);
    try {
      await publishAllDirtyDocs();
      setConfirmPublishAll(false);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setPublishingAll(false);
    }
  };

  const handleConnectGoogle = async () => {
    setConnectingGoogle(true);
    try {
      await signInWithGoogleAdmin();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Google Admin sign-in failed.');
    } finally {
      setConnectingGoogle(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setConfirmLogout(false);
    onRedirectToLogin();
  };

  const currentModuleTitle =
    activeModule === 'visual_editor'
      ? `Visual Website Editor — ${draftCms.pages[editorSlug].name}`
      : SIDEBAR_MODULES.find((m) => m.id === activeModule)?.label ?? 'Admin Dashboard';

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#0E0E0E]">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <img
            src={draftCms.branding.mainLogo || LOGO_SRC}
            alt="Gold's Gym Dhanbad"
            className="h-9 w-9 shrink-0 rounded-full object-contain"
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <p className="truncate font-heading text-xs font-black uppercase tracking-wider text-white">
                GOLD&apos;S GYM
              </p>
              <p className="truncate text-[10px] font-bold uppercase tracking-widest text-[#FFDE00]">
                DHANBAD CMS
              </p>
            </div>
          )}
        </div>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded p-1 text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded p-1 text-white/50 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* 19 Modules Navigation */}
      <nav aria-label="Admin CMS Modules" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {SIDEBAR_MODULES.map((item) => {
          const Icon = item.icon;
          const active =
            activeModule === item.id ||
            (activeModule === 'visual_editor' && item.id === 'pages');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectModule(item.id)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex w-full items-center justify-between rounded-[5px] px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FFDE00] text-[#080808]'
                  : 'text-[#C5C5C5] hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </span>
              {item.id === 'enquiries' && newEnquiryCount > 0 && (!collapsed || isMobile) && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? 'bg-[#080808] text-[#FFDE00]' : 'bg-[#FFDE00] text-[#080808]'
                  }`}
                >
                  {newEnquiryCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* #20 Logout Action */}
      <div className="border-t border-white/10 p-3">
        {(!collapsed || isMobile) && (
          <div className="mb-2.5 flex items-center gap-2 rounded-[4px] bg-[#161616] px-3 py-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#FFDE00]" />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold text-white">{adminDisplayName}</p>
              <p className="truncate text-[10px] text-[#8E8E8E]">
                {isFirebaseAdmin ? 'Cloud Sync Active' : 'Local Admin Session'}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setConfirmLogout(true)}
          className="flex w-full items-center justify-center gap-2 rounded-[5px] border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-red-300 hover:bg-red-500/20 cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#080808] text-white">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-white/10 transition-all duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-white/10">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D0D0D]/95 px-4 py-3 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-[4px] border border-white/15 bg-[#161616] p-2 text-white hover:border-[#FFDE00] lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-heading text-sm font-black uppercase tracking-wider text-white sm:text-base">
                {currentModuleTitle}
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-[#8E8E8E]">
                {dirtyDocCount > 0 ? (
                  <span className="font-semibold text-amber-300">
                    {dirtyDocCount} module(s) with unpublished draft changes
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> All changes published
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isFirebaseAdmin && (
              <button
                type="button"
                onClick={() => void handleConnectGoogle()}
                disabled={connectingGoogle}
                className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#FFDE00]/50 bg-[#FFDE00]/15 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#FFDE00] hover:bg-[#FFDE00]/25 cursor-pointer disabled:opacity-50"
              >
                {connectingGoogle ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Cloud className="h-3.5 w-3.5" />
                )}
                Connect Cloud Sync
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigatePublic('/', true)}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#181818] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:border-[#FFDE00] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#FFDE00]" />
              Preview Drafts
            </button>

            <button
              type="button"
              onClick={() => onNavigatePublic('/', false)}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#181818] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:border-white/35 cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Live Site
            </button>

            <button
              type="button"
              onClick={() => setConfirmPublishAll(true)}
              disabled={dirtyDocCount === 0}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#FFDE00] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer disabled:opacity-40"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              Publish All {dirtyDocCount > 0 ? `(${dirtyDocCount})` : ''}
            </button>
          </div>
        </header>

        {/* Active Module Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeModule === 'dashboard' && (
            <DashboardOverview
              onNavigateModule={(mod) => handleSelectModule(mod as AdminModuleId)}
              onOpenVisualEditor={openVisualEditor}
              onPreviewSite={(r) => onNavigatePublic(r || '/', true)}
              onVisitLiveSite={(r) => onNavigatePublic(r || '/', false)}
            />
          )}

          {activeModule === 'pages' && (
            <PageManager
              onOpenVisualEditor={openVisualEditor}
              onOpenSeoForPage={openSeoForPage}
              onOpenSectionManagerForPage={openSectionManagerForPage}
              onPreviewPage={(route) => onNavigatePublic(route, true)}
            />
          )}

          {activeModule === 'visual_editor' && (
            <VisualWebsiteEditor
              initialSlug={editorSlug}
              onBack={() => setActiveModule('pages')}
              onOpenFullPreview={(route) => onNavigatePublic(route, true)}
            />
          )}

          {activeModule === 'header' && <HeaderFooterManager mode="header" />}
          {activeModule === 'footer' && <HeaderFooterManager mode="footer" />}
          {activeModule === 'content' && <TextContentManager />}
          {activeModule === 'images' && <ImageManager />}
          {activeModule === 'videos' && <VideoManager />}
          {activeModule === 'branding' && <BrandingManager />}
          {activeModule === 'theme' && <ThemeTypographyManager />}
          {activeModule === 'sections' && (
            <SectionManager
              initialSlug={sectionSlug}
              onEditInVisualEditor={openVisualEditor}
            />
          )}
          {activeModule === 'gallery' && <GalleryManager />}
          {activeModule === 'services' && <ServicesManager />}
          {activeModule === 'memberships' && <MembershipManager />}
          {activeModule === 'contact' && <ContactManager />}
          {activeModule === 'enquiries' && <EnquiryManager />}
          {activeModule === 'seo' && <SeoManager initialSlug={seoSlug} />}
          {activeModule === 'settings' && <WebsiteSettingsManager />}
          {activeModule === 'backup' && <BackupRestoreManager />}
          {activeModule === 'profile' && <AdminProfileManager />}
        </main>
      </div>

      {/* Bottom-right Toast Banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-[90] flex max-w-md items-center gap-3 rounded-[6px] border px-4 py-3 text-sm shadow-2xl ${
            toast.type === 'error'
              ? 'border-red-500/40 bg-[#1B1010] text-red-200'
              : toast.type === 'success'
                ? 'border-[#FFDE00]/50 bg-[#161610] text-white'
                : 'border-white/20 bg-[#181818] text-white'
          }`}
        >
          <span className="flex-1 text-xs font-medium leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={clearToast}
            aria-label="Dismiss notification"
            className="text-white/50 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <ConfirmDialog
        open={confirmPublishAll}
        busy={publishingAll}
        title="Publish All Draft Changes?"
        description={`You have ${dirtyDocCount} updated CMS module(s). Publishing pushes all draft edits live to visitors of Gold's Gym Dhanbad.`}
        confirmLabel="Publish Everything Live"
        onConfirm={() => void handlePublishAll()}
        onCancel={() => setConfirmPublishAll(false)}
      />

      <ConfirmDialog
        open={confirmLogout}
        danger
        title="Sign Out of Admin CMS?"
        description="Your active administrator session will be ended securely. Any unsaved in-memory edits will be cleared."
        confirmLabel="Logout"
        onConfirm={() => void handleLogout()}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}
