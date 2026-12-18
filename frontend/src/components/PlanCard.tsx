import { useState } from 'react';
import { Check, Crown, Dumbbell, MessageCircle, Sparkles, XCircle } from 'lucide-react';
import {
  buildPlanEnquiryMessage,
  buildWhatsAppUrl,
  type FitnessPlan,
  type PlanDurationOption,
} from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

interface PlanCardProps {
  plan: FitnessPlan;
}

export function PlanCard({ plan }: PlanCardProps) {
  const { config } = useSiteConfig();
  const [selectedDuration, setSelectedDuration] = useState<PlanDurationOption['label'] | null>(
    null
  );

  const toggleDuration = (duration: PlanDurationOption['label']) => {
    setSelectedDuration((current) => (current === duration ? null : duration));
  };

  const whatsappHref = buildWhatsAppUrl(
    buildPlanEnquiryMessage(plan.name, selectedDuration, config),
    config
  );

  const PlanIcon =
    plan.id === 'premium-fitness'
      ? Crown
      : plan.id === 'gym-fitness'
        ? Dumbbell
        : Sparkles;

  return (
    <article
      className={`relative flex h-full flex-col justify-between rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-8 ${
        plan.isFeatured
          ? 'border-2 border-[#F5C542] bg-gradient-to-b from-[#1E190E] via-[#141414] to-[#0D0D0D] shadow-[0_20px_55px_rgba(245,197,66,0.16)]'
          : 'border border-white/15 bg-[#141414] shadow-[0_16px_40px_rgba(0,0,0,0.4)] hover:border-[#E5B84B]/50'
      }`}
    >
      {plan.badge && (
        <div className="absolute -top-3.5 right-6 inline-flex items-center gap-1.5 rounded-full bg-gold-gradient px-4 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#0A0A0A] shadow-md">
          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{plan.badge}</span>
        </div>
      )}

      <div>
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5B84B]">
              {plan.subtitle}
            </p>
            <h3 className="font-display mt-2 text-2xl font-bold text-white">{plan.name}</h3>
          </div>
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border ${
              plan.isFeatured
                ? 'border-[#F5C542] bg-[#F5C542]/15 text-[#F5C542]'
                : 'border-[#E5B84B]/40 bg-[#0A0A0A] text-[#FCE38A]'
            }`}
          >
            <PlanIcon className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
            Select Preferred Duration (Optional)
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2" role="group" aria-label={`${plan.name} durations`}>
            {plan.durations
              .map((d) => d.trim())
              .filter(Boolean)
              .map((duration, idx) => {
                const isSelected = selectedDuration === duration;
                return (
                  <button
                    key={`${duration}-${idx}`}
                    type="button"
                    onClick={() => toggleDuration(duration)}
                    aria-pressed={isSelected}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542] sm:text-sm ${
                      isSelected
                        ? 'border-[#F5C542] bg-[#F5C542] text-[#0A0A0A] shadow-sm'
                        : 'border-white/15 bg-[#0D0D0D] text-neutral-200 hover:border-[#E5B84B]/60 hover:text-[#FCE38A]'
                    }`}
                  >
                    {duration}
                  </button>
                );
              })}
          </div>
        </div>

        <ul className="mt-6 space-y-3 text-sm leading-relaxed text-neutral-200">
          {plan.includedFeatures
            .map((f) => f.trim())
            .filter(Boolean)
            .map((feature, idx) => (
              <li key={`${feature}-${idx}`} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E5B84B]/18 text-[#F5C542]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{feature}</span>
              </li>
            ))}

          {(plan.excludedFeatures ?? [])
            .map((e) => e.trim())
            .filter(Boolean)
            .map((excluded, idx) => (
              <li key={`${excluded}-${idx}`} className="flex items-start gap-3 text-neutral-400">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/5 text-neutral-400">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span>{excluded}</span>
              </li>
            ))}
        </ul>
      </div>

      <div className="mt-8 border-t border-white/10 pt-5">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A] ${
            plan.isFeatured
              ? 'bg-gold-gradient text-[#0A0A0A] shadow-[0_8px_28px_rgba(245,197,66,0.3)] hover:brightness-105'
              : 'border border-[#E5B84B]/60 bg-[#0A0A0A] text-[#FCE38A] hover:bg-gold-gradient hover:text-[#0A0A0A]'
          }`}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>
            {selectedDuration
              ? `Enquire About ${selectedDuration} Plan`
              : plan.ctaLabel}
          </span>
        </a>
        <p className="mt-2.5 text-center text-xs text-neutral-400">
          Opens WhatsApp with a pre-filled enquiry for batch &amp; membership details
        </p>
      </div>
    </article>
  );
}
