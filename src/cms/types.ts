import type { GalleryPhotoItem, GalleryVideoItem } from '../data/galleryData';

export type CmsPageSlug = 'home' | 'about' | 'services' | 'gallery' | 'contact';

export type CmsDocType =
  | 'site'
  | 'theme'
  | 'typography'
  | 'header'
  | 'footer'
  | 'contact'
  | 'seo'
  | 'page'
  | 'services'
  | 'memberships'
  | 'gallery';

export interface CmsThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  sectionBackground: string;
  cardBackground: string;
  headingColor: string;
  paragraphColor: string;
  linkColor: string;
  buttonBackground: string;
  buttonText: string;
  buttonHoverColor: string;
  headerBackground: string;
  footerBackground: string;
  borderColor: string;
  overlayColor: string;
}

export interface CmsTypographySettings {
  headingFontFamily: string;
  bodyFontFamily: string;
  h1Size: number;
  h2Size: number;
  h3Size: number;
  paragraphSize: number;
  buttonSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: string;
}

export interface CmsBrandingSettings {
  mainLogo: string;
  headerLogo: string;
  footerLogo: string;
  mobileLogo: string;
  favicon: string;
  brandName: string;
  brandSubline: string;
  tagline: string;
}

export interface CmsNavItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  order: number;
}

export interface CmsHeaderSettings {
  logo: string;
  navItems: CmsNavItem[];
  headerBackground: string;
  headerTextColor: string;
  callButtonText: string;
  callButtonLink: string;
  joinButtonText: string;
  joinButtonLink: string;
  sticky: boolean;
  visible: boolean;
}

export interface CmsSocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface CmsFooterSettings {
  visible: boolean;
  logo: string;
  aboutText: string;
  address: string;
  phones: string[];
  email: string;
  openingHours: { days: string; time: string }[];
  socialLinks: CmsSocialLink[];
  quickLinks: { id: string; label: string; href: string }[];
  copyrightText: string;
  footerBackground: string;
  footerTextColor: string;
}

export interface CmsContactSettings {
  gymName: string;
  address: string;
  shortAddress: string;
  phones: { display: string; href: string }[];
  email: string;
  openingHours: { days: string; time: string }[];
  googleMapsUrl: string;
  googleMapsEmbedQuery: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  socialLinks: CmsSocialLink[];
}

export interface CmsPageSeo {
  title: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  socialImage: string;
  imageAlt: string;
}

export type CmsSeoSettings = Record<CmsPageSlug, CmsPageSeo>;

export interface CmsServiceRecord {
  id: string;
  number: string;
  name: string;
  eyebrow: string;
  heading: string;
  description: string;
  image: string;
  imageAlt: string;
  icon: string;
  category: string;
  buttonText: string;
  buttonLink: string;
  highlights: string[];
  displayOrder: number;
  confirmedAvailable: boolean;
  published: boolean;
}

export interface CmsMembershipPlanRecord {
  id: string;
  name: string;
  regularPrice: string;
  promoPrice: string;
  duration: string;
  benefits: string[];
  description: string;
  ctaLabel: string;
  highlightLabel: string;
  featured: boolean;
  verified: boolean;
  published: boolean;
  displayOrder: number;
}

export interface CmsGalleryCatalog {
  featuredPhotos: GalleryPhotoItem[];
  interiorPhotos: GalleryPhotoItem[];
  trainingPhotos: GalleryPhotoItem[];
  videos: GalleryVideoItem[];
}

export type CmsSectionType =
  | 'hero'
  | 'text_content'
  | 'image_with_text'
  | 'image_gallery'
  | 'video_section'
  | 'services_cards'
  | 'membership_plans'
  | 'testimonials'
  | 'faq'
  | 'contact_info'
  | 'cta_banner'
  | 'custom_html';

export interface CmsSectionStyles {
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  alignment?: 'left' | 'center' | 'right';
  padding?: 'compact' | 'normal' | 'spacious';
}

export interface CmsPageSection {
  id: string;
  type: CmsSectionType;
  /** Maps to an existing dedicated section on the page when present */
  builtinKey?: string;
  label: string;
  eyebrow: string;
  heading: string;
  highlightText: string;
  subheading: string;
  description: string;
  richHtml: string;
  buttonText: string;
  buttonUrl: string;
  secondaryButtonText: string;
  secondaryButtonUrl: string;
  imageUrl: string;
  imageAlt: string;
  imageFocalPosition: string;
  videoUrl: string;
  videoType: 'youtube' | 'vimeo' | 'mp4' | 'webm';
  layout: 'standard' | 'image-left' | 'image-right' | 'centered';
  visible: boolean;
  desktopVisible: boolean;
  mobileVisible: boolean;
  order: number;
  styles: CmsSectionStyles;
  customHtml?: string;
  faqItems?: { id: string; question: string; answer: string }[];
}

export interface CmsPageDocument {
  slug: CmsPageSlug;
  name: string;
  route: string;
  status: 'published' | 'draft';
  sections: CmsPageSection[];
  updatedAt?: string;
}

export interface CmsSiteSettings {
  floatingWhatsAppVisible: boolean;
  confirmBeforePublish: boolean;
  language: string;
  timezone: string;
  pricingDisclaimer: string;
}

export interface CmsState {
  site: CmsSiteSettings;
  branding: CmsBrandingSettings;
  theme: CmsThemeSettings;
  typography: CmsTypographySettings;
  header: CmsHeaderSettings;
  footer: CmsFooterSettings;
  contact: CmsContactSettings;
  seo: CmsSeoSettings;
  services: CmsServiceRecord[];
  memberships: CmsMembershipPlanRecord[];
  gallery: CmsGalleryCatalog;
  pages: Record<CmsPageSlug, CmsPageDocument>;
}

export interface CmsMediaAsset {
  id: string;
  kind: 'image' | 'video';
  title: string;
  altText: string;
  description: string;
  category: string;
  url: string;
  thumbnailUrl?: string;
  mimeType?: string;
  fileSize?: number;
  focalPosition?: string;
  assignedTargets: string[];
  uploadedBy: string;
  createdAt?: string;
  updatedAt?: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Follow-up' | 'Converted' | 'Closed';

export interface CmsEnquiry {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  interestedIn: string;
  preferredVisitDate: string;
  message: string;
  source: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsRevision {
  id: string;
  targetDocId: string;
  docType: string;
  label: string;
  snapshot: Record<string, unknown>;
  createdBy: string;
  createdAt?: string;
}

export interface CmsActivityLog {
  id: string;
  action: string;
  target: string;
  details: string;
  actorUid: string;
  actorEmail: string;
  createdAt?: string;
}

export interface AdminSessionInfo {
  id: string;
  userId: string;
  displayName: string;
  email?: string;
  authMethod: 'email-otp' | 'firebase';
  mustChangePassword: boolean;
  createdAt?: string;
  expiresAt: number;
  userAgent?: string;
  isCurrent?: boolean;
}
