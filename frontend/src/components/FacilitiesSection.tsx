import { useState } from 'react';
import {
  Activity,
  Apple,
  Check,
  Dumbbell,
  Flame,
  Flower2,
  HeartHandshake,
  MessageCircle,
  Music,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { buildWhatsAppUrl, type FitnessFacility } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

const FACILITY_CATEGORIES: ('All Programs' | FitnessFacility['category'])[] = [
  'All Programs',
  'Strength & Gym',
  'Dance & Group',
  'Mind & Core',
  'Coaching & Wellness',
];

function getFacilityIcon(id: string) {
  switch (id) {
    case 'premium-ladies-gym':
      return Dumbbell;
    case 'zumba':
      return Music;
    case 'yoga':
      return Flower2;
    case 'dance-fitness':
      return Sparkles;
    case 'group-workouts':
      return Users;
    case 'functional-training':
      return Activity;
    case 'weight-training':
      return Flame;
    case 'personal-training':
      return UserCheck;
    case 'pilates':
      return HeartHandshake;
    case 'diet-guidance':
      return Apple;
    default:
      return Dumbbell;
  }
}

export function FacilitiesSection() {
  const { config } = useSiteConfig();
  const [selectedCategory, setSelectedCategory] = useState<
    'All Programs' | FitnessFacility['category']
  >('All Programs');

  const filteredFacilities =
    selectedCategory === 'All Programs'
      ? config.facilities
      : config.facilities.filter((f) => f.category === selectedCategory);

  return (
    <section
      id="facilities"
      className="bg-[#FAF7F0] py-20 text-[#141414] sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Category Filter */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E5D9C3] pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A47212]">
              Programs &amp; Training Spaces
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl lg:text-5xl">
              Our Fitness Facilities
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-700 sm:text-lg">
              At Shape Arena, we offer a variety of fitness programs designed to suit different
              goals, preferences and fitness levels.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filter Fitness Facilities"
          >
            {FACILITY_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`min-h-[42px] rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    isSelected
                      ? 'bg-[#141414] text-[#F5C542] shadow-sm'
                      : 'border border-[#D9CEB8] bg-white text-neutral-800 hover:border-[#C8922B]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* 10 Facility Photo Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredFacilities.map((facility) => {
            const Icon = getFacilityIcon(facility.id);
            const enquiryHref = buildWhatsAppUrl(
              `Hello ${config.brand.name}, I would like to enquire about ${facility.name}. Please share batch timings and membership options.`,
              config
            );

            return (
              <article
                key={facility.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5D9C3] bg-white shadow-[0_10px_30px_rgba(10,10,10,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C8922B]/70 hover:shadow-[0_18px_42px_rgba(164,114,18,0.12)]"
              >
                <div>
                  {/* Facility Photo */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141414]">
                    <img
                      src={facility.imageUrl}
                      alt={`${facility.name} at Shape Arena Women's Fitness Club`}
                      loading="lazy"
                      decoding="async"
                      width={800}
                      height={600}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/35 to-[#080808]/25"
                      aria-hidden="true"
                    />

                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 px-3 py-1 text-[11px] font-semibold text-[#FCE38A] backdrop-blur-sm">
                        {facility.category}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/85 text-[#F5C542] backdrop-blur-sm">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-4 flex items-baseline gap-2">
                      <span className="font-display text-sm font-bold text-[#F5C542]">
                        {facility.number}
                      </span>
                      <h3 className="font-display text-xl font-bold text-white drop-shadow-sm">
                        {facility.name}
                      </h3>
                    </div>
                  </div>

                  {/* Facility Content */}
                  <div className="p-5 sm:p-6">
                    <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">
                      {facility.description}
                    </p>

                    {facility.highlights.some((h) => h.trim() !== '') && (
                      <ul className="mt-4 space-y-2 border-t border-[#F0E7D6] pt-4 text-xs font-medium text-neutral-700 sm:text-sm">
                        {facility.highlights
                          .map((h) => h.trim())
                          .filter(Boolean)
                          .map((highlight, idx) => (
                            <li key={`${highlight}-${idx}`} className="flex items-center gap-2.5">
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5C542]/20 text-[#9A6A0A]">
                                <Check className="h-3 w-3" aria-hidden="true" />
                              </span>
                              <span>{highlight}</span>
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 sm:px-6 sm:pb-6">
                  <a
                    href={enquiryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#141414]/15 bg-[#FAF7F0] px-4 py-2.5 text-xs font-bold text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#FCE38A] sm:text-sm"
                  >
                    <MessageCircle className="h-4 w-4 text-[#A47212]" aria-hidden="true" />
                    <span>Enquire About {facility.name}</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
