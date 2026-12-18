import { BUSINESS_INFO, buildWhatsAppUrl } from './homepageData';

export { BUSINESS_INFO, buildWhatsAppUrl };

export const GALLERY_SEO = {
  title: "Gold's Gym Dhanbad Gallery | Gym Photos & Fitness Videos",
  description:
    "Explore Gold's Gym Dhanbad photos, workout facilities, fitness equipment, training sessions and gym environment.",
  keywords:
    "Gold's Gym Dhanbad Photos, Gold's Gym Dhanbad Gallery, Gym Photos in Dhanbad, Fitness Centre Dhanbad, Gym Interior Dhanbad",
} as const;

export const GALLERY_WHATSAPP_DEFAULT_MESSAGE =
  "Hello Gold's Gym Dhanbad, I explored your gallery and would like to visit the gym or enquire about membership options.";

export function buildGalleryWhatsAppUrl(customMessage?: string): string {
  return buildWhatsAppUrl(customMessage ?? GALLERY_WHATSAPP_DEFAULT_MESSAGE);
}

/**
 * Admin-ready gallery media architecture:
 * When connecting a live CMS or backend (e.g., Supabase Postgres + Supabase Storage
 * with Row-Level Security policies and authenticated admin roles, or Firebase
 * Firestore + Cloud Storage), map database records directly into `GalleryPhotoItem`
 * and `GalleryVideoItem`. Filter by `published === true` and sort ascending by
 * `displayOrder` before rendering.
 */
export type GalleryCategoryId =
  | 'all'
  | 'gym-interior'
  | 'equipment'
  | 'strength-training'
  | 'cardio'
  | 'training-sessions'
  | 'group-fitness'
  | 'events'
  | 'videos';

export type PhotoCategoryId = Exclude<GalleryCategoryId, 'all' | 'videos'>;

export interface GalleryCategoryTab {
  id: GalleryCategoryId;
  label: string;
}

export const GALLERY_CATEGORIES: GalleryCategoryTab[] = [
  { id: 'all', label: 'ALL' },
  { id: 'gym-interior', label: 'GYM INTERIOR' },
  { id: 'equipment', label: 'EQUIPMENT' },
  { id: 'strength-training', label: 'STRENGTH TRAINING' },
  { id: 'cardio', label: 'CARDIO' },
  { id: 'training-sessions', label: 'TRAINING SESSIONS' },
  { id: 'group-fitness', label: 'GROUP FITNESS' },
  { id: 'events', label: 'EVENTS' },
  { id: 'videos', label: 'VIDEOS' },
];

export interface GalleryPhotoItem {
  id: string;
  title: string;
  description: string;
  category: PhotoCategoryId;
  categoryLabel: string;
  imageUrl: string;
  altText: string;
  uploadDate: string;
  published: boolean;
  displayOrder: number;
  /** Marks illustrative preview visuals prepared for official branch photography replacement */
  isPlaceholder: boolean;
  /** Optional layout weight inside the Featured Editorial Grid when viewing ALL */
  featuredSpan?: 'large' | 'medium' | 'small';
}

export type GalleryVideoCategory =
  | 'Gym Tour'
  | 'Workout Sessions'
  | 'Fitness Activities'
  | 'Training Videos'
  | 'Gym Promotional Videos';

export interface GalleryVideoItem {
  id: string;
  title: string;
  description: string;
  category: GalleryVideoCategory;
  thumbnailUrl: string;
  thumbnailAlt: string;
  /**
   * Supply an official YouTube URL (watch or youtu.be) or direct MP4 URL when ready.
   * Keep null until official Gold's Gym Dhanbad video footage is available.
   */
  videoUrl: string | null;
  videoType?: 'youtube' | 'mp4';
  duration?: string;
  uploadDate: string;
  published: boolean;
  displayOrder: number;
  isPlaceholder: boolean;
}

export interface LightboxImageItem {
  id: string;
  title: string;
  description?: string;
  categoryLabel: string;
  imageUrl: string;
  altText: string;
  isPlaceholder?: boolean;
}

