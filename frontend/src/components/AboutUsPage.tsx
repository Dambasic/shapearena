import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { type AchievementItem, buildWhatsAppUrl } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

const FACILITY_SUMMARY = [
  {
    name: 'Premium Ladies Gym',
    description:
      'A dedicated workout space for women to improve strength, endurance and overall fitness.',
  },
  {
    name: 'Zumba & Dance Fitness',
    description: 'Enjoy energetic, music-based workouts that make staying active fun.',
  },
  {
    name: 'Functional Training',
    description: 'Improve everyday movement, coordination, balance and strength.',
  },
  {
    name: 'Weight Training',
    description: 'Build muscular strength and improve overall physical fitness.',
  },
  {
    name: 'Personal Training',
    description: 'Receive individualised workout guidance based on your fitness goals.',
  },
  {
    name: 'Pilates',
    description: 'Focus on core strength, posture, flexibility and controlled movement.',
  },
  {
    name: 'Diet Guidance',
    description:
      'Get general nutrition and healthy lifestyle guidance to complement your fitness journey.',
  },
] as const;

interface AboutUsPageProps {
  onNavigateToFacilities: () => void;
  onNavigateToSection: (sectionId: string) => void;
}

export function AboutUsPage({
  onNavigateToFacilities,
  onNavigateToSection,
}: AboutUsPageProps) {
  const { config } = useSiteConfig();
  const { about, achievements, contact, location } = config;
  const [activeAchievementIndex, setActiveAchievementIndex] = useState<number | null>(null);
  const achievementDialogRef = useRef<HTMLDialogElement>(null);

  const activeAchievement: AchievementItem | null =
    activeAchievementIndex !== null && achievements[activeAchievementIndex]
      ? achievements[activeAchievementIndex]
      : null;

  const openAchievementLightbox = (index: number) => {
    setActiveAchievementIndex(index);
    const dialog = achievementDialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeAchievementLightbox = () => {
    const dialog = achievementDialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setActiveAchievementIndex(null);
  };

  const showPrevAchievement = () => {
    if (activeAchievementIndex === null || achievements.length === 0) return;
    setActiveAchievementIndex(
      (activeAchievementIndex - 1 + achievements.length) % achievements.length
    );
  };

  const showNextAchievement = () => {
    if (activeAchievementIndex === null || achievements.length === 0) return;
    setActiveAchievementIndex((activeAchievementIndex + 1) % achievements.length);
  };

  useEffect(() => {
    const dialog = achievementDialogRef.current;
    if (!dialog) return;

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const handleBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.bottom &&
          rect.left <= event.clientX &&
          event.clientX <= rect.right;
        if (!inside) {
          dialog.close();
        }
      };
      dialog.addEventListener('click', handleBackdropClick);
      return () => dialog.removeEventListener('click', handleBackdropClick);
    }
  }, []);

  useEffect(() => {
    if (activeAchievementIndex === null || achievements.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveAchievementIndex((prev) =>
          prev === null ? null : (prev - 1 + achievements.length) % achievements.length
        );
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveAchievementIndex((prev) =>
          prev === null ? null : (prev + 1) % achievements.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAchievementIndex, achievements.length]);

  const joinWhatsappHref = buildWhatsAppUrl(
    `Hello ${config.brand.name}, I would love to join Shape Arena and learn about your batches and memberships.`,
    config
  );

  return (
    <div className="bg-[#FAF7F0] text-[#141414]">
      {/* Opening Story Header */}
      <section className="relative isolate overflow-hidden bg-[#141414] py-16 text-white sm:py-22 lg:py-26">
        <img
          src={config.media.heroImageUrl}
          alt={config.media.heroImageAlt}
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-black/72" aria-hidden="true" />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B84B]/40 bg-[#1B1810]/85 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#FCE38A]">
            <span>{config.brand.positioning}</span>
            <span aria-hidden="true">•</span>
            <span>Since {about.foundedYear}</span>
          </div>

          <h1 className="font-display mt-5 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Welcome to Shape Arena –{' '}
            <span className="italic text-gold-gradient">Women&apos;s Fitness Club</span>
          </h1>

          <p className="mt-4 font-display text-xl font-semibold text-[#FCE38A] sm:text-2xl">
            Empowering Women Through Fitness, Confidence &amp; Community Since 2012.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 text-sm leading-relaxed text-neutral-200 sm:grid-cols-2 sm:text-base">
            <p>
              Shape Arena – Women&apos;s Fitness Club is more than just a gym. It is a space
              dedicated to helping women become stronger, healthier, more confident and independent.
            </p>
            <p>
              Founded in 2012 by <strong className="text-white">{about.founderName}</strong>, Shape
              Arena began with a simple yet powerful vision: to make fitness an empowering part of
              every woman&apos;s life.
            </p>
            <p>
              Over the years, we have been part of countless women&apos;s fitness journeys, helping
              them embrace healthier lifestyles, build physical strength, develop self-confidence
              and discover their true potential.
            </p>
            <p>
              Today, with our enhanced facilities and new fitness experience, we continue our
              mission of creating a positive and supportive fitness community exclusively for women.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Editorial Timeline */}
      <section aria-label="Shape Arena Story Timeline" className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A47212]">
              Our Story Timeline
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#0A0A0A] sm:text-4xl">
              From a 2012 Vision to a Thriving Women&apos;s Community
            </h2>
          </div>

          {/* Vertical Timeline Spine */}
          <div className="relative mt-14 space-y-12 pl-8 sm:pl-12 before:absolute before:bottom-6 before:left-3 before:top-3 before:w-[2px] before:bg-gradient-to-b before:from-[#E5B84B] before:via-[#C8922B]/60 before:to-[#E5B84B]/20 sm:before:left-5">
            {/* CHAPTER 1: 2012 OUR JOURNEY */}
            <article className="relative">
              <span
                className="absolute -left-8 top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#E5B84B] bg-[#141414] text-[11px] font-bold text-[#FCE38A] shadow-md sm:-left-12 sm:h-10 sm:w-10 sm:text-xs"
                aria-hidden="true"
              >
                2012
              </span>

              <div className="rounded-3xl border border-[#E5D9C3] bg-white p-6 shadow-[0_12px_36px_rgba(10,10,10,0.06)] sm:p-8">
                <span className="inline-block rounded-full bg-[#FAF4E4] px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#8A5E0B]">
                  Chapter 01 • The Beginning
                </span>
                <h3 className="font-display mt-3 text-2xl font-bold text-[#0A0A0A] sm:text-3xl">
                  Our Journey
                </h3>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-neutral-700 sm:text-base">
                  <p>
                    What started as a passion for women&apos;s fitness in 2012 has grown into a
                    community built on dedication, transformation and empowerment.
                  </p>
                  <p>
                    We believe every woman deserves a comfortable and motivating environment where
                    she can focus on her health, challenge her limits and celebrate her
                    achievements.
                  </p>
                  <p className="font-medium text-[#141414]">
                    Our journey is not measured only by fitness results but also by the confidence,
                    friendships and positive changes we see in the women who become part of Shape
                    Arena.
                  </p>
                </div>
              </div>
            </article>

            {/* CHAPTER 2: MEET OUR FOUNDER */}
            <article className="relative">
              <span
                className="absolute -left-8 top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#E5B84B] bg-[#141414] text-[#F5C542] shadow-md sm:-left-12 sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <Award className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>

              <div className="overflow-hidden rounded-3xl border border-[#E5B84B]/35 bg-[#141414] p-6 text-white shadow-[0_20px_55px_rgba(0,0,0,0.22)] sm:p-8 lg:p-10">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                  {/* Founder Portrait */}
                  <div className="lg:col-span-5">
                    <div className="overflow-hidden rounded-2xl border border-[#E5B84B]/40 bg-[#0D0D0D] shadow-2xl">
                      <img
                        src={about.founderImageUrl}
                        alt={`${about.founderName} — ${about.founderRole}`}
                        className="aspect-[3/4] w-full object-cover object-top"
                      />
                    </div>
                  </div>

                  {/* Bio, Qualifications & Quote */}
                  <div className="space-y-6 lg:col-span-7">
                    <div>
                      <span className="inline-block rounded-full border border-[#E5B84B]/40 bg-[#E5B84B]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#FCE38A]">
                        Chapter 02 • Leadership
                      </span>
                      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#E5B84B]">
                        Meet Our Founder
                      </p>
                      <h3 className="font-display mt-1.5 text-3xl font-bold text-white">
                        {about.founderName}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-[#FCE38A]">
                        {about.founderRole}
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                        Shape Arena is led by {about.founderName}, a passionate fitness professional
                        who has dedicated herself to women&apos;s health, fitness and personal
                        transformation. With professional qualifications in group fitness, dietetics,
                        health and nutrition, she brings a holistic perspective to women&apos;s fitness.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#1B1B1B] p-5 sm:p-6">
                      <h4 className="font-display text-lg font-bold text-[#FCE38A]">
                        Professional Qualifications
                      </h4>
                      <ul className="mt-3.5 space-y-3 text-sm leading-relaxed text-neutral-200">
                        {about.qualifications.map((qual) => (
                          <li key={qual} className="flex items-start gap-3">
                            <CheckCircle2
                              className="mt-0.5 h-5 w-5 shrink-0 text-[#F5C542]"
                              aria-hidden="true"
                            />
                            <span>{qual}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <blockquote className="rounded-2xl border-l-4 border-[#F5C542] bg-white/5 p-4 text-sm italic leading-relaxed text-[#FCE38A] sm:text-base">
                      &ldquo;Fitness is not just about appearance; it is about strength, discipline,
                      self-belief and a healthier way of life.&rdquo;
                    </blockquote>
                  </div>
                </div>
              </div>
            </article>

            {/* CHAPTER 3: OUR MISSION */}
            <article className="relative">
              <span
                className="absolute -left-8 top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#E5B84B] bg-[#141414] text-[#F5C542] shadow-md sm:-left-12 sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <Target className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>

              <div className="rounded-3xl border border-[#E5D9C3] bg-white p-6 shadow-[0_12px_36px_rgba(10,10,10,0.06)] sm:p-8">
                <span className="inline-block rounded-full bg-[#FAF4E4] px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#8A5E0B]">
                  Chapter 03 • Purpose
                </span>
                <h3 className="font-display mt-3 text-2xl font-bold text-[#0A0A0A] sm:text-3xl">
                  Our Mission
                </h3>
                <p className="mt-2 text-sm text-neutral-700 sm:text-base">
                  Our mission goes beyond physical fitness. We aim to empower women in every aspect
                  of life.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {about.missionItems.map((item, idx) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#EDE3D0] bg-[#FAF7F0] p-5 transition-colors hover:border-[#C8922B]"
                    >
                      <span className="font-display text-sm font-bold text-[#A47212]">
                        0{idx + 1}
                      </span>
                      <h4 className="mt-1 text-base font-bold text-[#0A0A0A]">{item.title}</h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {/* CHAPTER 4: OUR VISION */}
            <article className="relative">
              <span
                className="absolute -left-8 top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#E5B84B] bg-[#141414] text-[#F5C542] shadow-md sm:-left-12 sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <Compass className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>

              <div className="rounded-3xl border border-[#E5B84B]/35 bg-gradient-to-br from-[#19160E] via-[#141414] to-[#1D1B16] p-6 text-white shadow-lg sm:p-8">
                <span className="inline-block rounded-full border border-[#E5B84B]/40 bg-[#E5B84B]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#FCE38A]">
                  Chapter 04 • Looking Ahead
                </span>
                <h3 className="font-display mt-3 text-2xl font-bold text-white sm:text-3xl">
                  Our Vision
                </h3>
                <p className="mt-4 text-base leading-relaxed text-neutral-200 sm:text-lg">
                  To create a leading women&apos;s fitness community where every woman feels
                  welcomed, valued and empowered to achieve her fitness goals and personal
                  ambitions.
                </p>
                <p className="mt-3 text-base font-medium leading-relaxed text-[#FCE38A] sm:text-lg">
                  We envision a community where stronger women inspire stronger families,
                  businesses and society.
                </p>
              </div>
            </article>

            {/* CHAPTER 5: TODAY — ENHANCED FACILITIES */}
            <article className="relative">
              <span
                className="absolute -left-8 top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#E5B84B] bg-[#141414] text-[#F5C542] shadow-md sm:-left-12 sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>

              <div className="rounded-3xl border border-[#E5D9C3] bg-white p-6 shadow-[0_12px_36px_rgba(10,10,10,0.06)] sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-full bg-[#FAF4E4] px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#8A5E0B]">
                      Chapter 05 • Today&apos;s Studio
                    </span>
                    <h3 className="font-display mt-3 text-2xl font-bold text-[#0A0A0A] sm:text-3xl">
                      Our Fitness Facilities
                    </h3>
                    <p className="mt-1.5 text-sm text-neutral-700 sm:text-base">
                      At Shape Arena, we offer a range of fitness activities designed to suit
                      different goals, preferences and fitness levels.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onNavigateToFacilities}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#141414] px-5 py-2.5 text-xs font-bold text-[#FCE38A] transition-colors hover:bg-[#242424] sm:text-sm"
                  >
                    <span>View All 10 Facilities</span>
                    <ArrowRight className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {FACILITY_SUMMARY.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-2xl border border-[#EDE3D0] bg-[#FAF7F0] p-4"
                    >
                      <h4 className="font-display text-lg font-bold text-[#0A0A0A]">{item.name}</h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-neutral-700 sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </article>

            {/* CHAPTER 6: WHY CHOOSE SHAPE ARENA */}
            <article className="relative">
              <span
                className="absolute -left-8 top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#E5B84B] bg-[#141414] text-[#F5C542] shadow-md sm:-left-12 sm:h-10 sm:w-10"
                aria-hidden="true"
              >
                <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>

              <div className="rounded-3xl border border-[#E5D9C3] bg-white p-6 shadow-[0_12px_36px_rgba(10,10,10,0.06)] sm:p-8">
                <span className="inline-block rounded-full bg-[#FAF4E4] px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#8A5E0B]">
                  Chapter 06 • The Shape Arena Promise
                </span>
                <h3 className="font-display mt-3 text-2xl font-bold text-[#0A0A0A] sm:text-3xl">
                  Why Choose Shape Arena?
                </h3>

                <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {about.whyChoosePoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 rounded-xl border border-[#F0E7D6] bg-[#FAF7F0] p-3.5 text-sm font-medium text-[#141414]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#A47212]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Our Achievements Gallery Panel (Managed from Admin Panel) */}
      <section
        id="achievements"
        aria-labelledby="our-achievements-heading"
        className="border-t border-[#E4D8C1] bg-[#F2ECE0] py-16 text-[#141414] sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-[#DFD2B8] pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#A47212]">
                <Trophy className="h-4 w-4 text-[#A47212]" aria-hidden="true" />
                <span>Milestones &amp; Recognition</span>
              </p>
              <h2
                id="our-achievements-heading"
                className="font-display mt-2 text-3xl font-bold tracking-tight text-[#0A0A0A] sm:text-4xl lg:text-5xl"
              >
                Our Achievements
              </h2>
              <p className="mt-3 text-base leading-relaxed text-neutral-700 sm:text-lg">
                Celebrating community milestones, certifications, studio events, and memorable
                women&apos;s fitness moments at Shape Arena.
              </p>
            </div>
          </div>

          {achievements.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((item, idx) => (
                <figure
                  key={item.id}
                  className="group relative overflow-hidden rounded-2xl border border-[#E2D5BC] bg-[#141414] shadow-[0_12px_34px_rgba(10,10,10,0.08)]"
                >
                  <button
                    type="button"
                    onClick={() => openAchievementLightbox(idx)}
                    aria-label={`View achievement photo: ${item.title}`}
                    className="relative block aspect-[4/3] w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />

                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#080808]/92 via-[#080808]/35 to-transparent"
                      aria-hidden="true"
                    />

                    <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      {item.year && (
                        <span className="rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 px-3 py-1 text-xs font-semibold text-[#FCE38A] backdrop-blur-sm">
                          {item.year}
                        </span>
                      )}

                      <span className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#0A0A0A]/75 text-white transition-colors group-hover:border-[#F5C542] group-hover:text-[#F5C542]">
                        <Expand className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>

                    <figcaption className="absolute inset-x-5 bottom-5">
                      <p className="font-display text-xl font-bold text-white">{item.title}</p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-200">
                        {item.caption}
                      </p>
                      {item.isPlaceholder && (
                        <p className="mt-1.5 text-[11px] font-medium text-[#E5B84B]">
                          Editable in Admin Panel → Gallery Photos
                        </p>
                      )}
                    </figcaption>
                  </button>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-[#C8922B]/50 bg-white/70 p-8 text-center text-sm text-neutral-700">
              No achievement photos added yet. Upload photos inside Admin Panel → Gallery Photos →
              Our Achievements.
            </div>
          )}
        </div>

        {/* Native <dialog> Achievements Lightbox */}
        <dialog
          ref={achievementDialogRef}
          closedby="any"
          aria-labelledby="achievement-lightbox-title"
          className="sa-lightbox-dialog w-full overflow-hidden"
          onClose={() => setActiveAchievementIndex(null)}
        >
          {activeAchievement && (
            <div className="flex flex-col">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
                <div>
                  {activeAchievement.year && (
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5B84B]">
                      {activeAchievement.year}
                    </p>
                  )}
                  <h1
                    id="achievement-lightbox-title"
                    className="font-display text-lg font-bold text-white sm:text-xl"
                  >
                    {activeAchievement.title}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={closeAchievementLightbox}
                  autoFocus
                  aria-label="Close achievement photo"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-[#F5C542] hover:text-[#F5C542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="relative bg-black">
                <img
                  src={activeAchievement.imageUrl}
                  alt={activeAchievement.title}
                  className="max-h-[68dvh] w-full object-contain"
                />

                {achievements.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevAchievement}
                      aria-label="Previous achievement photo"
                      className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 text-[#FCE38A] backdrop-blur-sm transition-colors hover:bg-[#F5C542] hover:text-[#0A0A0A]"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNextAchievement}
                      aria-label="Next achievement photo"
                      className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#E5B84B]/50 bg-[#0A0A0A]/80 text-[#FCE38A] backdrop-blur-sm transition-colors hover:bg-[#F5C542] hover:text-[#0A0A0A]"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3 text-xs text-neutral-300 sm:px-6">
                <span>{activeAchievement.caption}</span>
                <span className="font-semibold text-[#E5B84B]">
                  {(activeAchievementIndex ?? 0) + 1} / {achievements.length}
                </span>
              </div>
            </div>
          )}
        </dialog>
      </section>

      {/* Community Finale CTA */}
      <section className="bg-[#141414] py-16 text-white sm:py-20 lg:py-24">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B84B]/40 bg-[#E5B84B]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#FCE38A]">
            <Users className="h-3.5 w-3.5 text-[#F5C542]" aria-hidden="true" />
            <span>Be a Part of Our Community</span>
          </div>

          <h2 className="font-display mt-5 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            A Strong Woman Doesn&apos;t Just Build Herself —{' '}
            <span className="italic text-gold-gradient">She Builds a Community.</span>
          </h2>

          <div className="mx-auto mt-6 max-w-2xl space-y-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
            <p>Your fitness journey is unique, and every small step matters.</p>
            <p>
              Whether you are beginning your fitness journey, returning to exercise or working
              towards a new personal goal, Shape Arena welcomes you.
            </p>
            <p>
              Come, discover your strength, build your confidence and become part of a community
              that believes in growing together.
            </p>
          </div>

          <div className="mt-8 space-y-1">
            <p className="font-display text-lg font-bold tracking-wide text-[#FCE38A]">
              SHAPE ARENA – WOMEN&apos;S FITNESS CLUB
            </p>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F5C542]">
              STRONG WOMEN. STRONG COMMUNITY. STRONGER TOGETHER.
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-300">
              For Women. By Women.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-6 text-sm text-neutral-200">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />
              <span>Visit Us: {location.addressLines.join(', ')}</span>
            </span>
            <a
              href={contact.phoneHref || joinWhatsappHref}
              className="inline-flex items-center gap-2 font-semibold text-[#FCE38A] hover:underline"
            >
              <Phone className="h-4 w-4 text-[#F5C542]" aria-hidden="true" />
              <span>Call / WhatsApp: {contact.phoneDisplay}</span>
            </a>
          </div>

          <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={joinWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-gold-gradient px-7 py-3.5 text-sm font-bold text-[#111111] shadow-[0_10px_28px_rgba(245,197,66,0.3)] transition-all hover:-translate-y-0.5 hover:brightness-105"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>JOIN SHAPE ARENA</span>
            </a>

            <button
              type="button"
              onClick={() => onNavigateToSection('contact')}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/25 bg-[#1B1B1B] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:border-[#F5C542] hover:text-[#FCE38A]"
            >
              <span>CONTACT US</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
