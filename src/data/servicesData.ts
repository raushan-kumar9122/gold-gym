import { ABOUT_MEDIA } from './aboutData';
import { BUSINESS_INFO, HOMEPAGE_MEDIA, buildWhatsAppUrl } from './homepageData';

export const SERVICES_SEO = {
  title: "Fitness Services in Dhanbad | Gold's Gym Dhanbad",
  description:
    "Explore fitness services at Gold's Gym Dhanbad, including personal training, strength training, group fitness, yoga, Zumba, HIIT and gym facilities.",
} as const;

export const SERVICES_WHATSAPP_DEFAULT_MESSAGE =
  "Hello Gold's Gym Dhanbad, I am interested in your fitness services. Please share the available services and details.";

export function buildServiceWhatsAppUrl(serviceName?: string): string {
  if (!serviceName) {
    return buildWhatsAppUrl(SERVICES_WHATSAPP_DEFAULT_MESSAGE);
  }
  return buildWhatsAppUrl(
    `Hello Gold's Gym Dhanbad, I am interested in ${serviceName}. Please share the available details and schedules.`,
  );
}

/**
 * Editable backend endpoint for service enquiries.
 * Set to a valid HTTPS endpoint once backend persistence is connected.
 * When null, the form validates inputs and transparently indicates that backend
 * configuration is required rather than simulating a saved submission.
 */
export const SERVICE_ENQUIRY_API_ENDPOINT: string | null = null;

export const SERVICES_MEDIA = {
  heroAthlete: '/src/assets/images/services_hero_athlete_1796798476219.jpg',
  gymInterior: HOMEPAGE_MEDIA.aboutInterior,
  personalTraining: HOMEPAGE_MEDIA.personalTraining,
  strengthTraining: HOMEPAGE_MEDIA.strengthTraining,
  cardioTraining: '/src/assets/images/service_cardio_zone_1796798476769.jpg',
  groupFitness: HOMEPAGE_MEDIA.groupFitness,
  yogaWellness: HOMEPAGE_MEDIA.yogaWellness,
  zumbaDance: '/src/assets/images/service_zumba_dance_1796798477533.jpg',
  hiitTraining: '/src/assets/images/service_hiit_athlete_1796798478657.jpg',
  steamRoom: ABOUT_MEDIA.steamRoom,
  showers: ABOUT_MEDIA.showers,
  ctaBackdrop: HOMEPAGE_MEDIA.heroAthlete,
} as const;

export type ServiceOptionName =
  | 'Personal Training'
  | 'Strength Training'
  | 'Cardio Training'
  | 'Group Fitness'
  | 'Yoga & Wellness'
  | 'Zumba & Dance Fitness'
  | 'HIIT Training'
  | 'Other';

export const SERVICE_DROPDOWN_OPTIONS: ServiceOptionName[] = [
  'Personal Training',
  'Strength Training',
  'Cardio Training',
  'Group Fitness',
  'Yoga & Wellness',
  'Zumba & Dance Fitness',
  'HIIT Training',
  'Other',
];

export interface DetailedServiceConfig {
  id: string;
  number: string;
  name: string;
  optionValue: ServiceOptionName;
  headline: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  ctaLabel: string;
  /** Editable visibility toggle */
  enabled: boolean;
}