export const GALLERY_MEDIA = {
  entrance: '/src/assets/images/gallery_gym_entrance_1796799042213.jpg',
  reception: '/src/assets/images/gallery_reception_lounge_1796799042339.jpg',
  dumbbellRack: '/src/assets/images/gallery_dumbbells_rack_1796799044703.jpg',
  workoutFloor: '/src/assets/images/about_gym_interior_1796797064368.jpg',
  strengthZone: '/src/assets/images/service_strength_weights_1796797066054.jpg',
  cardioZone: '/src/assets/images/service_cardio_zone_1796798476769.jpg',
  steamFacility: '/src/assets/images/facility_steam_room_1796797555452.jpg',
  showerFacility: '/src/assets/images/facility_luxury_showers_1796797556906.jpg',
  personalTraining: '/src/assets/images/service_personal_training_1796797065292.jpg',
  groupFitness: '/src/assets/images/service_group_hiit_1796797067237.jpg',
  yogaSession: '/src/assets/images/service_yoga_wellness_1796797068594.jpg',
  zumbaSession: '/src/assets/images/service_zumba_dance_1796798477533.jpg',
  hiitSession: '/src/assets/images/service_hiit_athlete_1796798478657.jpg',
  heroAthlete: '/src/assets/images/hero_athlete_training_1796797064944.jpg',
  ctaBackdrop: '/src/assets/images/services_hero_athlete_1796798476219.jpg',
} as const;

/**
 * Main curated gallery catalog used by the Featured Gallery and category filters.
 * Note: The `events` category is intentionally kept empty until real club events
 * are photographed and published by Gold's Gym Dhanbad.
 */
export const FEATURED_GALLERY_ITEMS: GalleryPhotoItem[] = [
  {
    id: 'feat-main-workout-floor',
    title: 'Main Workout Floor',
    description:
      'Expansive training floor arranged for smooth movement between free weights, benches, and resistance zones.',
    category: 'gym-interior',
    categoryLabel: 'GYM INTERIOR',
    imageUrl: GALLERY_MEDIA.workoutFloor,
    altText: "Illustrative preview of a modern commercial gym main workout floor",
    uploadDate: '2025-02-01',
    published: true,
    displayOrder: 1,
    isPlaceholder: true,
    featuredSpan: 'large',
  },
  {
    id: 'feat-dumbbell-rack',
    title: 'Free Weight & Dumbbell Line',
    description:
      'Organized heavy urethane dumbbells and strength racks built for progressive resistance workouts.',
    category: 'equipment',
    categoryLabel: 'EQUIPMENT',
    imageUrl: GALLERY_MEDIA.dumbbellRack,
    altText: 'Illustrative preview of commercial dumbbell racks in a dark strength training zone',
    uploadDate: '2025-02-02',
    published: true,
    displayOrder: 2,
    isPlaceholder: true,
    featuredSpan: 'medium',
  },
  {
    id: 'feat-strength-barbell',
    title: 'Barbell Strength Training',
    description:
      'Dedicated heavy lifting stations designed for compound movements and structured strength progression.',
    category: 'strength-training',
    categoryLabel: 'STRENGTH TRAINING',
    imageUrl: GALLERY_MEDIA.strengthZone,
    altText: 'Illustrative preview of barbell strength training inside a modern fitness center',
    uploadDate: '2025-02-03',
    published: true,
    displayOrder: 3,
    isPlaceholder: true,
    featuredSpan: 'medium',
  },
  {
    id: 'feat-cardio-zone',
    title: 'Cardio Conditioning Zone',
    description:
      'Dedicated cardio lineup for endurance training, warm-ups, and steady cardiovascular conditioning.',
    category: 'cardio',
    categoryLabel: 'CARDIO',
    imageUrl: GALLERY_MEDIA.cardioZone,
    altText: 'Illustrative preview of commercial cardio machines in a moody athletic environment',
    uploadDate: '2025-02-04',
    published: true,
    displayOrder: 4,
    isPlaceholder: true,
    featuredSpan: 'small',
  },
  {
    id: 'feat-personal-coaching',
    title: 'Guided Personal Training',
    description:
      'Focused one-on-one workout sessions centered around technique, pacing, and individual goals.',
    category: 'training-sessions',
    categoryLabel: 'TRAINING SESSIONS',
    imageUrl: GALLERY_MEDIA.personalTraining,
    altText: 'Illustrative preview of a guided personal fitness training session',
    uploadDate: '2025-02-05',
    published: true,
    displayOrder: 5,
    isPlaceholder: true,
    featuredSpan: 'small',
  },
  {
    id: 'feat-group-conditioning',
    title: 'Group Fitness Energy',
    description:
      'Dynamic group workouts uniting members around high-energy conditioning and shared motivation.',
    category: 'group-fitness',
    categoryLabel: 'GROUP FITNESS',
    imageUrl: GALLERY_MEDIA.groupFitness,
    altText: 'Illustrative preview of a high-energy group fitness conditioning session',
    uploadDate: '2025-02-06',
    published: true,
    displayOrder: 6,
    isPlaceholder: true,
    featuredSpan: 'small',
  },
  {
    id: 'feat-club-entrance',
    title: 'Club Entrance & Corridor',
    description:
      'Clean architectural arrival space welcoming members into a focused dark-and-gold training atmosphere.',
    category: 'gym-interior',
    categoryLabel: 'GYM INTERIOR',
    imageUrl: GALLERY_MEDIA.entrance,
    altText: 'Illustrative preview of a modern luxury gym entrance corridor',
    uploadDate: '2025-02-07',
    published: true,
    displayOrder: 7,
    isPlaceholder: true,
    featuredSpan: 'small',
  },
  {
    id: 'feat-hiit-action',
    title: 'High-Intensity Interval Work',
    description:
      'Active interval drills designed for athletic stamina, movement speed, and sustained conditioning.',
    category: 'training-sessions',
    categoryLabel: 'TRAINING SESSIONS',
    imageUrl: GALLERY_MEDIA.hiitSession,
    altText: 'Illustrative preview of a high-intensity interval training session',
    uploadDate: '2025-02-08',
    published: true,
    displayOrder: 8,
    isPlaceholder: true,
    featuredSpan: 'small',
  },
  {
    id: 'feat-yoga-balance',
    title: 'Yoga & Mobility Studio',
    description:
      'Calm studio sessions emphasizing flexibility, core stability, posture, and active recovery.',
    category: 'group-fitness',
    categoryLabel: 'GROUP FITNESS',
    imageUrl: GALLERY_MEDIA.yogaSession,
    altText: 'Illustrative preview of a yoga and mobility fitness session',
    uploadDate: '2025-02-09',
    published: true,
    displayOrder: 9,
    isPlaceholder: true,
    featuredSpan: 'small',
  },
];

