import { ShieldAlert } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { PlanCard } from './PlanCard';

export function PlansSection() {
  const { config } = useSiteConfig();

  return (
    <section
      id="plans"
      className="relative overflow-hidden bg-[#141414] py-20 text-white sm:py-24 lg:py-28"
    >
      <div
        className="pointer-events-none absolute left-1/2 top-0 -z-0 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-[#E5B84B]/6 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.24em] uppercase text-[#E5B84B]">
            Membership Experiences
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Choose Your Fitness Journey
          </h2>
          <p className="mt-4 text-base leading-relaxed text-neutral-300 sm:text-lg">
            Find the fitness experience that matches your goals. Select an optional duration on any
            card and connect with us on WhatsApp for batch schedules and details.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3 lg:items-stretch">
          {config.plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-[#E5B84B]/25 bg-[#131313] p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <ShieldAlert className="h-5 w-5 text-[#F5C542]" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold text-[#FCE38A] sm:text-xl">
              Studio Terms &amp; General Guidelines
            </h3>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {config.studioGuidelines.map((guide, index) => (
              <div key={guide.title} className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E5B84B]">
                  0{index + 1}. {guide.title}
                </p>
                <p className="text-xs leading-relaxed text-neutral-300 sm:text-sm">
                  {guide.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