export const DETAILED_SERVICES: Record<string, DetailedServiceConfig> = {
  personalTraining: {
    id: 'service-personal-training',
    number: '01',
    name: 'PERSONAL TRAINING',
    optionValue: 'Personal Training',
    headline: 'YOUR GOALS. YOUR PLAN. YOUR FITNESS JOURNEY.',
    description:
      'Personal training offers a more individualized workout experience. Get guidance and workout support based on your personal fitness objectives.',
    highlights: [
      'Individual workout guidance.',
      'Personalized fitness support.',
      'Exercise technique guidance.',
      'Goal-focused training.',
      'Workout routine assistance.',
    ],
    image: SERVICES_MEDIA.personalTraining,
    imageAlt: 'Professional fitness trainer guiding a gym member during strength training',
    ctaLabel: 'ENQUIRE ABOUT PERSONAL TRAINING',
    enabled: true,
  },
  strengthTraining: {
    id: 'service-strength-training',
    number: '02',
    name: 'STRENGTH TRAINING',
    optionValue: 'Strength Training',
    headline: 'BUILD STRENGTH. DEVELOP CONFIDENCE.',
    description:
      'Explore strength training workouts designed to help you work on physical strength, muscular endurance and overall fitness.',
    highlights: [
      'Weight training.',
      'Resistance exercises.',
      'Strength development.',
      'Workout consistency.',
      'Exercise technique.',
    ],
    image: SERVICES_MEDIA.strengthTraining,
    imageAlt: "Athlete lifting Olympic weights at Gold's Gym Dhanbad",
    ctaLabel: 'EXPLORE STRENGTH TRAINING',
    enabled: true,
  },
  cardioTraining: {
    id: 'service-cardio-training',
    number: '03',
    name: 'CARDIO TRAINING',
    optionValue: 'Cardio Training',
    headline: 'MOVE MORE. FEEL STRONGER.',
    description:
      'Cardio workouts are an important part of an active fitness routine. Explore cardiovascular exercise options using available gym equipment.',
    highlights: [
      'Treadmill workouts.',
      'Cardio equipment.',
      'Endurance-focused exercises.',
      'Active workout routines.',
    ],
    image: SERVICES_MEDIA.cardioTraining,
    imageAlt: 'Modern gym cardio zone with treadmills and elliptical machines',
    ctaLabel: 'ENQUIRE NOW',
    enabled: true,
  },
  groupFitness: {
    id: 'service-group-fitness',
    number: '04',
    name: 'GROUP FITNESS',
    optionValue: 'Group Fitness',
    headline: 'ENERGY. MOTIVATION. TOGETHERNESS.',
    description:
      'Experience group workout activities in an energetic fitness environment. Enjoy movement, motivation and the shared experience of working out together.',
    highlights: [
      'Group workout sessions.',
      'Motivating environment.',
      'Fitness activities.',
      'Social workout experience.',
    ],
    image: SERVICES_MEDIA.groupFitness,
    imageAlt: 'Members working out together in a modern group fitness class',
    ctaLabel: 'EXPLORE GROUP FITNESS',
    enabled: true,
  },
  yogaWellness: {
    id: 'service-yoga-wellness',
    number: '05',
    name: 'YOGA & WELLNESS',
    optionValue: 'Yoga & Wellness',
    headline: 'FIND YOUR BALANCE. FOCUS ON WELLNESS.',
    description:
      'Explore yoga and wellness activities that focus on flexibility, movement, balance and relaxation.',
    highlights: [
      'Flexibility exercises.',
      'Balance and movement.',
      'Relaxation activities.',
      'Mindful fitness routines.',
    ],
    image: SERVICES_MEDIA.yogaWellness,
    imageAlt: 'Guided yoga and wellness mobility session in a modern dark studio',
    ctaLabel: 'ENQUIRE NOW',
    enabled: true,
  },
  zumbaDance: {
    id: 'service-zumba-dance',
    number: '06',
    name: 'ZUMBA & DANCE FITNESS',
    optionValue: 'Zumba & Dance Fitness',
    headline: 'DANCE. MOVE. ENJOY FITNESS.',
    description:
      'Make your workout experience energetic and enjoyable through dance-based fitness activities.',
    highlights: [
      'Dance-based workouts.',
      'Group participation.',
      'Energetic fitness activities.',
      'Active lifestyle.',
    ],
    image: SERVICES_MEDIA.zumbaDance,
    imageAlt: 'Energetic Zumba and dance fitness group workout class',
    ctaLabel: 'EXPLORE DANCE FITNESS',
    enabled: true,
  },
  hiitTraining: {
    id: 'service-hiit-training',
    number: '07',
    name: 'HIIT TRAINING',
    optionValue: 'HIIT Training',
    headline: 'PUSH YOUR LIMITS. CHALLENGE YOURSELF.',
    description:
      'High-Intensity Interval Training combines periods of intense exercise with recovery intervals. Explore dynamic workout sessions based on different fitness levels.',
    highlights: [
      'Interval-based workouts.',
      'Dynamic movements.',
      'Workout intensity options.',
      'Structured exercise sessions.',
    ],
    image: SERVICES_MEDIA.hiitTraining,
    imageAlt: 'Athlete performing high-intensity interval conditioning workout',
    ctaLabel: 'ENQUIRE NOW',
    enabled: true,
  },
};

