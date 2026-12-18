import { type FormEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Instagram,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl, type SiteConfig } from '../config/siteConfig';
import { useSiteConfig } from '../context/SiteConfigContext';

interface AssistantAction {
  label: string;
  type: 'section' | 'page' | 'whatsapp' | 'external';
  target: string;
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  actions?: AssistantAction[];
}

interface StudioAssistantProps {
  onNavigatePage: (page: 'home' | 'about') => void;
  onNavigateSection: (sectionId: string) => void;
}

const STARTER_QUESTIONS = [
  'What facilities do you offer?',
  'Tell me about membership plans',
  'Where is Shape Arena located?',
  'Who is the founder?',
  'How can I get pricing or join?',
] as const;

function answerStudioQuestion(
  rawQuery: string,
  config: SiteConfig
): Omit<ChatMessage, 'id' | 'sender'> {
  const q = rawQuery.toLowerCase().trim();
  const whatsappGeneral = buildWhatsAppUrl(
    `Hello ${config.brand.name}, I have a question from your website assistant and would love more details.`,
    config
  );

  // 1. Check specific facilities by name/keyword first
  const matchedFacilities = config.facilities.filter((f) => {
    const name = f.name.toLowerCase();
    if (q.includes(name)) return true;
    if (f.id === 'premium-ladies-gym' && /\b(ladies gym|main gym)\b/.test(q)) return true;
    if (f.id === 'zumba' && /\bzumba\b/.test(q)) return true;
    if (f.id === 'yoga' && /\byoga\b/.test(q)) return true;
    if (f.id === 'dance-fitness' && /\bdance\b/.test(q)) return true;
    if (f.id === 'group-workouts' && /\b(group workout|aerobics|stepper|group class)\b/.test(q))
      return true;
    if (f.id === 'functional-training' && /\bfunctional\b/.test(q)) return true;
    if (f.id === 'weight-training' && /\b(weight training|weights|strength)\b/.test(q)) return true;
    if (f.id === 'personal-training' && /\b(personal train|pt|one on one|1-on-1|coach)\b/.test(q))
      return true;
    if (f.id === 'pilates' && /\bpilates\b/.test(q)) return true;
    if (f.id === 'diet-guidance' && /\b(diet|nutrition|food|meal)\b/.test(q)) return true;
    return false;
  });

  if (matchedFacilities.length > 0 && !/\b(plan|price|fee|cost|membership)\b/.test(q)) {
    const details = matchedFacilities
      .slice(0, 3)
      .map((f) => `• ${f.name}: ${f.description}`)
      .join('\n');
    const firstFacility = matchedFacilities[0];
    return {
      text: `${details}\n\nYou can enquire directly on WhatsApp (${config.contact.phoneDisplay}) for batch timings and availability.`,
      actions: [
        {
          label: `Enquire About ${firstFacility.name}`,
          type: 'whatsapp',
          target: buildWhatsAppUrl(
            `Hello ${config.brand.name}, I would like to know batch timings and details for ${firstFacility.name}.`,
            config
          ),
        },
        { label: 'View All Facilities', type: 'section', target: 'facilities' },
      ],
    };
  }

  // 2. Pricing / Fees / Cost / Quotation
  if (
    /\b(price|prices|pricing|fee|fees|cost|charge|charges|rate|rates|discount|quote|quotation|how much|rupee|rs)\b/.test(
      q
    )
  ) {
    return {
      text: `Shape Arena does not list membership pricing online. We offer 3 flexible membership plans across 1 Month, 3 Months, 6 Months, and Annual Plan options:\n\n• Group Fitness Plan (Group Classes / Zumba Only)\n• Gym Fitness Plan (Gym Workout Only)\n• Premium Fitness Plan (Gym + Group Classes Pass — Best Value)\n\nMessage us on WhatsApp or use our Quotation Form to receive exact batch schedules and membership details.`,
      actions: [
        {
          label: 'Ask Pricing on WhatsApp',
          type: 'whatsapp',
          target: buildWhatsAppUrl(
            `Hello ${config.brand.name}, please share the membership details and available batch timings.`,
            config
          ),
        },
        { label: 'Open Quotation Form', type: 'section', target: 'contact' },
        { label: 'Compare Plans', type: 'section', target: 'plans' },
      ],
    };
  }

  // 3. Membership Plans (general or specific plan)
  if (
    /\b(plan|plans|membership|premium|group fitness|gym fitness|duration|month|annual|guest pass|best value)\b/.test(
      q
    )
  ) {
    const planSummary = config.plans
      .map(
        (p) =>
          `• ${p.name}${p.badge ? ` (${p.badge})` : ''} — ${p.subtitle}\n  Durations: ${p.durations.join(', ')}`
      )
      .join('\n');
    return {
      text: `Here are our 3 membership plans:\n\n${planSummary}\n\nThe Premium Fitness Plan includes combined gym floor + group classes, priority batch booking, 1 complimentary PT orientation, and 1 free monthly guest pass for a friend.`,
      actions: [
        { label: 'View Our Plans', type: 'section', target: 'plans' },
        {
          label: 'Enquire on WhatsApp',
          type: 'whatsapp',
          target: buildWhatsAppUrl(
            `Hello ${config.brand.name}, I am interested in your membership plans. Please share the available batches and details.`,
            config
          ),
        },
      ],
    };
  }

  // 4. All Facilities overview
  if (/\b(facilit|program|activit|offer|classes|workout|services|what do you have)\b/.test(q)) {
    const list = config.facilities.map((f) => `${f.number}. ${f.name}`).join('\n');
    return {
      text: `At Shape Arena, we offer 10 fitness programs under one roof:\n\n${list}\n\nAll programs are tailored exclusively for women across different fitness levels.`,
      actions: [
        { label: 'Explore Facilities', type: 'section', target: 'facilities' },
        { label: 'Enquire on WhatsApp', type: 'whatsapp', target: whatsappGeneral },
      ],
    };
  }

  // 5. Location / Address / Directions
  if (
    /\b(where|address|location|located|map|direction|directions|visit|spine road|sant nagar|sector 4|area)\b/.test(
      q
    )
  ) {
    const directionsHref =
      config.location.googleMapsDirectionsUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        config.location.addressLines.join(', ')
      )}`;
    return {
      text: `You can visit ${config.brand.name} at:\n\n${config.location.addressLines.join(', ')}\n\nCall or WhatsApp us at ${config.contact.phoneDisplay} before your visit so our team can welcome you and show you around.`,
      actions: [
        { label: 'Get Directions', type: 'external', target: directionsHref },
        { label: 'View Location Section', type: 'section', target: 'location' },
      ],
    };
  }

  // 6. Women-only policy
  if (/\b(women|woman|ladies|female|men|male|boys|gents|only for women|unisex)\b/.test(q)) {
    return {
      text: `${config.brand.name} is an exclusive women-only fitness club — "${config.brand.positioning}". Founded in ${config.about.foundedYear}, we provide a safe, supportive, and motivating environment designed specifically for women.`,
      actions: [
        { label: 'Read Our Story', type: 'page', target: 'about' },
        { label: 'Enquire on WhatsApp', type: 'whatsapp', target: whatsappGeneral },
      ],
    };
  }

  // 7. Founder / About / Mission / Vision / Qualifications / 2012
  if (
    /\b(founder|manisha|dhuri|owner|trainer|qualification|degree|certif|about|story|history|2012|mission|vision|who runs)\b/.test(
      q
    )
  ) {
    return {
      text: `Shape Arena was founded in ${config.about.foundedYear} by ${config.about.founderName} (${config.about.founderRole}).\n\nHer qualifications include:\n• ${config.about.qualifications.join('\n• ')}\n\nOur mission goes beyond fitness to build confidence, independence, and a supportive community for women.`,
      actions: [
        { label: 'Open About Us Timeline', type: 'page', target: 'about' },
        { label: 'Join on WhatsApp', type: 'whatsapp', target: whatsappGeneral },
      ],
    };
  }

  // 8. Studio Guidelines (Shoes, Attire, Freeze, Extension, Refund)
  if (
    /\b(rule|rules|guideline|guidelines|shoe|shoes|attire|dress|wear|freeze|extension|refund|transfer|policy|terms)\b/.test(
      q
    )
  ) {
    const guidelinesText = config.studioGuidelines
      .map((g) => `• ${g.title}: ${g.description}`)
      .join('\n');
    return {
      text: `Here are our studio guidelines:\n\n${guidelinesText}`,
      actions: [{ label: 'View Plans & Guidelines', type: 'section', target: 'plans' }],
    };
  }

  // 9. Contact / Phone / WhatsApp / Hours / Instagram / Join / Reviews
  if (
    /\b(contact|phone|call|whatsapp|number|hour|hours|time|timing|timings|batch|batches|instagram|insta|review|reviews|join|start|trial)\b/.test(
      q
    )
  ) {
    return {
      text: `You can reach ${config.brand.name} directly:\n\n• Call / WhatsApp: ${config.contact.phoneDisplay}\n• Address: ${config.location.addressLines.join(', ')}\n• Instagram: ${config.contact.instagramHandle}\n\nTap below to message us directly on WhatsApp or fill out our quick quotation form for available batch timings.`,
      actions: [
        { label: 'Message on WhatsApp', type: 'whatsapp', target: whatsappGeneral },
        { label: 'Go to Contact Form', type: 'section', target: 'contact' },
        { label: 'Instagram Profile', type: 'external', target: config.contact.instagramUrl },
      ],
    };
  }

  // 10. Greetings
  if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening|hii+)\b/.test(q)) {
    return {
      text: `Hello! Welcome to ${config.brand.name} ("${config.brand.positioning}"). Ask me about our ${config.facilities.length} fitness facilities, membership plans, founder ${config.about.founderName}, studio address, or how to join on WhatsApp!`,
      actions: [
        { label: 'Explore Facilities', type: 'section', target: 'facilities' },
        { label: 'View Our Plans', type: 'section', target: 'plans' },
      ],
    };
  }

  // 11. Friendly fallback grounded strictly in website info
  return {
    text: `I can answer questions about our ${config.facilities.length} fitness facilities (like Ladies Gym, Zumba, Yoga, Pilates, Diet Guidance), our ${config.plans.length} membership plans, founder ${config.about.founderName}, studio guidelines, and our Spine Road location.\n\nFor specific batch availability or membership details, our team can help you directly on WhatsApp (${config.contact.phoneDisplay}).`,
    actions: [
      { label: 'Ask on WhatsApp', type: 'whatsapp', target: whatsappGeneral },
      { label: 'Explore Facilities', type: 'section', target: 'facilities' },
      { label: 'View Plans', type: 'section', target: 'plans' },
    ],
  };
}

export function StudioAssistant({ onNavigatePage, onNavigateSection }: StudioAssistantProps) {
  const { config } = useSiteConfig();
  const prefersReducedMotion = useReducedMotion();
  const panelId = useId();
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hi there! I'm the ${config.brand.shortName} Assistant. Ask me anything about our ${config.facilities.length} fitness facilities, membership plans, studio location, or founder ${config.about.founderName}.`,
    },
  ]);

  // Smoothly scroll ONLY the chat message container (never the outer document viewport)
  useEffect(() => {
    if (!isOpen) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const raf = window.requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [messages, isOpen, prefersReducedMotion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = answerStudioQuestion(trimmed, config);
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputValue('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendQuestion(inputValue);
  };

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && e.nativeEvent.isComposing) {
      e.preventDefault();
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'assistant',
        text: `Chat cleared! How can I help you explore ${config.brand.name}?`,
      },
    ]);
    inputRef.current?.focus();
  };

  const handleActionClick = (action: AssistantAction) => {
    if (action.type === 'section') {
      onNavigateSection(action.target);
      setIsOpen(false);
    } else if (action.type === 'page') {
      onNavigatePage(action.target as 'home' | 'about');
      setIsOpen(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end sm:bottom-6 sm:right-6">
      {/* Animated Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            id={panelId}
            role="dialog"
            aria-labelledby={titleId}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[min(35rem,calc(100svh-6.5rem))] w-[min(25rem,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-[#E5B84B]/45 bg-[#121212] text-white shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#1A160D] via-[#171717] to-[#1A160D] px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gold-gradient text-[#0A0A0A] shadow-sm">
                  <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
                  <span
                    className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#181818] bg-emerald-400"
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <h2 id={titleId} className="font-display text-sm font-bold text-[#FCE38A]">
                    Shape Arena Assistant
                  </h2>
                  <p className="text-[11px] text-neutral-300">
                    Online • Instant studio info
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetChat}
                  aria-label="Reset chat conversation"
                  title="Reset chat"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-white/10 hover:text-[#F5C542]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    launcherRef.current?.focus();
                  }}
                  aria-label="Close assistant"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-300 transition-colors hover:bg-white/10 hover:text-[#F5C542]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Smooth-Scrolling Messages Feed */}
            <div
              ref={scrollContainerRef}
              aria-live="polite"
              className="sa-chat-scroll flex-1 space-y-3.5 overflow-y-auto px-4 py-4 text-sm"
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      msg.sender === 'user'
                        ? 'rounded-br-sm bg-gold-gradient font-semibold text-[#0A0A0A] shadow-sm'
                        : 'rounded-bl-sm border border-white/10 bg-[#1C1C1C] text-[#F4F4F5]'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.actions.map((action) =>
                        action.type === 'whatsapp' || action.type === 'external' ? (
                          <a
                            key={action.label}
                            href={action.target}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-sm transition-transform hover:-translate-y-0.5 ${
                              action.type === 'whatsapp' ? 'bg-whatsapp-btn' : 'bg-instagram-btn'
                            }`}
                          >
                            {action.type === 'whatsapp' ? (
                              <MessageCircle className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Instagram className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>{action.label}</span>
                          </a>
                        ) : (
                          <button
                            key={action.label}
                            type="button"
                            onClick={() => handleActionClick(action)}
                            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#1D1D1D] px-3 py-1.5 text-[11px] font-semibold text-neutral-100 transition-colors hover:border-[#F5C542] hover:text-[#FCE38A]"
                          >
                            <span>{action.label}</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )
                      )}
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Quick Question Chips */}
              <div className="border-t border-white/10 pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5B84B]">
                  Quick Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => sendQuestion(question)}
                      className="rounded-full border border-white/15 bg-[#181818] px-3 py-1.5 text-left text-[11px] font-medium text-neutral-100 transition-colors hover:border-[#F5C542] hover:bg-[#1F1A0E] hover:text-[#FCE38A]"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-[#171717] p-3"
            >
              <label htmlFor="studio-assistant-input" className="visually-hidden">
                Ask a question about Shape Arena
              </label>
              <input
                ref={inputRef}
                id="studio-assistant-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Ask about facilities, plans, location..."
                className="min-h-[42px] flex-1 rounded-full border border-white/15 bg-[#0C0C0C] px-4 py-2 text-sm text-white placeholder:text-neutral-400 focus:border-[#F5C542] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-gold-gradient text-[#0A0A0A] shadow-sm transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Eye-Catching Whole-Button Popping Gold Launcher Pill */}
      <div className="relative">
        {!isOpen && !prefersReducedMotion && (
          <motion.span
            aria-hidden="true"
            animate={{
              scale: [1, 1.16, 1],
              opacity: [0.5, 0.18, 0.5],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute -inset-1 rounded-full bg-[#F5C542]/45 blur-md"
          />
        )}

        <motion.button
          ref={launcherRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-label={isOpen ? 'Close Shape Arena Assistant' : 'Open Shape Arena Assistant'}
          animate={
            isOpen || prefersReducedMotion
              ? { scale: 1, y: 0 }
              : {
                  scale: [1, 1.06, 1],
                  y: [0, -4, 0],
                }
          }
          transition={
            isOpen || prefersReducedMotion
              ? { duration: 0.2 }
              : {
                  duration: 2.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          whileHover={prefersReducedMotion ? undefined : { scale: 1.08, y: -3 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          onClick={() => {
            setIsOpen((prev) => {
              const next = !prev;
              if (next) {
                window.setTimeout(() => inputRef.current?.focus(), 60);
              }
              return next;
            });
          }}
          className={`relative inline-flex min-h-[48px] items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold shadow-[0_12px_34px_rgba(245,197,66,0.48)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCE38A] sm:px-5 sm:py-3 sm:text-sm ${
            isOpen
              ? 'border border-[#E5B84B]/60 bg-[#181818] text-[#FCE38A]'
              : 'bg-gold-gradient text-[#0A0A0A] ring-2 ring-[#FCE38A]/80'
          }`}
        >
          {isOpen ? (
            <X className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          )}
          <span className="sm:hidden">{isOpen ? 'Close' : 'Ask AI'}</span>
          <span className="hidden sm:inline">{isOpen ? 'Close Assistant' : 'Ask Shape Arena'}</span>
        </motion.button>
      </div>
    </div>
  );
}