export const INTERIOR_GALLERY_ITEMS: GalleryPhotoItem[] = [
  {
    id: 'interior-entrance',
    title: 'Gym Entrance',
    description: 'Modern architectural entry leading into the training environment.',
    category: 'gym-interior',
    categoryLabel: 'GYM INTERIOR',
    imageUrl: GALLERY_MEDIA.entrance,
    altText: 'Illustrative preview of gym entrance and access corridor',
    uploadDate: '2025-02-01',
    published: true,
    displayOrder: 1,
    isPlaceholder: true,
  },
  {
    id: 'interior-reception',
    title: 'Reception Area',
    description: 'Member welcome desk for check-in, enquiries, and daily club assistance.',
    category: 'gym-interior',
    categoryLabel: 'GYM INTERIOR',
    imageUrl: GALLERY_MEDIA.reception,
    altText: 'Illustrative preview of modern fitness club reception area and lounge',
    uploadDate: '2025-02-02',
    published: true,
    displayOrder: 2,
    isPlaceholder: true,
  },
  {
    id: 'interior-workout-floor',
    title: 'Main Workout Floor',
    description: 'Open training floor laid out for efficient multi-zone workouts.',
    category: 'gym-interior',
    categoryLabel: 'GYM INTERIOR',
    imageUrl: GALLERY_MEDIA.workoutFloor,
    altText: 'Illustrative preview of the main fitness floor and training lanes',
    uploadDate: '2025-02-03',
    published: true,
    displayOrder: 3,
    isPlaceholder: true,
  },
  {
    id: 'interior-weight-area',
    title: 'Weight Training Area',
    description: 'Free weights, racks, and resistance stations for strength routines.',
    category: 'equipment',
    categoryLabel: 'WEIGHT TRAINING AREA',
    imageUrl: GALLERY_MEDIA.dumbbellRack,
    altText: 'Illustrative preview of organized free-weight and dumbbell training area',
    uploadDate: '2025-02-04',
    published: true,
    displayOrder: 4,
    isPlaceholder: true,
  },
  {
    id: 'interior-cardio-area',
    title: 'Cardio Area',
    description: 'Dedicated cardiovascular zone supporting endurance and active conditioning.',
    category: 'cardio',
    categoryLabel: 'CARDIO AREA',
    imageUrl: GALLERY_MEDIA.cardioZone,
    altText: 'Illustrative preview of cardio training machines and conditioning zone',
    uploadDate: '2025-02-05',
    published: true,
    displayOrder: 5,
    isPlaceholder: true,
  },
  {
    id: 'interior-facilities',
    title: 'Available Facilities',
    description: 'Post-workout steam and shower amenities available on-site.',
    category: 'gym-interior',
    categoryLabel: 'AVAILABLE FACILITIES',
    imageUrl: GALLERY_MEDIA.steamFacility,
    altText: 'Illustrative preview of gym wellness and post-workout recovery facility',
    uploadDate: '2025-02-06',
    published: true,
    displayOrder: 6,
    isPlaceholder: true,
  },
];

