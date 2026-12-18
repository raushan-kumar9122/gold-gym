export const BUSINESS_INFO = {
  brandName: "Gold's Gym Dhanbad",
  shortName: "GOLD'S GYM DHANBAD",
  address:
    '3rd Floor, Ozone Plaza, Jharia Road, Bank More, Shastri Nagar, Dhanbad, Jharkhand, India – 826007.',
  mapSearchQuery: "Gold's Gym, Ozone Plaza, Bank More, Dhanbad, Jharkhand 826007",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Gold%27s+Gym+Ozone+Plaza+Bank+More+Dhanbad+Jharkhand+826007",
  phones: [
    { display: '+91 92346 66007', href: 'tel:+919234666007' },
    { display: '+91 77177 66430', href: 'tel:+917717766430' },
  ],
  primaryPhoneDisplay: '+91 92346 66007',
  primaryPhoneHref: 'tel:+919234666007',
  email: 'goldsgymdhanbad@gmail.com',
  whatsappNumber: '919234666007',
  whatsappDefaultMessage:
    "Hello Gold's Gym Dhanbad, I am interested in your gym membership. Please share the available membership plans and details.",
  hours: [
    { days: 'Monday to Saturday', time: '6:00 AM – 9:00 PM' },
    { days: 'Sunday', time: '9:00 AM – 8:00 PM' },
  ],
} as const;

export function buildWhatsAppUrl(customMessage?: string): string {
  const message = customMessage ?? BUSINESS_INFO.whatsappDefaultMessage;
  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Editable backend endpoint for membership enquiries.
 * Set to a valid HTTPS API endpoint once backend integration is configured.
 * When null, the enquiry form explicitly notifies visitors that backend storage
 * is not connected yet and provides direct WhatsApp / Call options instead.
 */
export const ENQUIRY_API_ENDPOINT: string | null = null;

export const HOMEPAGE_MEDIA = {
  heroAthlete: '/src/assets/images/hero_athlete_training_1796797064944.jpg',
  aboutInterior: '/src/assets/images/about_gym_interior_1796797064368.jpg',
  personalTraining: '/src/assets/images/service_personal_training_1796797065292.jpg',
  strengthTraining: '/src/assets/images/service_strength_weights_1796797066054.jpg',
  groupFitness: '/src/assets/images/service_group_hiit_1796797067237.jpg',
  yogaWellness: '/src/assets/images/service_yoga_wellness_1796797068594.jpg',
} as const;

export interface HighlightItem {
  id: string;
  title: string;
  label: string;
  description: string;
  icon: 'star' | 'dumbbell' | 'award' | 'calendar';
}

export const TRUST_HIGHLIGHTS: HighlightItem[] = [
  {
    id: 'rating',
    title: '4.2/5',
    label: 'GOOGLE RATING',
    description: 'Rated by gym visitors.',
    icon: 'star',
  },
  {
    id: 'facilities',
    title: 'PREMIUM',
    label: 'FITNESS FACILITIES',
    description: 'A dedicated fitness environment.',
    icon: 'dumbbell',
  },
  {
    id: 'guidance',
    title: 'EXPERT',
    label: 'FITNESS GUIDANCE',
    description: 'Training support for your goals.',
    icon: 'award',
  },
  {
    id: 'routine',
    title: '7 DAYS',
    label: 'FITNESS ROUTINE',
    description: 'Flexible weekly gym timings.',
    icon: 'calendar',
  },
];

export const ABOUT_FEATURES: string[] = [
  'Modern Workout Environment',
  'Personal Training Options',
  'Group Fitness Activities',
  'Strength & Conditioning',
  'Fitness and Wellness Facilities',
];

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  image?: string;
  imageAlt: string;
  visualVariant?: 'zumba' | 'hiit';
  icon: 'user-check' | 'dumbbell' | 'users' | 'sparkles' | 'music' | 'flame';
  /** Editable visibility flag so club management can toggle services once confirmed */
  enabled: boolean;
}

