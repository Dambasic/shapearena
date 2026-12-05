export type GalleryCategory =
  | 'Main Gym'
  | 'Zumba & Group Fitness'
  | 'Workout Equipment'
  | 'Fitness Studio';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  alt: string;
  caption: string;
  aspect: 'landscape' | 'wide';
  /** Set to false once replaced with actual Shape Arena studio photographs */
  isPlaceholder: boolean;
}

export interface PlanDurationOption {
  label: '1 Month' | '3 Months' | '6 Months' | 'Annual Plan';
}

export interface FitnessPlan {
  id: string;
  name: 'Group Fitness Plan' | 'Gym Fitness Plan' | 'Premium Fitness Plan' | string;
  subtitle: string;
  badge?: string;
  isFeatured?: boolean;
  durations: PlanDurationOption['label'][];
  includedFeatures: string[];
  excludedFeatures?: string[];
  ctaLabel: string;
}

export interface CustomerReview {
  id: string;
  memberName: string;
  instagramHandle?: string;
  instagramPostUrl?: string;
  avatarUrl?: string;
  reviewText: string;
  programTag?: string;
  /** Set to false once replaced with verified member testimonials supplied by the club */
  isPlaceholder: boolean;
}

export interface VideoReview {
  id: string;
  memberName: string;
  instagramHandle: string;
  /** Official Instagram Reel or Video URL — clicking the cover photo redirects here */
  instagramVideoUrl: string;
  /** Cover photo shown on the video card */
  coverImageUrl: string;
  quote: string;
  programTag: string;
  durationLabel?: string;
  /** Set to false once replaced with actual member reel cover & Instagram URL */
  isPlaceholder: boolean;
}

export type HeroBackgroundPosition = 'center' | 'left' | 'right';

export interface FitnessFacility {
  id: string;
  number: string;
  name: string;
  description: string;
  category: 'Strength & Gym' | 'Dance & Group' | 'Mind & Core' | 'Coaching & Wellness';
  imageUrl: string;
  highlights: string[];
}

export interface AboutTimelineSection {
  founderName: string;
  founderRole: string;
  founderImageUrl: string;
  foundedYear: string;
  qualifications: string[];
  missionItems: { title: string; description: string }[];
  whyChoosePoints: string[];
}

export interface AchievementItem {
  id: string;
  title: string;
  year: string;
  caption: string;
  imageUrl: string;
  isPlaceholder: boolean;
}

export interface SiteConfig {
  brand: {
    name: string;
    shortName: string;
    positioning: string;
    tagline: string;
    highlightPill: string;
    /** Path or URL to the Shape Arena logo image */
    logoUrl: string;
  };
  media: {
    heroImageUrl: string;
    heroImageAlt: string;
    /** 0 to 100 percentage controlling black overlay opacity (opacity = darkness / 100) */
    heroBackgroundDarkness: number;
    /** Background image horizontal positioning */
    heroBackgroundPosition: HeroBackgroundPosition;
    coverImageUrl: string;
    coverImageAlt: string;
    coverImageIsPlaceholder: boolean;
  };
  contact: {
    /** Digits only with country code, e.g. '919876543210'. Update with the official Shape Arena WhatsApp number before launch. */
    whatsappNumber: string;
    whatsappDisplay: string;
    phoneDisplay: string;
    phoneHref: string;
    email: string;
    instagramHandle: string;
    instagramUrl: string;
    studioHours: string;
    isContactPlaceholder: boolean;
  };
  location: {
    studioName: string;
    addressLines: string[];
    landmarkNote: string;
    /** Paste the official Google Maps Embed iframe `src` URL here when ready */
    googleMapsEmbedUrl: string;
    /** Paste the official Google Maps share/directions URL here when ready */
    googleMapsDirectionsUrl: string;
    isLocationPlaceholder: boolean;
  };
  gallery: GalleryItem[];
  plans: FitnessPlan[];
  studioGuidelines: {
    title: string;
    description: string;
  }[];
  facilities: FitnessFacility[];
  about: AboutTimelineSection;
  achievements: AchievementItem[];
  videoReviews: VideoReview[];
  reviews: CustomerReview[];
  credit: {
    label: string;
    agencyName: string;
    agencyUrl: string;
  };
  admin: {
    passcode: string;
  };
}