export const TRAINING_GALLERY_ITEMS: GalleryPhotoItem[] = [
  {
    id: 'training-personal',
    title: 'Personal Training',
    description: 'Structured one-on-one exercise guidance tailored to individual objectives.',
    category: 'training-sessions',
    categoryLabel: 'PERSONAL TRAINING',
    imageUrl: GALLERY_MEDIA.personalTraining,
    altText: 'Illustrative preview of personal training guidance on the gym floor',
    uploadDate: '2025-02-01',
    published: true,
    displayOrder: 1,
    isPlaceholder: true,
  },
  {
    id: 'training-strength',
    title: 'Strength Training',
    description: 'Progressive resistance and barbell training focused on power and form.',
    category: 'strength-training',
    categoryLabel: 'STRENGTH TRAINING',
    imageUrl: GALLERY_MEDIA.strengthZone,
    altText: 'Illustrative preview of barbell strength training in action',
    uploadDate: '2025-02-02',
    published: true,
    displayOrder: 2,
    isPlaceholder: true,
  },
  {
    id: 'training-cardio',
    title: 'Cardio Workouts',
    description: 'Consistent endurance sessions designed to elevate stamina and energy.',
    category: 'cardio',
    categoryLabel: 'CARDIO WORKOUTS',
    imageUrl: GALLERY_MEDIA.cardioZone,
    altText: 'Illustrative preview of cardiovascular conditioning workouts',
    uploadDate: '2025-02-03',
    published: true,
    displayOrder: 3,
    isPlaceholder: true,
  },
  {
    id: 'training-group-fitness',
    title: 'Group Fitness Activities',
    description: 'Collaborative training sessions built around pace, energy, and consistency.',
    category: 'group-fitness',
    categoryLabel: 'GROUP FITNESS',
    imageUrl: GALLERY_MEDIA.groupFitness,
    altText: 'Illustrative preview of energetic group fitness training activities',
    uploadDate: '2025-02-04',
    published: true,
    displayOrder: 4,
    isPlaceholder: true,
  },
  {
    id: 'training-yoga',
    title: 'Yoga Sessions',
    description: 'Mindful movement sessions supporting mobility, balance, and recovery.',
    category: 'group-fitness',
    categoryLabel: 'YOGA SESSIONS',
    imageUrl: GALLERY_MEDIA.yogaSession,
    altText: 'Illustrative preview of guided yoga and flexibility sessions',
    uploadDate: '2025-02-05',
    published: true,
    displayOrder: 5,
    isPlaceholder: true,
  },
  {
    id: 'training-zumba',
    title: 'Zumba Activities',
    description: 'Rhythm-driven dance fitness workouts combining cardio with upbeat energy.',
    category: 'group-fitness',
    categoryLabel: 'ZUMBA ACTIVITIES',
    imageUrl: GALLERY_MEDIA.zumbaSession,
    altText: 'Illustrative preview of dance fitness and Zumba activity sessions',
    uploadDate: '2025-02-06',
    published: true,
    displayOrder: 6,
    isPlaceholder: true,
  },
  {
    id: 'training-hiit',
    title: 'HIIT Sessions',
    description: 'Dynamic high-intensity interval routines built for active athletic conditioning.',
    category: 'training-sessions',
    categoryLabel: 'HIIT SESSIONS',
    imageUrl: GALLERY_MEDIA.hiitSession,
    altText: 'Illustrative preview of high-intensity interval training sessions',
    uploadDate: '2025-02-07',
    published: true,
    displayOrder: 7,
    isPlaceholder: true,
  },
];