export const FITNESS_SERVICES: ServiceItem[] = [
  {
    id: 'personal-training',
    title: 'PERSONAL TRAINING',
    description:
      'Get personalized workout guidance and training support to work towards your individual fitness goals.',
    ctaLabel: 'EXPLORE SERVICE',
    image: HOMEPAGE_MEDIA.personalTraining,
    imageAlt: 'Personal fitness trainer coaching a gym member during strength training',
    icon: 'user-check',
    enabled: true,
  },
  {
    id: 'strength-training',
    title: 'STRENGTH TRAINING',
    description:
      'Focus on building strength, developing endurance and improving overall physical performance.',
    ctaLabel: 'EXPLORE SERVICE',
    image: HOMEPAGE_MEDIA.strengthTraining,
    imageAlt: 'Athlete lifting heavy Olympic barbell weights in the strength zone',
    icon: 'dumbbell',
    enabled: true,
  },
  {
    id: 'group-fitness',
    title: 'GROUP FITNESS',
    description:
      'Enjoy energetic group workout sessions in a motivating fitness environment.',
    ctaLabel: 'EXPLORE SERVICE',
    image: HOMEPAGE_MEDIA.groupFitness,
    imageAlt: 'Members participating in an energetic group fitness training session',
    icon: 'users',
    enabled: true,
  },
  {
    id: 'yoga-wellness',
    title: 'YOGA & WELLNESS',
    description:
      'Work on flexibility, balance, mobility and overall wellness.',
    ctaLabel: 'EXPLORE SERVICE',
    image: HOMEPAGE_MEDIA.yogaWellness,
    imageAlt: 'Guided yoga and mobility session inside a modern studio',
    icon: 'sparkles',
    enabled: true,
  },
  {
    id: 'zumba-dance',
    title: 'ZUMBA & DANCE FITNESS',
    description:
      'Make fitness enjoyable through energetic dance-based workout sessions.',
    ctaLabel: 'EXPLORE SERVICE',
    imageAlt: 'Energetic Zumba and dance fitness workout program',
    visualVariant: 'zumba',
    icon: 'music',
    enabled: true,
  },
  {
    id: 'hiit-training',
    title: 'HIIT TRAINING',
    description:
      'Experience dynamic workout sessions designed around intensity and active movement.',
    ctaLabel: 'EXPLORE SERVICE',
    imageAlt: 'High-intensity interval training athletic conditioning program',
    visualVariant: 'hiit',
    icon: 'flame',
    enabled: true,
  },
];

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  icon: 'dumbbell' | 'shield' | 'target' | 'users' | 'building' | 'heart';
}

export const WHY_CHOOSE_ITEMS: WhyChooseItem[] = [
  {
    id: 'modern-equipment',
    title: 'MODERN EQUIPMENT',
    description:
      'Train in a fitness environment featuring workout equipment for different exercise routines.',
    icon: 'dumbbell',
  },
  {
    id: 'professional-training',
    title: 'PROFESSIONAL TRAINING',
    description:
      'Access fitness guidance to support your exercise journey.',
    icon: 'shield',
  },
  {
    id: 'personal-attention',
    title: 'PERSONAL ATTENTION',
    description:
      'Explore training options that align with your individual fitness objectives.',
    icon: 'target',
  },
  {
    id: 'group-fitness',
    title: 'GROUP FITNESS',
    description:
      'Stay motivated through engaging group fitness activities.',
    icon: 'users',
  },
  {
    id: 'premium-facilities',
    title: 'PREMIUM FACILITIES',
    description:
      'Enjoy the available workout facilities and additional amenities.',
    icon: 'building',
  },
  {
    id: 'fitness-community',
    title: 'FITNESS COMMUNITY',
    description:
      'Be part of an energetic environment that encourages active and healthy lifestyles.',
    icon: 'heart',
  },
];

/**
 * Editable promotional video configuration.
 * Supply an official gym video URL when ready to replace the placeholder.
 */