import publishedOverrides from './publishedConfig.json';

export const defaultSiteConfig: SiteConfig = {
  brand: {
    name: "Shape Arena Women's Fitness Club",
    shortName: 'Shape Arena',
    positioning: 'For Women. By Women.',
    tagline: 'Stay Fit. Stay Healthy. Stay Happy.',
    highlightPill: 'ONE DESTINATION. MANY WAYS TO GET FIT.',
    logoUrl: '/images/shape-arena-logo.png',
  },
  media: {
    heroImageUrl: '/images/hero-studio.jpg',
    heroImageAlt:
      "Shape Arena Women's Fitness Club luxury black-and-gold studio interior with warm ambient lighting, mirrors, and strength equipment",
    heroBackgroundDarkness: 45,
    heroBackgroundPosition: 'center',
    coverImageUrl: '/images/cover-priority.jpg',
    coverImageAlt:
      'Black matte water bottle, soft-touch dumbbells, and workout mat inside a warm-lit women-only fitness studio',
    coverImageIsPlaceholder: true,
  },
  contact: {
    whatsappNumber: '917517741717',
    whatsappDisplay: '+91 75177 41717',
    phoneDisplay: '75177 41717',
    phoneHref: 'tel:+917517741717',
    email: '',
    instagramHandle: '@shapearena.womensclub',
    instagramUrl: 'https://www.instagram.com/',
    studioHours: 'Update official morning & evening batch timings in Admin',
    isContactPlaceholder: false,
  },
  location: {
    studioName: "Shape Arena – Women's Fitness Club",
    addressLines: ['19, Sant Nagar, Sector 4, Spine Road'],
    landmarkNote: '19, Sant Nagar, Sector 4, Spine Road — Women-only fitness & wellness club.',
    googleMapsEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3780.3184646843515!2d73.8456187!3d18.6496999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2c700245af34d%3A0x39473da582aabb98!2sShape%20Arena%20Women's%20Fitness%20club!5e0!3m2!1sen!2sin!4v1796444389500!5m2!1sen!2sin",
    googleMapsDirectionsUrl:
      'https://www.google.com/maps/search/?api=1&query=19+Sant+Nagar+Sector+4+Spine+Road+Shape+Arena',
    isLocationPlaceholder: false,
  },
  gallery: [
    {
      id: 'gallery-main-gym',
      title: 'Main Strength & Conditioning Floor',
      category: 'Main Gym',
      imageUrl: '/images/gallery-main-gym.jpg',
      alt: 'Luxury women-only main gym floor with strength machines, free weight racks, and warm lighting',
      caption: 'Replaceable studio preview — upload actual Shape Arena Main Gym photo via Admin',
      aspect: 'wide',
      isPlaceholder: true,
    },
    {
      id: 'gallery-zumba',
      title: 'Zumba & Group Fitness Studio',
      category: 'Zumba & Group Fitness',
      imageUrl: '/images/gallery-zumba.jpg',
      alt: 'Spacious wooden-floor Zumba and group fitness studio with full-length mirrors and warm gold lighting',
      caption: 'Replaceable studio preview — upload actual Shape Arena Zumba batch photo via Admin',
      aspect: 'landscape',
      isPlaceholder: true,
    },
    {
      id: 'gallery-equipment',
      title: 'Free Weights, Kettlebells & Mats',
      category: 'Workout Equipment',
      imageUrl: '/images/gallery-equipment.jpg',
      alt: 'Matte black dumbbells, warm brass kettlebells, rolled yoga mats, and toning bands',
      caption: 'Replaceable studio preview — upload actual Shape Arena equipment photo via Admin',
      aspect: 'landscape',
      isPlaceholder: true,
    },
    {
      id: 'gallery-studio',
      title: 'Yoga, Stepper & Mat Workout Zone',
      category: 'Fitness Studio',
      imageUrl: '/images/gallery-studio.jpg',
      alt: 'Serene women-only yoga and mat workout studio with warm wall sconces and indoor plants',
      caption: 'Replaceable studio preview — upload actual Shape Arena studio photo via Admin',
      aspect: 'wide',
      isPlaceholder: true,
    },
  ],
  plans: [
    {
      id: 'group-fitness',
      name: 'Group Fitness Plan',
      subtitle: 'Group Classes / Zumba Only',
      durations: ['1 Month', '3 Months', '6 Months', 'Annual Plan'],
      includedFeatures: [
        'Zumba, aerobics, stepper workouts, yoga, and mat workouts.',
        'Access to group classes at fixed timings selected by the member.',
        'Classes led by certified group fitness instructors.',
      ],
      excludedFeatures: ['Gym floor and strength equipment are excluded.'],
      ctaLabel: 'Enquire About This Plan',
    },
    {
      id: 'gym-fitness',
      name: 'Gym Fitness Plan',
      subtitle: 'Gym Workout Only',
      durations: ['1 Month', '3 Months', '6 Months', 'Annual Plan'],
      includedFeatures: [
        'Access to the main gym floor and free weights zone.',
        'Cardio access at designated timings with trainer guidance.',
        'General floor trainer assistance for safety and form guidance.',
      ],
      excludedFeatures: ['Zumba and group studio classes are excluded.'],
      ctaLabel: 'Enquire About This Plan',
    },
    {
      id: 'premium-fitness',
      name: 'Premium Fitness Plan',
      subtitle: 'Gym + Group Classes Pass',
      badge: 'Best Value',
      isFeatured: true,
      durations: ['1 Month', '3 Months', '6 Months', 'Annual Plan'],
      includedFeatures: [
        'Combined access to the gym floor and group classes.',
        'Includes Zumba, aerobics, stepper, yoga, and mat workouts.',
        'Cardio access at designated timings with trainer guidance.',
        'Priority group batch booking options.',
        'One complimentary personal training orientation session.',
        'One free monthly guest pass for a friend.',
      ],
      ctaLabel: 'Enquire About This Plan',
    },
  ],
  studioGuidelines: [
    {
      title: 'Registration & Allotment',
      description:
        'Memberships are non-refundable, non-transferable, and activated upon advance registration prior to batch allotment.',
    },
    {
      title: 'Batch Discipline',
      description:
        'Members follow their chosen group or gym batch timings to maintain studio comfort, floor discipline, and safety.',
    },
    {
      title: 'Studio Attire',
      description:
        'Clean indoor-only athletic shoes and appropriate workout attire are mandatory for floor and studio access.',
    },
    {
      title: 'Plan Extensions',
      description:
        'Membership freezes or extensions are available on 6-Month and Annual plans under valid medical emergency guidelines.',
    },
  ],
  facilities: [
    {
      id: 'premium-ladies-gym',
      number: '01',
      name: 'Premium Ladies Gym',
      description:
        'A dedicated workout space for women to improve strength, endurance and overall fitness.',
      category: 'Strength & Gym',
      imageUrl: '/images/gallery-main-gym.jpg',
      highlights: ['Women-only gym floor', 'Cardio & strength zones', 'Supportive coaching'],
    },
    {
      id: 'zumba',
      number: '02',
      name: 'Zumba',
      description:
        'Energetic, music-based workouts that make staying active fun and enjoyable.',
      category: 'Dance & Group',
      imageUrl: '/images/gallery-zumba.jpg',
      highlights: ['High-energy rhythms', 'Calorie-burning cardio', 'Certified instructors'],
    },
    {
      id: 'yoga',
      number: '03',
      name: 'Yoga',
      description:
        'Improve flexibility, balance, mobility and mind-body awareness through guided yoga sessions.',
      category: 'Mind & Core',
      imageUrl: '/images/gallery-studio.jpg',
      highlights: ['Mobility & posture', 'Breathwork & calm', 'Guided alignment'],
    },
    {
      id: 'dance-fitness',
      number: '04',
      name: 'Dance Fitness',
      description:
        'Enjoyable dance-based workouts combining music, movement and energy.',
      category: 'Dance & Group',
      imageUrl: '/images/facilities/dance-fitness.jpg',
      highlights: ['Upbeat choreography', 'Full-body stamina', 'All fitness levels'],
    },
    {
      id: 'group-workouts',
      number: '05',
      name: 'Group Workouts',
      description:
        'Train together in motivating group sessions that encourage consistency, teamwork and community spirit.',
      category: 'Dance & Group',
      imageUrl: '/images/facilities/group-workouts.jpg',
      highlights: ['Fixed batch energy', 'Aerobics & stepper', 'Community motivation'],
    },
    {
      id: 'functional-training',
      number: '06',
      name: 'Functional Training',
      description:
        'Improve everyday movement, coordination, balance and strength.',
      category: 'Strength & Gym',
      imageUrl: '/images/facilities/functional-training.jpg',
      highlights: ['Agility & stability', 'Real-world strength', 'Joint-friendly drills'],
    },
    {
      id: 'weight-training',
      number: '07',
      name: 'Weight Training',
      description:
        'Build muscular strength and improve overall physical fitness.',
      category: 'Strength & Gym',
      imageUrl: '/images/gallery-equipment.jpg',
      highlights: ['Free weights & racks', 'Toning & lean muscle', 'Form safety guidance'],
    },
    {
      id: 'personal-training',
      number: '08',
      name: 'Personal Training',
      description:
        'Receive individualised workout guidance based on your fitness goals.',
      category: 'Coaching & Wellness',
      imageUrl: '/images/facilities/personal-training.jpg',
      highlights: ['One-on-one attention', 'Goal-based programming', 'Technique refinement'],
    },
    {
      id: 'pilates',
      number: '09',
      name: 'Pilates',
      description:
        'Focus on core strength, posture, flexibility and controlled movement.',
      category: 'Mind & Core',
      imageUrl: '/images/facilities/pilates.jpg',
      highlights: ['Deep core activation', 'Spinal alignment', 'Low-impact control'],
    },
    {
      id: 'diet-guidance',
      number: '10',
      name: 'Diet Guidance',
      description:
        'Get general nutrition and healthy lifestyle guidance to complement your fitness journey.',
      category: 'Coaching & Wellness',
      imageUrl: '/images/facilities/diet-guidance.jpg',
      highlights: ['Sustainable habits', 'Balanced daily meals', 'Holistic nutrition focus'],
    },
  ],
  about: {
    foundedYear: '2012',
    founderName: 'Mrs. Manisha Sanjeev Dhuri',
    founderRole: 'Founder | Fitness Coach | Group Fitness Instructor',
    founderImageUrl: '/images/founder-manisha-dhuri.jpg',
    qualifications: [
      'Diploma in Dietetics, Health & Nutrition – VLCC Institute (480 hours of training).',
      'Certified Specialist in Advanced Diet & Nutrition – BFY.',
      'Certified Group Fitness Instructor – BFY.',
      'International Group Fitness Instructor – Progressive Fitness Education Worldwide.',
    ],
    missionItems: [
      {
        title: 'Promote Healthy Living',
        description: 'Encourage women to prioritise their physical and mental well-being.',
      },
      {
        title: 'Build Confidence',
        description: 'Help women develop self-belief and confidence.',
      },
      {
        title: 'Encourage Independence',
        description: 'Inspire women to take charge of their health, choices and future.',
      },
      {
        title: 'Discover Hidden Talents',
        description:
          'Create an encouraging environment where women can explore their abilities and learn new skills.',
      },
      {
        title: 'Support Women Entrepreneurs',
        description: 'Encourage women to connect, network and grow their businesses.',
      },
      {
        title: 'Build a Strong Community',
        description:
          'Create meaningful connections where women motivate and support one another.',
      },
    ],
    whyChoosePoints: [
      'Dedicated fitness environment for women.',
      'Experienced and qualified fitness leadership.',
      'Multiple fitness programs under one roof.',
      'Supportive and motivating atmosphere.',
      'Training options for different fitness levels.',
      'Focus on overall health, strength and confidence.',
      'A community that encourages women to grow together.',
    ],
  },
  achievements: [
    {
      id: 'achievement-1',
      title: 'Women Fitness & Community Milestone',
      year: 'Since 2012',
      caption: 'Editable achievement photo — upload a studio milestone or award image in Admin > Gallery Photos.',
      imageUrl: '/images/gallery-zumba.jpg',
      isPlaceholder: true,
    },
    {
      id: 'achievement-2',
      title: 'Certification & Coaching Excellence',
      year: 'Leadership',
      caption: 'Editable achievement photo — showcase certifications, studio events, or team recognition from Admin.',
      imageUrl: '/images/gallery-main-gym.jpg',
      isPlaceholder: true,
    },
    {
      id: 'achievement-3',
      title: 'Celebrating Member Transformations',
      year: 'Community',
      caption: 'Editable achievement photo — highlight group celebrations, workshops, or studio achievements in Admin.',
      imageUrl: '/images/gallery-studio.jpg',
      isPlaceholder: true,
    },
  ],
  videoReviews: [
    {
      id: 'video-review-1',
      memberName: 'Member Video Reel #1',
      instagramHandle: '@shapearena.womensclub',
      instagramVideoUrl: 'https://www.instagram.com/',
      coverImageUrl: '/images/gallery-zumba.jpg',
      quote: 'Video Review Template — upload a member cover photo and link your Instagram Reel URL in Admin.',
      programTag: 'Zumba Reel',
      durationLabel: '0:45 Reel',
      isPlaceholder: true,
    },
    {
      id: 'video-review-2',
      memberName: 'Member Video Reel #2',
      instagramHandle: '@shapearena.womensclub',
      instagramVideoUrl: 'https://www.instagram.com/',
      coverImageUrl: '/images/gallery-main-gym.jpg',
      quote: 'Video Review Template — clicking this cover card opens the linked Instagram Reel directly.',
      programTag: 'Strength Journey',
      durationLabel: '1:05 Reel',
      isPlaceholder: true,
    },
    {
      id: 'video-review-3',
      memberName: 'Member Video Reel #3',
      instagramHandle: '@shapearena.womensclub',
      instagramVideoUrl: 'https://www.instagram.com/',
      coverImageUrl: '/images/gallery-studio.jpg',
      quote: 'Video Review Template — replace with a real Shape Arena member transformation video link.',
      programTag: 'Premium Pass',
      durationLabel: '0:55 Reel',
      isPlaceholder: true,
    },
  ],
  reviews: [
    {
      id: 'review-placeholder-1',
      memberName: 'Member Story Placeholder #1',
      instagramHandle: '@member_handle_1',
      programTag: 'Zumba & Group Fitness',
      reviewText:
        'Editable placeholder — replace with a verified member testimonial supplied by Shape Arena in the Admin Panel.',
      isPlaceholder: true,
    },
    {
      id: 'review-placeholder-2',
      memberName: 'Member Story Placeholder #2',
      instagramHandle: '@member_handle_2',
      programTag: 'Gym Fitness Plan',
      reviewText:
        'Editable placeholder — replace with a verified member testimonial supplied by Shape Arena in the Admin Panel.',
      isPlaceholder: true,
    },
    {
      id: 'review-placeholder-3',
      memberName: 'Member Story Placeholder #3',
      instagramHandle: '@member_handle_3',
      programTag: 'Premium Fitness Pass',
      reviewText:
        'Editable placeholder — replace with a verified member testimonial supplied by Shape Arena in the Admin Panel.',
      isPlaceholder: true,
    },
  ],
  credit: {
    label: 'Website Designed & Developed by',
    agencyName: 'Pehchaan Digital',
    agencyUrl: 'https://pehchaandigital.online/',
  },
  admin: {
    passcode: 'shapearena2026',
  },
};