export const VIDEO_GALLERY_ITEMS: GalleryVideoItem[] = [
  {
    id: 'video-gym-tour',
    title: "Inside Gold's Gym Dhanbad — Walkthrough",
    description:
      'A complete look across the workout floor, training zones, and available club amenities.',
    category: 'Gym Tour',
    thumbnailUrl: GALLERY_MEDIA.entrance,
    thumbnailAlt: "Preview thumbnail for Gold's Gym Dhanbad walkthrough video",
    videoUrl: null,
    videoType: 'youtube',
    duration: 'Coming Soon',
    uploadDate: '2025-02-01',
    published: true,
    displayOrder: 1,
    isPlaceholder: true,
  },
  {
    id: 'video-workout-sessions',
    title: 'Strength & Conditioning Floor Highlights',
    description:
      'Focused resistance routines, free-weight progressions, and daily workout momentum.',
    category: 'Workout Sessions',
    thumbnailUrl: GALLERY_MEDIA.heroAthlete,
    thumbnailAlt: 'Preview thumbnail for strength and conditioning workout sessions video',
    videoUrl: null,
    videoType: 'youtube',
    duration: 'Coming Soon',
    uploadDate: '2025-02-02',
    published: true,
    displayOrder: 2,
    isPlaceholder: true,
  },
  {
    id: 'video-fitness-activities',
    title: 'Group Fitness, Yoga & Zumba Energy',
    description:
      'Active group fitness moments across mobility, dance cardio, and conditioning classes.',
    category: 'Fitness Activities',
    thumbnailUrl: GALLERY_MEDIA.zumbaSession,
    thumbnailAlt: 'Preview thumbnail for group fitness activities video',
    videoUrl: null,
    videoType: 'youtube',
    duration: 'Coming Soon',
    uploadDate: '2025-02-03',
    published: true,
    displayOrder: 3,
    isPlaceholder: true,
  },
  {
    id: 'video-training-sessions',
    title: 'Personal Training & Guided Conditioning',
    description:
      'How structured coaching and consistent technique support long-term fitness habits.',
    category: 'Training Videos',
    thumbnailUrl: GALLERY_MEDIA.personalTraining,
    thumbnailAlt: 'Preview thumbnail for personal training video',
    videoUrl: null,
    videoType: 'mp4',
    duration: 'Coming Soon',
    uploadDate: '2025-02-04',
    published: true,
    displayOrder: 4,
    isPlaceholder: true,
  },
  {
    id: 'video-club-promo',
    title: "Gold's Gym Dhanbad — Brand Showcase",
    description:
      'Official promotional showcase celebrating strength, energy, and fitness in Dhanbad.',
    category: 'Gym Promotional Videos',
    thumbnailUrl: GALLERY_MEDIA.workoutFloor,
    thumbnailAlt: "Preview thumbnail for Gold's Gym Dhanbad promotional video",
    videoUrl: null,
    videoType: 'youtube',
    duration: 'Coming Soon',
    uploadDate: '2025-02-05',
    published: true,
    displayOrder: 5,
    isPlaceholder: true,
  },
];

export function getPublishedPhotos(items: GalleryPhotoItem[]): GalleryPhotoItem[] {
  return [...items]
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getPublishedVideos(items: GalleryVideoItem[]): GalleryVideoItem[] {
  return [...items]
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function toLightboxItems(items: GalleryPhotoItem[]): LightboxImageItem[] {
  return items.map((item) => ({
    id: item.id,
    title: item.title,
    description: item.description,
    categoryLabel: item.categoryLabel,
    imageUrl: item.imageUrl,
    altText: item.altText,
    isPlaceholder: item.isPlaceholder,
  }));
}

export function extractYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
    }
    if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/embed/')) {
        const id = parsed.pathname.replace('/embed/', '').split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
      }
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
    }
    return null;
  } catch {
    return null;
  }
}
