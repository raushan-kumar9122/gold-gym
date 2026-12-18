import { HOMEPAGE_MEDIA, type MemberTestimonial } from './homepageData';

export const ABOUT_SEO = {
  title: "About Gold's Gym Dhanbad | Our Story, Fitness & Philosophy",
  description:
    "Discover Gold's Gym Dhanbad, your destination for fitness, strength training, personal training and a motivating workout environment at Bank More, Dhanbad.",
} as const;

export const ABOUT_MEDIA = {
  heroAthlete: '/src/assets/images/about_hero_athlete_1796797557167.jpg',
  gymInterior: HOMEPAGE_MEDIA.aboutInterior,
  strengthWeights: HOMEPAGE_MEDIA.strengthTraining,
  personalTraining: HOMEPAGE_MEDIA.personalTraining,
  groupFitness: HOMEPAGE_MEDIA.groupFitness,
  yogaWellness: HOMEPAGE_MEDIA.yogaWellness,
  ctaAthlete: HOMEPAGE_MEDIA.heroAthlete,
  steamRoom: '/src/assets/images/facility_steam_room_1796797555452.jpg',
  showers: '/src/assets/images/facility_luxury_showers_1796797556906.jpg',
} as const;

export const WHO_WE_ARE_HIGHLIGHTS: string[] = [
  'Modern Workout Environment',
  'Personal Training Options',
  'Group Fitness Activities',
  'Strength & Conditioning',
  'Fitness and Wellness Facilities',
];

export interface PhilosophyPillar {
  id: string;
  title: string;
  description: string;
  icon: 'dumbbell' | 'flame' | 'shield' | 'heart';
}

export const PHILOSOPHY_PILLARS: PhilosophyPillar[] = [
  {
    id: 'strength',
    title: 'STRENGTH',
    description: 'Build physical strength and work towards better fitness.',
    icon: 'dumbbell',
  },
  {
    id: 'discipline',
    title: 'DISCIPLINE',
    description: 'Develop consistency and dedication towards your workout routine.',
    icon: 'flame',
  },
  {
    id: 'confidence',
    title: 'CONFIDENCE',
    description: 'Build confidence through regular fitness activities and personal progress.',
    icon: 'shield',
  },
  {
    id: 'lifestyle',
    title: 'LIFESTYLE',
    description: 'Make fitness and active living part of your everyday life.',
    icon: 'heart',
  },
];

export const MISSION_VISION = {
  mission: {
    heading: 'OUR MISSION',
    content:
      'To encourage individuals to adopt active lifestyles by providing a motivating fitness environment, workout facilities and training opportunities that support their personal fitness goals.',
  },
  vision: {
    heading: 'OUR VISION',
    content:
      'To be a trusted fitness destination in Dhanbad where people feel motivated to build strength, develop healthy habits and pursue their fitness journeys with confidence.',
  },
} as const;

export interface FacilityItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Editable administrator visibility flag */
  enabled: boolean;
  /** Marks facilities whose operational availability should be confirmed at the desk */
  subjectToAvailability?: boolean;
}

export const ABOUT_FACILITIES: FacilityItem[] = [
  {
    id: 'workout-floor',
    title: 'WORKOUT FLOOR',
    description: 'A dedicated space for your regular fitness and workout activities.',
    image: ABOUT_MEDIA.gymInterior,
    imageAlt: "Dedicated gym workout floor at Gold's Gym Dhanbad",
    enabled: true,
  },
  {
    id: 'modern-equipment',
    title: 'MODERN GYM EQUIPMENT',
    description: 'Workout equipment designed to support different exercise routines.',
    image: ABOUT_MEDIA.strengthWeights,
    imageAlt: 'Modern strength training barbells and free weight equipment',
    enabled: true,
  },
  {
    id: 'personal-training',
    title: 'PERSONAL TRAINING',
    description: 'Personal training options to support individual fitness goals.',
    image: ABOUT_MEDIA.personalTraining,
    imageAlt: 'One-on-one personal fitness coaching session',
    enabled: true,
  },
  {
    id: 'group-fitness',
    title: 'GROUP FITNESS',
    description: 'Participate in engaging group fitness activities.',
    image: ABOUT_MEDIA.groupFitness,
    imageAlt: 'Energetic group fitness conditioning activity',
    enabled: true,
  },
  {
    id: 'steam-room',
    title: 'STEAM ROOM',
    description: 'Relaxation and recovery facilities, subject to availability.',
    image: ABOUT_MEDIA.steamRoom,
    imageAlt: 'Modern dark stone steam and wellness recovery room',
    enabled: true,
    subjectToAvailability: true,
  },
  {
    id: 'showers',
    title: 'SHOWERS',
    description: 'Convenient shower facilities for gym members, subject to availability.',
    image: ABOUT_MEDIA.showers,
    imageAlt: 'Clean modern fitness club shower suite',
    enabled: true,
    subjectToAvailability: true,
  },
];

export interface AboutWhyItem {
  id: string;
  title: string;
  description: string;
  icon: 'sparkles' | 'dumbbell' | 'user-check' | 'users' | 'building' | 'map-pin';
}