export function clampDarkness(value: unknown, fallback = 45): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function normalizeHeroPosition(value: unknown): HeroBackgroundPosition {
  if (value === 'left' || value === 'right' || value === 'center') return value;
  return 'center';
}

export function extractGoogleMapsEmbedSrc(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  const iframeSrcMatch = trimmed.match(/<iframe\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i);
  const candidate = (iframeSrcMatch?.[1] ?? iframeSrcMatch?.[2] ?? iframeSrcMatch?.[3] ?? trimmed)
    .replace(/&amp;/g, '&')
    .trim();
  if (/^https?:\/\//i.test(candidate)) {
    return candidate;
  }
  return '';
}

export function mergeSiteConfig(overrides: Partial<SiteConfig> | null | undefined): SiteConfig {
  if (!overrides || typeof overrides !== 'object') return defaultSiteConfig;
  const mergedMedia = { ...defaultSiteConfig.media, ...(overrides.media ?? {}) };
  const mergedLocation = { ...defaultSiteConfig.location, ...(overrides.location ?? {}) };
  return {
    ...defaultSiteConfig,
    ...overrides,
    brand: { ...defaultSiteConfig.brand, ...(overrides.brand ?? {}) },
    media: {
      ...mergedMedia,
      heroBackgroundDarkness: clampDarkness(mergedMedia.heroBackgroundDarkness, 45),
      heroBackgroundPosition: normalizeHeroPosition(mergedMedia.heroBackgroundPosition),
    },
    contact: { ...defaultSiteConfig.contact, ...(overrides.contact ?? {}) },
    location: {
      ...mergedLocation,
      googleMapsEmbedUrl: extractGoogleMapsEmbedSrc(mergedLocation.googleMapsEmbedUrl),
    },
    credit: { ...defaultSiteConfig.credit, ...(overrides.credit ?? {}) },
    admin: { ...defaultSiteConfig.admin, ...(overrides.admin ?? {}) },
    gallery: Array.isArray(overrides.gallery) ? overrides.gallery : defaultSiteConfig.gallery,
    plans: Array.isArray(overrides.plans) ? overrides.plans : defaultSiteConfig.plans,
    studioGuidelines: Array.isArray(overrides.studioGuidelines)
      ? overrides.studioGuidelines
      : defaultSiteConfig.studioGuidelines,
    facilities: Array.isArray(overrides.facilities)
      ? overrides.facilities
      : defaultSiteConfig.facilities,
    about: overrides.about
      ? { ...defaultSiteConfig.about, ...overrides.about }
      : defaultSiteConfig.about,
    achievements: Array.isArray(overrides.achievements)
      ? overrides.achievements
      : defaultSiteConfig.achievements,
    videoReviews: Array.isArray(overrides.videoReviews)
      ? overrides.videoReviews
      : defaultSiteConfig.videoReviews,
    reviews: Array.isArray(overrides.reviews) ? overrides.reviews : defaultSiteConfig.reviews,
  };
}

export const siteConfig: SiteConfig = mergeSiteConfig(publishedOverrides as Partial<SiteConfig>);

export function buildWhatsAppUrl(message: string, config: SiteConfig = siteConfig): string {
  const digits = config.contact.whatsappNumber.replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildGeneralEnquiryMessage(config: SiteConfig = siteConfig): string {
  return `Hello ${config.brand.name}, I would like to know more about your membership plans and available batch timings.`;
}

export function buildPlanEnquiryMessage(
  planName: string,
  duration?: string | null,
  config: SiteConfig = siteConfig
): string {
  if (duration) {
    return `Hello ${config.brand.name}, I am interested in the ${duration} ${planName}. Please share the membership details and available batches.`;
  }
  return `Hello ${config.brand.name}, I am interested in the ${planName}. Please share the membership details and available batches.`;
}