export interface ServiceFacilityItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  icon: 'layout' | 'dumbbell' | 'user-check' | 'users' | 'wind' | 'droplets';
  /** Editable administrator toggle */
  enabled: boolean;
}

export const SERVICE_FACILITIES: ServiceFacilityItem[] = [
  {
    id: 'fac-workout-floor',
    title: 'WORKOUT FLOOR',
    description: 'A dedicated area for your regular workout routines.',
    image: SERVICES_MEDIA.gymInterior,
    imageAlt: "Dedicated workout floor at Gold's Gym Dhanbad",
    icon: 'layout',
    enabled: true,
  },
  {
    id: 'fac-modern-equipment',
    title: 'MODERN GYM EQUIPMENT',
    description: 'Equipment for different exercise and workout requirements.',
    image: SERVICES_MEDIA.strengthTraining,
    imageAlt: 'Modern strength and conditioning gym equipment',
    icon: 'dumbbell',
    enabled: true,
  },
  {
    id: 'fac-pt-space',
    title: 'PERSONAL TRAINING SPACE',
    description: 'An environment for individualized workout guidance.',
    image: SERVICES_MEDIA.personalTraining,
    imageAlt: 'Dedicated space for personal training guidance',
    icon: 'user-check',
    enabled: true,
  },
  {
    id: 'fac-group-space',
    title: 'GROUP FITNESS SPACE',
    description: 'A space for available group fitness activities.',
    image: SERVICES_MEDIA.groupFitness,
    imageAlt: 'Studio space for group fitness workouts',
    icon: 'users',
    enabled: true,
  },
  {
    id: 'fac-steam-room',
    title: 'STEAM ROOM',
    description: 'A relaxation facility, subject to current availability.',
    image: SERVICES_MEDIA.steamRoom,
    imageAlt: 'Relaxing steam room wellness facility',
    icon: 'wind',
    enabled: true,
  },
  {
    id: 'fac-showers',
    title: 'SHOWER FACILITIES',
    description: 'Convenient shower amenities, subject to current availability.',
    image: SERVICES_MEDIA.showers,
    imageAlt: 'Modern gym shower amenities',
    icon: 'droplets',
    enabled: true,
  },
];

export interface WhyChooseServiceBenefit {
  id: string;
  title: string;
  description: string;
  icon: 'grid' | 'award' | 'clock' | 'flame' | 'building' | 'users';
}

export const WHY_CHOOSE_SERVICES_BENEFITS: WhyChooseServiceBenefit[] = [
  {
    id: 'variety',
    title: 'VARIETY OF WORKOUT OPTIONS',
    description: 'Explore different fitness activities.',
    icon: 'grid',
  },
  {
    id: 'guidance',
    title: 'FITNESS GUIDANCE',
    description: 'Access training guidance where available.',
    icon: 'award',
  },
  {
    id: 'flexible',
    title: 'FLEXIBLE WORKOUT ROUTINES',
    description: 'Choose workout options that suit your schedule.',
    icon: 'clock',
  },
  {
    id: 'motivating',
    title: 'MOTIVATING ENVIRONMENT',
    description: 'Stay encouraged in an active fitness setting.',
    icon: 'flame',
  },
  {
    id: 'modern',
    title: 'MODERN FACILITIES',
    description: "Explore the gym's available workout facilities.",
    icon: 'building',
  },
  {
    id: 'community',
    title: 'FITNESS COMMUNITY',
    description: 'Be part of an active fitness environment.',
    icon: 'users',
  },
];

export const SERVICES_VIDEO_CONFIG: {
  videoUrl: string | null;
  posterImage: string;
  posterAlt: string;
} = {
  videoUrl: null,
  posterImage: SERVICES_MEDIA.cardioTraining,
  posterAlt: "Gold's Gym Dhanbad cardio and strength fitness environment",
};

export { BUSINESS_INFO };
