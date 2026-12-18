export const CONTACT_SEO = {
  title: "Contact Gold's Gym Dhanbad | Gym Membership & Fitness Enquiry",
  description:
    "Contact Gold's Gym Dhanbad for gym membership, personal training and fitness enquiries. Visit us at Ozone Plaza, Bank More, Dhanbad.",
} as const;

export const CONTACT_MEDIA = {
  heroReception: '/src/assets/images/contact_gym_reception_hero_1796799425426.jpg',
  quickCtaBackdrop: '/src/assets/images/about_gym_interior_1796797064368.jpg',
} as const;

/**
 * Editable backend endpoint for Contact Us enquiries.
 * Configure with a verified HTTPS API route when backend persistence is connected.
 * When null, the form validates inputs cleanly and honestly notifies the visitor that
 * backend configuration is required while offering direct WhatsApp and Call handoffs.
 */
export const CONTACT_ENQUIRY_API_ENDPOINT: string | null = null;

export const CONTACT_LOCATION = {
  brandName: "Gold's Gym Dhanbad",
  shortAddress: '3rd Floor, Ozone Plaza, Bank More, Dhanbad',
  fullAddress:
    '3rd Floor, Ozone Plaza, Jharia Road, Bank More, Shastri Nagar, Dhanbad, Jharkhand, India – 826007',
  mapSearchQuery: "Gold's Gym Dhanbad, Ozone Plaza, Bank More, Dhanbad, Jharkhand",
  googleMapsDirectionsUrl:
    "https://www.google.com/maps/search/?api=1&query=Gold%27s+Gym+Dhanbad%2C+Ozone+Plaza%2C+Bank+More%2C+Dhanbad%2C+Jharkhand",
  phones: [
    { display: '+91 92346 66007', href: 'tel:+919234666007' },
    { display: '+91 77177 66430', href: 'tel:+917717766430' },
  ],
  primaryPhoneDisplay: '+91 92346 66007',
  primaryPhoneHref: 'tel:+919234666007',
  email: 'goldsgymdhanbad@gmail.com',
  whatsappDirectUrl: 'https://wa.me/919234666007',
  hours: [
    { days: 'Monday – Saturday', time: '6:00 AM – 9:00 PM' },
    { days: 'Sunday', time: '9:00 AM – 8:00 PM' },
  ],
} as const;

export const CONTACT_WHATSAPP_DEFAULT_MESSAGE =
  "Hello Gold's Gym Dhanbad, I would like to enquire about gym membership and fitness programs.";

export const CONTACT_INTEREST_OPTIONS = [
  'Gym Membership',
  'Personal Training',
  'Weight Loss Program',
  'Strength Training',
  'Cardio Training',
  'Group Fitness Classes',
  'General Enquiry',
] as const;

export type ContactInterestOption = (typeof CONTACT_INTEREST_OPTIONS)[number];

export interface ContactFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CONTACT_FAQS: ContactFaqItem[] = [
  {
    id: 'location',
    question: "Where is Gold's Gym Dhanbad located?",
    answer:
      "Gold's Gym Dhanbad is located at 3rd Floor, Ozone Plaza, Jharia Road, Bank More, Shastri Nagar, Dhanbad, Jharkhand, India – 826007. You can use the Google Map section above to get direct turn-by-turn directions.",
  },
  {
    id: 'opening-hours',
    question: "What are the opening hours of Gold's Gym Dhanbad?",
    answer:
      'We are open 7 days a week: Monday to Saturday from 6:00 AM to 9:00 PM, and Sunday from 9:00 AM to 8:00 PM.',
  },
  {
    id: 'membership-enquiry',
    question: 'How can I enquire about membership plans and current offers?',
    answer:
      'You can call us directly at +91 92346 66007 or +91 77177 66430, message our team on WhatsApp, submit your details through the enquiry form on this page, or visit our reception desk at Ozone Plaza, Bank More for the latest plan options and confirmation.',
  },
  {
    id: 'programs-available',
    question: 'What fitness programs and training options can I enquire about?',
    answer:
      "You can enquire about Gym Membership, Personal Training, Strength Training, Cardio Training, Weight Loss Programs, and Group Fitness Classes including Yoga, Zumba, and HIIT at Gold's Gym Dhanbad.",
  },
  {
    id: 'gym-visit',
    question: 'Can I visit the gym before joining?',
    answer:
      'Yes. You are welcome to visit Gold’s Gym Dhanbad during our opening hours to explore the workout environment and speak with our team in person. You can also mention your preferred visit date in the enquiry form above.',
  },
];
