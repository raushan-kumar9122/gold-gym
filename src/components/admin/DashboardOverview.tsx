import {
  Activity,
  Clock,
  Dumbbell,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Inbox,
  Layers,
  Palette,
  Video,
} from 'lucide-react';
import { useCms } from '../../cms/CmsContext';
import type { CmsPageSlug } from '../../cms/types';

interface DashboardOverviewProps {
  onNavigateModule: (moduleId: string) => void;
  onOpenVisualEditor: (slug: CmsPageSlug) => void;
  onPreviewSite: (route?: string) => void;
  onVisitLiveSite: (route?: string) => void;
}

export function DashboardOverview({
  onNavigateModule,
  onOpenVisualEditor,
  onPreviewSite,
  onVisitLiveSite,
}: DashboardOverviewProps) {
  const {
    draftCms,
    enquiries,
    mediaAssets,
    activityLogs,
    dirtyDocs,
    dirtyDocCount,
    updatedDates,
  } = useCms();

  const totalPages = Object.keys(draftCms.pages).length;
  const totalSections = Object.values(draftCms.pages).reduce(
    (sum, page) => sum + page.sections.length,
    0,
  );
  const totalImages = mediaAssets.filter((m) => m.kind === 'image').length;
  const totalVideos =
    mediaAssets.filter((m) => m.kind === 'video').length + draftCms.gallery.videos.length;
  const totalServices = draftCms.services.length;
  const totalPlans = draftCms.memberships.length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;

  const stats = [
    {
      label: 'Total Pages',
      value: totalPages,
      sub: `${totalSections} total sections`,
      icon: FileText,
      module: 'pages',
    },
    {
      label: 'Services',
      value: totalServices,
      sub: `${draftCms.services.filter((s) => s.published).length} published`,
      icon: Dumbbell,
      module: 'services',
    },
    {
      label: 'Membership Plans',
      value: totalPlans,
      sub: `${draftCms.memberships.filter((m) => m.published).length} active`,
      icon: Layers,
      module: 'memberships',
    },
    {
      label: 'Images in Library',
      value: totalImages,
      sub: `${draftCms.gallery.featuredPhotos.length} gallery photos`,
      icon: ImageIcon,
      module: 'images',
    },
    {
      label: 'Videos',
      value: totalVideos,
      sub: 'Gallery & media library',
      icon: Video,
      module: 'videos',
    },
    {
      label: 'Total Enquiries',
      value: enquiries.length,
      sub: `${newEnquiriesCount} new unread`,
      icon: Inbox,
      module: 'enquiries',
      highlight: newEnquiriesCount > 0,
    },
  ];

  const pageList = Object.values(draftCms.pages);

  return (
    <div className="space-y-6">
      {/* Top Action Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-[6px] border border-white/10 bg-[#141414] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFDE00]">
            Gold&apos;s Gym Dhanbad • Live CMS
          </p>
          <h2 className="mt-1 font-heading text-xl sm:text-2xl font-black uppercase text-white">
            Website Control Center
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#B8B8B8]">
            {dirtyDocCount > 0
              ? `${dirtyDocCount} module(s) have unpublished draft changes waiting to go live.`
              : 'All website modules are synced and published live.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onPreviewSite('/')}
            className="inline-flex items-center gap-2 rounded-[4px] border border-[#FFDE00]/60 bg-[#1B1B1B] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#FFDE00] hover:bg-[#FFDE00] hover:text-[#080808] cursor-pointer transition-colors"
          >
            <Eye className="h-4 w-4" />
            Preview Website
          </button>
          <button
            type="button"
            onClick={() => onVisitLiveSite('/')}
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#FFDE00] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#080808] hover:bg-[#FFE83D] cursor-pointer transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Visit Live Website
          </button>
        </div>
      </div>

      {/* Live Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onNavigateModule(stat.module)}
              className={`group flex items-start justify-between rounded-[6px] border p-5 text-left transition-all cursor-pointer ${
                stat.highlight
                  ? 'border-[#FFDE00]/60 bg-[#1A180D] hover:border-[#FFDE00]'
                  : 'border-white/10 bg-[#141414] hover:border-[#FFDE00]/50'
              }`}
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B8B8B8]">
                  {stat.label}
                </p>
                <p className="mt-2 font-heading text-3xl font-black text-white tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-[#FFDE00]/90">{stat.sub}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-white/5 text-[#FFDE00] group-hover:bg-[#FFDE00] group-hover:text-[#080808] transition-colors">
                <Icon className="h-5 w-5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Edit Shortcuts */}
      <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
        <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.18em] text-[#FFDE00] mb-4">
          Quick Edit Shortcuts
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Visual Home Editor', action: () => onOpenVisualEditor('home'), icon: Edit3 },
            { label: 'Theme & Colors', action: () => onNavigateModule('theme'), icon: Palette },
            { label: 'Upload Images', action: () => onNavigateModule('images'), icon: ImageIcon },
            { label: 'Manage Services', action: () => onNavigateModule('services'), icon: Dumbbell },
            { label: 'Manage Gallery', action: () => onNavigateModule('gallery'), icon: Video },
            { label: 'View Enquiries', action: () => onNavigateModule('enquiries'), icon: Inbox },
          ].map((shortcut) => {
            const Icon = shortcut.icon;
            return (
              <button
                key={shortcut.label}
                type="button"
                onClick={shortcut.action}
                className="flex flex-col items-center justify-center gap-2 rounded-[4px] border border-white/10 bg-[#1B1B1B] px-3 py-4 text-center text-xs font-semibold text-white hover:border-[#FFDE00] hover:text-[#FFDE00] cursor-pointer transition-colors"
              >
                <Icon className="h-4 w-4 text-[#FFDE00]" />
                <span>{shortcut.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom 3-column summary: Recent Enquiries, Pages, Recent Activities */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Enquiries */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-white">
              Recent Enquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigateModule('enquiries')}
              className="text-xs font-semibold text-[#FFDE00] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          {enquiries.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#B8B8B8]">
              No visitor enquiries submitted yet. Submissions from the public website will appear
              here automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {enquiries.slice(0, 5).map((enq) => (
                <div
                  key={enq.id}
                  className="rounded-[4px] border border-white/8 bg-[#1A1A1A] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white truncate">{enq.fullName}</span>
                    <span className="rounded bg-[#FFDE00]/15 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FFDE00]">
                      {enq.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[#B8B8B8] truncate">
                    {enq.interestedIn} • {enq.mobile}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Website Pages */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-white">
              Website Pages
            </h3>
            <button
              type="button"
              onClick={() => onNavigateModule('pages')}
              className="text-xs font-semibold text-[#FFDE00] hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>
          <div className="space-y-2.5">
            {pageList.map((page) => {
              const isDirty = Boolean(dirtyDocs[`page_${page.slug}`]);
              const updated = updatedDates[`page_${page.slug}`];
              return (
                <div
                  key={page.slug}
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-white/8 bg-[#1A1A1A] p-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{page.name}</p>
                    <p className="text-[11px] text-[#B8B8B8] flex items-center gap-1.5 mt-0.5">
                      <span>{page.route}</span>
                      <span>•</span>
                      <span>{page.sections.length} sections</span>
                      {updated && (
                        <>
                          <span>•</span>
                          <Clock className="h-3 w-3 inline" />
                          <span>{new Date(updated).toLocaleDateString()}</span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        isDirty
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {isDirty ? 'Draft' : 'Live'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenVisualEditor(page.slug)}
                      className="rounded bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#FFDE00] hover:text-[#080808] cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Admin Activities */}
        <div className="rounded-[6px] border border-white/10 bg-[#141414] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-xs font-extrabold uppercase tracking-[0.16em] text-white">
              Recent Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigateModule('backup')}
              className="text-xs font-semibold text-[#FFDE00] hover:underline cursor-pointer"
            >
              Logs
            </button>
          </div>
          {activityLogs.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#B8B8B8]">
              Recent publish events, draft saves, and media updates will be logged here.
            </p>
          ) : (
            <div className="space-y-3">
              {activityLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="flex items-start gap-2.5 text-xs">
                  <Activity className="mt-0.5 h-3.5 w-3.5 text-[#FFDE00] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-white/90 leading-snug">{log.details}</p>
                    <p className="mt-0.5 text-[10px] text-white/45">
                      {log.actorEmail}
                      {log.createdAt ? ` • ${new Date(log.createdAt).toLocaleString()}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
