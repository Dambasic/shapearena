import { type FormEvent, useId, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

const PLAN_OPTIONS = [
  'Group Fitness Plan',
  'Gym Fitness Plan',
  'Premium Fitness Plan',
  'Not Sure Yet',
] as const;

const DURATION_OPTIONS = [
  '1 Month',
  '3 Months',
  '6 Months',
  'Annual Plan',
  'Not Sure Yet',
] as const;

const BATCH_SUGGESTIONS = [
  'Morning (6:30 AM – 10:00 AM)',
  'Mid-Morning (10:00 AM – 12:30 PM)',
  'Afternoon (3:30 PM – 5:00 PM)',
  'Evening (5:00 PM – 8:30 PM)',
  'Flexible / Any Available Batch',
];

interface FormState {
  fullName: string;
  whatsappNumber: string;
  interestedPlan: string;
  preferredDuration: string;
  preferredBatch: string;
  message: string;
  consent: boolean;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

export function QuotationForm() {
  const { config } = useSiteConfig();
  const headingId = useId();
  const batchDatalistId = useId();
  const formRef = useRef<HTMLFormElement>(null);

  const [formData, setFormData] = useState<FormState>({
    fullName: '',
    whatsappNumber: '',
    interestedPlan: 'Premium Fitness Plan',
    preferredDuration: '3 Months',
    preferredBatch: '',
    message: '',
    consent: false,
  });

  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  const validateField = (name: keyof FormState, value: string | boolean): string | undefined => {
    switch (name) {
      case 'fullName': {
        const trimmed = String(value).trim();
        if (!trimmed) return 'Please enter your full name.';
        if (trimmed.length < 2) return 'Please enter at least 2 characters for your name.';
        return undefined;
      }
      case 'whatsappNumber': {
        const digits = String(value).replace(/\D/g, '');
        if (!digits) return 'Please enter your WhatsApp number.';
        if (digits.length < 10 || digits.length > 15) {
          return 'Enter a valid 10 to 15 digit WhatsApp number.';
        }
        return undefined;
      }
      case 'interestedPlan': {
        if (!String(value).trim()) return 'Please select a fitness plan.';
        return undefined;
      }
      case 'preferredDuration': {
        if (!String(value).trim()) return 'Please select a preferred duration.';
        return undefined;
      }
      case 'preferredBatch': {
        if (!String(value).trim()) return 'Please enter or choose your preferred batch timing.';
        return undefined;
      }
      case 'consent': {
        if (!value) return 'Please confirm consent so our team can contact you on WhatsApp.';
        return undefined;
      }
      default:
        return undefined;
    }
  };

  const handleBlur = (name: keyof FormState) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, formData[name]);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const updateField = <K extends keyof FormState>(name: K, value: FormState[K]) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const err = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const buildQuotationMessage = (data: FormState): string => {
    const cleanMessage = data.message.trim() || 'Looking forward to batch details and studio visit.';
    return [
      `Hello ${config.brand.name},`,
      '',
      'I would like to enquire about your membership plans.',
      '',
      `Name: ${data.fullName.trim()}`,
      `WhatsApp Number: ${data.whatsappNumber.trim()}`,
      `Interested Plan: ${data.interestedPlan}`,
      `Preferred Duration: ${data.preferredDuration}`,
      `Preferred Batch: ${data.preferredBatch.trim()}`,
      `Message: ${cleanMessage}`,
      '',
      'Please share the available batches and membership details.',
    ].join('\n');
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const fieldsToValidate: (keyof FormState)[] = [
      'fullName',
      'whatsappNumber',
      'interestedPlan',
      'preferredDuration',
      'preferredBatch',
      'consent',
    ];

    const nextErrors: FieldErrors = {};
    const nextTouched: Partial<Record<keyof FormState, boolean>> = {};

    for (const field of fieldsToValidate) {
      nextTouched[field] = true;
      const err = validateField(field, formData[field]);
      if (err) nextErrors[field] = err;
    }

    setTouched((prev) => ({ ...prev, ...nextTouched }));
    setErrors(nextErrors);

    const firstInvalidField = fieldsToValidate.find((field) => Boolean(nextErrors[field]));
    if (firstInvalidField) {
      setStatusMessage('Please fix the highlighted fields before opening WhatsApp.');
      const targetEl = formRef.current?.querySelector<HTMLElement>(
        `[name="${firstInvalidField}"]`
      );
      targetEl?.focus();
      return;
    }

    const message = buildQuotationMessage(formData);
    const url = buildWhatsAppUrl(message, config);
    setGeneratedUrl(url);
    setStatusMessage(
      'Your WhatsApp enquiry message is ready. Review and tap Send in WhatsApp to submit.'
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const inputBaseClass =
    'sa-field-control mt-1.5 min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0B0B0B] px-4 py-3 text-base text-white placeholder:text-neutral-500 transition-colors focus:border-[#F5C542] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C542]/40';

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby={headingId}
      className="rounded-2xl border border-[#E5B84B]/30 bg-[#141414] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-8"
    >
      <div className="border-b border-white/10 pb-5">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5B84B]">
          Quick Quotation Request
        </p>
        <h3 id={headingId} className="font-display mt-1.5 text-2xl font-bold text-white">
          Get a Personalized Plan Quote
        </h3>
        <p className="mt-1.5 text-sm text-neutral-300">
          Fill in your preferences below to open a pre-filled WhatsApp message that you can review
          and send directly.
        </p>
      </div>

      <div aria-live="polite" className="visually-hidden">
        {statusMessage}
      </div>

      <div className="mt-6 space-y-5">
        <div>
          <label htmlFor="quote-fullName" className="block text-sm font-semibold text-neutral-100">
            Full Name <span className="text-[#F5C542]" aria-hidden="true">*</span>
          </label>
          <input
            id="quote-fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            value={formData.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            onBlur={() => handleBlur('fullName')}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'quote-fullName-error' : undefined}
            placeholder="Enter your full name"
            className={`${inputBaseClass} ${errors.fullName ? 'user-invalid-fallback' : ''}`}
          />
          {errors.fullName && (
            <p
              id="quote-fullName-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="quote-whatsapp" className="block text-sm font-semibold text-neutral-100">
            WhatsApp Number <span className="text-[#F5C542]" aria-hidden="true">*</span>
          </label>
          <span id="quote-whatsapp-hint" className="mt-0.5 block text-xs text-neutral-400">
            Include country code or 10-digit mobile number
          </span>
          <input
            id="quote-whatsapp"
            name="whatsappNumber"
            type="tel"
            inputMode="tel"
            required
            autoComplete="tel"
            enterKeyHint="next"
            value={formData.whatsappNumber}
            onChange={(e) => updateField('whatsappNumber', e.target.value)}
            onBlur={() => handleBlur('whatsappNumber')}
            aria-invalid={Boolean(errors.whatsappNumber)}
            aria-describedby={
              errors.whatsappNumber
                ? 'quote-whatsapp-hint quote-whatsapp-error'
                : 'quote-whatsapp-hint'
            }
            placeholder="e.g. +91 98765 43210"
            className={`${inputBaseClass} ${errors.whatsappNumber ? 'user-invalid-fallback' : ''}`}
          />
          {errors.whatsappNumber && (
            <p
              id="quote-whatsapp-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.whatsappNumber}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="quote-plan" className="block text-sm font-semibold text-neutral-100">
              Interested Plan <span className="text-[#F5C542]" aria-hidden="true">*</span>
            </label>
            <select
              id="quote-plan"
              name="interestedPlan"
              required
              value={formData.interestedPlan}
              onChange={(e) => updateField('interestedPlan', e.target.value)}
              onBlur={() => handleBlur('interestedPlan')}
              aria-invalid={Boolean(errors.interestedPlan)}
              aria-describedby={errors.interestedPlan ? 'quote-plan-error' : undefined}
              className={`${inputBaseClass} ${errors.interestedPlan ? 'user-invalid-fallback' : ''}`}
            >
              {PLAN_OPTIONS.map((plan) => (
                <option key={plan} value={plan} className="bg-[#141414] text-white">
                  {plan}
                </option>
              ))}
            </select>
            {errors.interestedPlan && (
              <p
                id="quote-plan-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.interestedPlan}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="quote-duration" className="block text-sm font-semibold text-neutral-100">
              Preferred Duration <span className="text-[#F5C542]" aria-hidden="true">*</span>
            </label>
            <select
              id="quote-duration"
              name="preferredDuration"
              required
              value={formData.preferredDuration}
              onChange={(e) => updateField('preferredDuration', e.target.value)}
              onBlur={() => handleBlur('preferredDuration')}
              aria-invalid={Boolean(errors.preferredDuration)}
              aria-describedby={errors.preferredDuration ? 'quote-duration-error' : undefined}
              className={`${inputBaseClass} ${errors.preferredDuration ? 'user-invalid-fallback' : ''}`}
            >
              {DURATION_OPTIONS.map((duration) => (
                <option key={duration} value={duration} className="bg-[#141414] text-white">
                  {duration}
                </option>
              ))}
            </select>
            {errors.preferredDuration && (
              <p
                id="quote-duration-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.preferredDuration}</span>
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="quote-batch" className="block text-sm font-semibold text-neutral-100">
            Preferred Batch / Timing <span className="text-[#F5C542]" aria-hidden="true">*</span>
          </label>
          <span id="quote-batch-hint" className="mt-0.5 block text-xs text-neutral-400">
            Select a suggestion or type your preferred time slot
          </span>
          <input
            id="quote-batch"
            name="preferredBatch"
            type="text"
            list={batchDatalistId}
            required
            enterKeyHint="next"
            value={formData.preferredBatch}
            onChange={(e) => updateField('preferredBatch', e.target.value)}
            onBlur={() => handleBlur('preferredBatch')}
            aria-invalid={Boolean(errors.preferredBatch)}
            aria-describedby={
              errors.preferredBatch ? 'quote-batch-hint quote-batch-error' : 'quote-batch-hint'
            }
            placeholder="e.g. Morning 7:00 AM or Evening 6:00 PM"
            className={`${inputBaseClass} ${errors.preferredBatch ? 'user-invalid-fallback' : ''}`}
          />
          <datalist id={batchDatalistId}>
            {BATCH_SUGGESTIONS.map((slot) => (
              <option key={slot} value={slot} />
            ))}
          </datalist>
          {errors.preferredBatch && (
            <p
              id="quote-batch-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.preferredBatch}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="quote-message" className="block text-sm font-semibold text-neutral-100">
            Message <span className="text-xs font-normal text-neutral-400">(Optional)</span>
          </label>
          <textarea
            id="quote-message"
            name="message"
            rows={3}
            value={formData.message}
            onChange={(e) => updateField('message', e.target.value)}
            placeholder="Share your fitness goals, questions about Zumba or gym batches, or preferred start date..."
            className={`${inputBaseClass} min-h-[96px] resize-y`}
          />
        </div>

        <div>
          <div className="flex items-start gap-3">
            <input
              id="quote-consent"
              name="consent"
              type="checkbox"
              required
              checked={formData.consent}
              onChange={(e) => {
                setTouched((prev) => ({ ...prev, consent: true }));
                updateField('consent', e.target.checked);
              }}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? 'quote-consent-error' : undefined}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-white/25 bg-[#0B0B0B] accent-[#F5C542] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C542]"
            />
            <label htmlFor="quote-consent" className="cursor-pointer text-xs leading-relaxed text-neutral-300 sm:text-sm">
              I consent to {config.brand.name} contacting me via WhatsApp or phone regarding my
              membership enquiry and available batches.
            </label>
          </div>
          {errors.consent && (
            <p
              id="quote-consent-error"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.consent}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-gold-gradient px-6 py-3.5 text-sm font-bold tracking-wide text-[#0A0A0A] shadow-[0_10px_28px_rgba(245,197,66,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A] sm:text-base"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>Get My Quotation on WhatsApp</span>
        </button>

        {generatedUrl && (
          <div className="rounded-xl border border-[#E5B84B]/40 bg-[#0B0B0B] p-4 text-xs text-neutral-200 sm:text-sm">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C542]" aria-hidden="true" />
              <div className="space-y-2">
                <p className="font-semibold text-[#FCE38A]">
                  Your WhatsApp quotation message is ready to send.
                </p>
                <p className="text-neutral-300">
                  If WhatsApp did not open automatically, click below to review and send your
                  enquiry directly:
                </p>
                <a
                  href={generatedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#F5C542] underline decoration-[#F5C542]/60 underline-offset-4 hover:text-[#FCE38A]"
                >
                  <span>Open Pre-filled Message in WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