export const PROMO_VIDEO_CONFIG: {
  videoUrl: string | null;
  posterImage: string;
  posterAlt: string;
} = {
  videoUrl: null,
  posterImage: HOMEPAGE_MEDIA.aboutInterior,
  posterAlt: "Gold's Gym Dhanbad training floor and modern fitness environment",
};

export interface MembershipPlan {
  id: string;
  name: string;
  /** Indicative price figure — editable here before live launch */
  indicativePrice: string;
  billingNote: string;
  description: string;
  ctaLabel: string;
  featured: boolean;
  highlightLabel?: string;
}

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'annual',
    name: 'ANNUAL MEMBERSHIP',
    indicativePrice: '₹28,524',
    billingNote: 'Indicative annual figure',
    description: 'Explore annual gym membership options.',
    ctaLabel: 'ENQUIRE NOW',
    featured: false,
  },
  {
    id: 'promotional-annual',
    name: 'PROMOTIONAL ANNUAL MEMBERSHIP',
    indicativePrice: '₹21,500',
    billingNote: 'Indicative promotional figure',
    description: 'Ask our team about current promotional availability.',
    ctaLabel: 'CLAIM YOUR OFFER',
    featured: true,
    highlightLabel: 'PROMOTIONAL OFFER ENQUIRY',
  },
  {
    id: 'couple',
    name: 'COUPLE MEMBERSHIP',
    indicativePrice: '₹36,000',
    billingNote: 'Indicative dual-member figure',
    description: 'Explore membership options for two people.',
    ctaLabel: 'ENQUIRE NOW',
    featured: false,
  },
];

export const PRICING_DISCLAIMER =
  'Membership prices and promotional offers are subject to confirmation. Please contact the gym for the latest details.';

export interface MemberTestimonial {
  id: string;
  name: string;
  photo: string;
  review: string;
  rating: number;
  googleReviewUrl?: string;
}

/**
 * Intentionally empty until verified member reviews are provided by Gold's Gym Dhanbad.
 * Do not add fictional member names, photos, or reviews.
 */
export const MEMBER_TESTIMONIALS: MemberTestimonial[] = [];

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  src: string;
  alt: string;
  /** Flag indicating temporary illustrative photography ready to be swapped with club photos */
  isReplaceablePreview: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gym-interior',
    title: 'Gym Interior',
    category: 'Training Floor',
    src: HOMEPAGE_MEDIA.aboutInterior,
    alt: "Modern fitness club interior at Gold's Gym Dhanbad",
    isReplaceablePreview: true,
  },
  {
    id: 'workout-equipment',
    title: 'Workout Equipment',
    category: 'Strength Zone',
    src: HOMEPAGE_MEDIA.strengthTraining,
    alt: 'Heavy Olympic barbells and strength equipment',
    isReplaceablePreview: true,
  },
  {
    id: 'strength-training',
    title: 'Strength Training',
    category: 'Performance',
    src: HOMEPAGE_MEDIA.heroAthlete,
    alt: 'Focused barbell strength training session',
    isReplaceablePreview: true,
  },
  {
    id: 'cardio-area',
    title: 'Cardio Area',
    category: 'Guided Training',
    src: HOMEPAGE_MEDIA.personalTraining,
    alt: 'Active training and conditioning floor with coaching support',
    isReplaceablePreview: true,
  },
  {
    id: 'group-fitness',
    title: 'Group Fitness',
    category: 'Community Sessions',
    src: HOMEPAGE_MEDIA.groupFitness,
    alt: 'High-energy group workout with battle ropes and kettlebells',
    isReplaceablePreview: true,
  },
  {
    id: 'fitness-activities',
    title: 'Fitness Activities',
    category: 'Mobility & Wellness',
    src: HOMEPAGE_MEDIA.yogaWellness,
    alt: 'Yoga, flexibility, and wellness studio training session',
    isReplaceablePreview: true,
  },
];