export const ABOUT_WHY_CHOOSE_ITEMS: AboutWhyItem[] = [
  {
    id: 'premium-environment',
    title: 'PREMIUM FITNESS ENVIRONMENT',
    description: 'A dedicated environment to focus on your fitness routine.',
    icon: 'sparkles',
  },
  {
    id: 'modern-workout-equipment',
    title: 'MODERN WORKOUT EQUIPMENT',
    description: 'Explore equipment for different workout requirements.',
    icon: 'dumbbell',
  },
  {
    id: 'personal-training-options',
    title: 'PERSONAL TRAINING OPTIONS',
    description: 'Find training options suited to your fitness objectives.',
    icon: 'user-check',
  },
  {
    id: 'group-fitness-activities',
    title: 'GROUP FITNESS ACTIVITIES',
    description: 'Stay motivated through group workout experiences.',
    icon: 'users',
  },
  {
    id: 'fitness-wellness-facilities',
    title: 'FITNESS AND WELLNESS FACILITIES',
    description: 'Explore available amenities and fitness facilities.',
    icon: 'building',
  },
  {
    id: 'convenient-location',
    title: 'CONVENIENT LOCATION',
    description: 'Visit us at Ozone Plaza, Bank More, Dhanbad.',
    icon: 'map-pin',
  },
];

export interface EnvironmentGalleryItem {
  id: string;
  title: string;
  category: string;
  src: string;
  alt: string;
  isReplaceablePreview: boolean;
}

export const ENVIRONMENT_GALLERY_ITEMS: EnvironmentGalleryItem[] = [
  {
    id: 'env-interior',
    title: 'Gym Interior',
    category: 'Main Club Floor',
    src: ABOUT_MEDIA.gymInterior,
    alt: "Spacious dark-and-gold gym interior at Gold's Gym Dhanbad",
    isReplaceablePreview: true,
  },
  {
    id: 'env-strength',
    title: 'Strength Training Area',
    category: 'Free Weights & Racks',
    src: ABOUT_MEDIA.ctaAthlete,
    alt: 'Strength training platform with barbell rack',
    isReplaceablePreview: true,
  },
  {
    id: 'env-equipment',
    title: 'Workout Equipment',
    category: 'Performance Gear',
    src: ABOUT_MEDIA.strengthWeights,
    alt: 'Olympic barbell and strength training equipment',
    isReplaceablePreview: true,
  },
  {
    id: 'env-cardio',
    title: 'Cardio Section',
    category: 'Conditioning & Coaching',
    src: ABOUT_MEDIA.heroAthlete,
    alt: 'Dedicated training zone with cardio and dumbbell racks',
    isReplaceablePreview: true,
  },
  {
    id: 'env-group',
    title: 'Group Fitness Activities',
    category: 'Team Energy',
    src: ABOUT_MEDIA.groupFitness,
    alt: 'Group workout session with battle ropes and kettlebells',
    isReplaceablePreview: true,
  },
  {
    id: 'env-sessions',
    title: 'Fitness Sessions',
    category: 'Mobility & Guidance',
    src: ABOUT_MEDIA.yogaWellness,
    alt: 'Structured group yoga and wellness session',
    isReplaceablePreview: true,
  },
];

export interface TrainingProgramItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  imageAlt: string;
  visualVariant?: 'zumba' | 'hiit';
  enabled: boolean;
}

export const ABOUT_TRAINING_PROGRAMS: TrainingProgramItem[] = [
  {
    id: 'prog-personal',
    title: 'Personal Training',
    description:
      'Individualized coaching support tailored to your personal fitness objectives and pace.',
    image: ABOUT_MEDIA.personalTraining,
    imageAlt: 'Personal training coaching session at Golds Gym Dhanbad',
    enabled: true,
  },
  {
    id: 'prog-strength',
    title: 'Strength Training',
    description:
      'Focused resistance and barbell training to build functional strength and endurance.',
    image: ABOUT_MEDIA.strengthWeights,
    imageAlt: 'Strength training with Olympic barbell weights',
    enabled: true,
  },
  {
    id: 'prog-group',
    title: 'Group Fitness',
    description:
      'High-energy collective sessions that keep motivation and consistency strong.',
    image: ABOUT_MEDIA.groupFitness,
    imageAlt: 'Group fitness workout class',
    enabled: true,
  },
  {
    id: 'prog-yoga',
    title: 'Yoga',
    description:
      'Mindful movement focused on flexibility, posture, balance, and recovery.',
    image: ABOUT_MEDIA.yogaWellness,
    imageAlt: 'Guided yoga and wellness practice',
    enabled: true,
  },
  {
    id: 'prog-zumba',
    title: 'Zumba',
    description:
      'Rhythm-driven dance fitness sessions designed to make cardio engaging and energizing.',
    imageAlt: 'Zumba dance fitness workout experience',
    visualVariant: 'zumba',
    enabled: true,
  },
  {
    id: 'prog-hiit',
    title: 'HIIT Training',
    description:
      'Dynamic interval conditioning sessions built around active movement and athletic stamina.',
    imageAlt: 'High-intensity interval training conditioning program',
    visualVariant: 'hiit',
    enabled: true,
  },
];

/**
 * Intentionally empty until verified member reviews are provided by Gold's Gym Dhanbad.
 */
export const ABOUT_MEMBER_EXPERIENCES: MemberTestimonial[] = [];
