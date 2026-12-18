import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  CheckCircle2,
  ClipboardList,
  Download,
  Dumbbell,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Instagram,
  LayoutDashboard,
  Lock,
  LogOut,
  MapPin,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import {
  type AchievementItem,
  buildGeneralEnquiryMessage,
  buildWhatsAppUrl,
  clampDarkness,
  defaultSiteConfig,
  extractGoogleMapsEmbedSrc,
  type CustomerReview,
  type FitnessFacility,
  type FitnessPlan,
  type GalleryCategory,
  type GalleryItem,
  type HeroBackgroundPosition,
  normalizeHeroPosition,
  type VideoReview,
} from '../config/siteConfig';
import { type HeroBackgroundSettingsInput, useSiteConfig } from '../context/SiteConfigContext';
import { HeroView } from './HeroSection';

type AdminTab =
  | 'overview'
  | 'hero-bg'
  | 'brand'
  | 'facilities'
  | 'gallery'
  | 'about'
  | 'reviews'
  | 'plans'
  | 'contact';

const AUTH_SESSION_KEY = 'shape_arena_admin_authed_v1';

const FACILITY_CATEGORIES: FitnessFacility['category'][] = [
  'Strength & Gym',
  'Dance & Group',
  'Mind & Core',
  'Coaching & Wellness',
];

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Main Gym',
  'Zumba & Group Fitness',
  'Workout Equipment',
  'Fitness Studio',
];

interface AdminPanelProps {
  onExitAdmin: () => void;
}

function ImageUploadButton({
  label,
  onUploaded,
  onError,
}: {
  label: string;
  onUploaded: (url: string) => void;
  onError?: (error: string) => void;
}) {
  const { uploadImageAsset } = useSiteConfig();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const res = await uploadImageAsset(file);
    setUploading(false);
    e.target.value = '';
    if (res.ok && res.url) {
      onUploaded(res.url);
    } else if (!res.ok) {
      onError?.(res.error ?? 'Failed to upload image. Previous image was preserved.');
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5B84B]/50 bg-[#1B1810] px-3.5 py-2 text-xs font-semibold text-[#FCE38A] transition-colors hover:border-[#F5C542] hover:bg-[#F5C542] hover:text-[#0A0A0A] disabled:opacity-60"
      >
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{uploading ? 'Uploading...' : label}</span>
      </button>
    </>
  );
}

export function AdminPanel({ onExitAdmin }: AdminPanelProps) {
  const {
    config,
    draftConfig,
    setDraftConfig,
    hasUnpublishedChanges,
    lastPublishedAt,
    publishChanges,
    saveHeroBackgroundSettings,
    discardDraft,
    resetToDefaults,
    importConfigJson,
  } = useSiteConfig();

  const [isAuthed, setIsAuthed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [gallerySubTab, setGallerySubTab] = useState<'studio' | 'achievements'>('studio');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [publishing, setPublishing] = useState(false);
  const [savingHeroBg, setSavingHeroBg] = useState(false);
  const [heroUploadError, setHeroUploadError] = useState<string | null>(null);
  const [heroSaveStatus, setHeroSaveStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [heroBgDraft, setHeroBgDraft] = useState<HeroBackgroundSettingsInput>(() => ({
    heroImageUrl: config.media.heroImageUrl,
    heroBackgroundDarkness: clampDarkness(config.media.heroBackgroundDarkness, 45),
    heroBackgroundPosition: normalizeHeroPosition(config.media.heroBackgroundPosition),
  }));

  useEffect(() => {
    setHeroBgDraft({
      heroImageUrl: draftConfig.media.heroImageUrl,
      heroBackgroundDarkness: clampDarkness(draftConfig.media.heroBackgroundDarkness, 45),
      heroBackgroundPosition: normalizeHeroPosition(draftConfig.media.heroBackgroundPosition),
    });
  }, [
    draftConfig.media.heroImageUrl,
    draftConfig.media.heroBackgroundDarkness,
    draftConfig.media.heroBackgroundPosition,
  ]);

  const updateHeroBgDraft = (patch: Partial<HeroBackgroundSettingsInput>) => {
    setHeroBgDraft((prev) => ({ ...prev, ...patch }));
    setDraftConfig((prev) => ({
      ...prev,
      media: {
        ...prev.media,
        ...patch,
      },
    }));
  };
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 5500);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim() === config.admin.passcode) {
      window.sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      setIsAuthed(true);
      setAuthError('');
      setPasscodeInput('');
    } else {
      setAuthError('Incorrect studio passcode. Check src/config/siteConfig.ts.');
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    setIsAuthed(false);
  };

  const handlePublish = async () => {
    setPublishing(true);
    const res = await publishChanges();
    setPublishing(false);
    showToast(res.ok ? 'success' : 'error', res.message);
  };

  const handleReset = async () => {
    const res = await resetToDefaults();
    setHeroBgDraft({
      heroImageUrl: defaultSiteConfig.media.heroImageUrl,
      heroBackgroundDarkness: 45,
      heroBackgroundPosition: 'center',
    });
    setHeroUploadError(null);
    setHeroSaveStatus(null);
    showToast(res.ok ? 'success' : 'error', 'Restored default configuration. ' + res.message);
  };

  const handleHeroBgResetDefault = () => {
    updateHeroBgDraft({
      heroImageUrl: defaultSiteConfig.media.heroImageUrl,
      heroBackgroundDarkness: 45,
      heroBackgroundPosition: 'center',
    });
    setHeroUploadError(null);
    setHeroSaveStatus({
      type: 'success',
      text: 'Preview reset to default (45% darkness, Center position). Click "Save Changes" to apply to live site.',
    });
  };

  const handleHeroBgSave = async () => {
    setSavingHeroBg(true);
    setHeroSaveStatus(null);
    const res = await saveHeroBackgroundSettings(heroBgDraft);
    setSavingHeroBg(false);
    setHeroSaveStatus({
      type: res.ok ? 'success' : 'error',
      text: res.message,
    });
    showToast(res.ok ? 'success' : 'error', res.message);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draftConfig, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'publishedConfig.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Downloaded publishedConfig.json backup.');
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importConfigJson(String(reader.result));
      e.target.value = '';
      if (result.ok) {
        showToast('success', 'Imported JSON into draft. Click "Publish Live Changes" to go live.');
      } else {
        showToast('error', result.error ?? 'Failed to import JSON.');
      }
    };
    reader.readAsText(file);
  };

  if (!isAuthed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090909] px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-3xl border border-[#E5B84B]/40 bg-[#121212] p-8 shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E5B84B]/40 bg-[#E5B84B]/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#FCE38A]">
              <Lock className="h-3.5 w-3.5 text-[#F5C542]" aria-hidden="true" />
              <span>Studio CMS</span>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-300 hover:text-[#FCE38A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Site</span>
            </button>
          </div>

          <h1 className="font-display mt-5 text-2xl font-bold text-white">
            Shape Arena Admin Portal
          </h1>
          <p className="mt-2 text-sm text-neutral-300">
            Manage studio photos, Instagram video reviews, fitness plans, contact details, and
            publish live updates.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-sm font-semibold text-neutral-100">
                Studio Passcode
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-passcode"
                  type={showPasscode ? 'text' : 'password'}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter studio passcode"
                  autoFocus
                  className="min-h-[48px] w-full rounded-xl border border-white/15 bg-[#0A0A0A] px-4 pr-11 text-base text-white placeholder:text-neutral-500 focus:border-[#F5C542] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#F5C542]"
                >
                  {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {authError && <p className="mt-1.5 text-xs font-medium text-red-400">{authError}</p>}
            </div>

            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gold-gradient px-6 py-3 text-sm font-bold text-[#0A0A0A] shadow-lg transition-all hover:brightness-105"
            >
              <span>Unlock Publishing Studio</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const readinessItems = [
    {
      label: 'Official Brand Logo',
      ready: Boolean(draftConfig.brand.logoUrl),
      detail: draftConfig.brand.logoUrl ? 'Official brand logo active' : 'Missing logo URL',
      tab: 'brand' as AdminTab,
    },
    {
      label: 'Hero & Cover Photography',
      ready: Boolean(draftConfig.media.heroImageUrl && draftConfig.media.coverImageUrl),
      detail: 'Hero banner & Instagram cover configured',
      tab: 'brand' as AdminTab,
    },
    {
      label: 'Our Fitness Facilities',
      ready: draftConfig.facilities.length > 0,
      detail:
        draftConfig.facilities.length > 0
          ? `${draftConfig.facilities.length} fitness facilities published`
          : 'No fitness facilities configured',
      tab: 'facilities' as AdminTab,
    },
    {
      label: 'Studio Photo Gallery',
      ready: draftConfig.gallery.length > 0,
      detail: `${draftConfig.gallery.length} studio photos published`,
      tab: 'gallery' as AdminTab,
      subTab: 'studio' as const,
    },
    {
      label: 'Our Achievements (About Us)',
      ready: draftConfig.achievements.length > 0,
      detail: `${draftConfig.achievements.length} achievement highlights published`,
      tab: 'gallery' as AdminTab,
      subTab: 'achievements' as const,
    },
    {
      label: 'About Us & Founder Profile',
      ready: Boolean(draftConfig.about.founderName && draftConfig.about.founderImageUrl),
      detail: `${draftConfig.about.founderName} • Est. ${draftConfig.about.foundedYear}`,
      tab: 'about' as AdminTab,
    },
    {
      label: 'Instagram Video Reels',
      ready: draftConfig.videoReviews.length > 0,
      detail: `${draftConfig.videoReviews.length} video reels active`,
      tab: 'reviews' as AdminTab,
    },
    {
      label: 'Written Customer Reviews',
      ready: draftConfig.reviews.length > 0,
      detail: `${draftConfig.reviews.length} member reviews active`,
      tab: 'reviews' as AdminTab,
    },
    {
      label: 'Membership Plans & Guidelines',
      ready: draftConfig.plans.length > 0,
      detail: `${draftConfig.plans.length} plans • ${draftConfig.studioGuidelines.length} guidelines`,
      tab: 'plans' as AdminTab,
    },
    {
      label: 'WhatsApp, Phone & Instagram',
      ready: Boolean(draftConfig.contact.whatsappNumber && draftConfig.contact.phoneDisplay),
      detail: `Active: ${draftConfig.contact.whatsappDisplay}`,
      tab: 'contact' as AdminTab,
    },
    {
      label: 'Studio Address & Google Maps',
      ready: Boolean(draftConfig.location.googleMapsEmbedUrl),
      detail: 'Address and Google Maps pin configured',
      tab: 'contact' as AdminTab,
    },
  ];

  const inputClass =
    'mt-1.5 min-h-[46px] sm:min-h-[44px] w-full rounded-xl border border-white/15 bg-[#0B0B0B] px-3.5 py-2.5 text-base sm:text-sm text-white placeholder:text-neutral-500 focus:border-[#F5C542] focus:outline-none';

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Publish & Overview', icon: LayoutDashboard },
    { id: 'hero-bg', label: 'Hero Background Settings', icon: SlidersHorizontal },
    { id: 'brand', label: 'Brand & Hero', icon: Sparkles },
    { id: 'facilities', label: 'Fitness Facilities', icon: Dumbbell },
    { id: 'gallery', label: 'Gallery Photos', icon: ImageIcon },
    { id: 'about', label: 'About Us & Founder', icon: Award },
    { id: 'reviews', label: 'Video & Text Reviews', icon: Film },
    { id: 'plans', label: 'Plans & Guidelines', icon: ClipboardList },
    { id: 'contact', label: 'Contact & Location', icon: MapPin },
  ];

  const moveGalleryItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draftConfig.gallery.length) return;
    setDraftConfig((prev) => {
      const next = [...prev.gallery];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, gallery: next };
    });
  };

  const addGalleryItem = () => {
    const newItem: GalleryItem = {
      id: `gallery-${Date.now()}`,
      title: 'New Studio Photo',
      category: 'Main Gym',
      imageUrl: '/images/gallery-main-gym.jpg',
      alt: "Shape Arena Women's Fitness Club studio photo",
      caption: 'Shape Arena Studio',
      aspect: 'landscape',
      isPlaceholder: false,
    };
    setDraftConfig((prev) => ({ ...prev, gallery: [...prev.gallery, newItem] }));
  };

  const renumberFacilities = (items: FitnessFacility[]): FitnessFacility[] =>
    items.map((item, idx) => ({
      ...item,
      number: String(idx + 1).padStart(2, '0'),
    }));

  const moveFacilityItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draftConfig.facilities.length) return;
    setDraftConfig((prev) => {
      const next = [...prev.facilities];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, facilities: renumberFacilities(next) };
    });
  };

  const addFacilityItem = () => {
    setDraftConfig((prev) => {
      const nextIndex = prev.facilities.length + 1;
      const newFacility: FitnessFacility = {
        id: `facility-${Date.now()}`,
        number: String(nextIndex).padStart(2, '0'),
        name: 'New Fitness Program',
        description:
          'Women-only guided fitness training program tailored for strength, energy, and confidence.',
        category: 'Strength & Gym',
        imageUrl: '/images/gallery-main-gym.jpg',
        highlights: ['Guided Coaching', 'All Fitness Levels', 'Women-Only Studio'],
      };
      return { ...prev, facilities: [...prev.facilities, newFacility] };
    });
  };

  const removeFacilityItem = (id: string) => {
    setDraftConfig((prev) => ({
      ...prev,
      facilities: renumberFacilities(prev.facilities.filter((f) => f.id !== id)),
    }));
  };

  const moveAchievementItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draftConfig.achievements.length) return;
    setDraftConfig((prev) => {
      const next = [...prev.achievements];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...prev, achievements: next };
    });
  };

  const addAchievementItem = () => {
    const newItem: AchievementItem = {
      id: `achievement-${Date.now()}`,
      title: 'New Studio Achievement',
      year: String(new Date().getFullYear()),
      caption: 'Celebrated milestone, community event, or member transformation at Shape Arena.',
      imageUrl: '/images/gallery-zumba.jpg',
      isPlaceholder: false,
    };
    setDraftConfig((prev) => ({ ...prev, achievements: [...prev.achievements, newItem] }));
  };

  const addVideoReview = () => {
    const newVideo: VideoReview = {
      id: `video-review-${Date.now()}`,
      memberName: 'New Member Video Story',
      instagramHandle: draftConfig.contact.instagramHandle,
      instagramVideoUrl: draftConfig.contact.instagramUrl,
      coverImageUrl: '/images/gallery-zumba.jpg',
      quote: 'Tap to watch this member transformation story on Instagram.',
      programTag: 'Zumba Reel',
      durationLabel: '0:45 Reel',
      isPlaceholder: false,
    };
    setDraftConfig((prev) => ({ ...prev, videoReviews: [newVideo, ...prev.videoReviews] }));
  };

  const addTextReview = () => {
    const newReview: CustomerReview = {
      id: `review-${Date.now()}`,
      memberName: 'Member Name',
      instagramHandle: '@member_handle',
      instagramPostUrl: draftConfig.contact.instagramUrl,
      programTag: 'Premium Fitness Plan',
      reviewText: 'Share a verified experience from a Shape Arena member.',
      isPlaceholder: false,
    };
    setDraftConfig((prev) => ({ ...prev, reviews: [newReview, ...prev.reviews] }));
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Sticky Top Publishing Bar (Compact on mobile, single-row on desktop) */}
      <header className="sticky top-0 z-40 border-b border-[#E5B84B]/25 bg-[#0D0D0D]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-3 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center justify-between gap-2.5 lg:justify-start lg:gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-neutral-200 transition-colors hover:border-[#F5C542] hover:text-[#FCE38A] sm:px-3.5 sm:py-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">View Live Site</span>
              <span className="xs:hidden sm:hidden">Site</span>
            </button>

            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-sm font-bold text-[#FCE38A] sm:text-lg">
                Shape Arena Publishing CMS
              </h1>
              <p className="truncate text-[11px] text-neutral-400">
                {hasUnpublishedChanges
                  ? 'Unsaved draft changes — click Publish to go live'
                  : lastPublishedAt
                    ? `Published at ${lastPublishedAt}`
                    : 'Live configuration synced'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out of admin"
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full border border-white/15 px-3 py-2 text-xs font-semibold text-neutral-300 hover:border-white/30 hover:text-white lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {hasUnpublishedChanges && (
              <button
                type="button"
                onClick={discardDraft}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-neutral-300 hover:border-red-400/50 hover:text-red-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Discard</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full bg-gold-gradient px-5 py-2 text-xs font-bold text-[#0A0A0A] shadow-[0_6px_22px_rgba(245,197,66,0.28)] transition-all hover:brightness-105 disabled:opacity-60 sm:flex-none sm:text-sm"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{publishing ? 'Publishing...' : 'Publish Live Changes'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out of admin"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-neutral-300 hover:border-white/30 hover:text-white lg:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast feedback */}
      {toast && (
        <div className="mx-auto max-w-7xl px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8">
          <div
            role="status"
            className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm ${
              toast.type === 'success'
                ? 'border-[#E5B84B]/50 bg-[#1B170C] text-[#FCE38A]'
                : 'border-red-500/50 bg-red-950/50 text-red-200'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5C542]" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-3 py-5 sm:gap-7 sm:px-6 sm:py-7 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-8">
        {/* Responsive Navigation: Horizontal pill bar on mobile/tablet, sticky sidebar on desktop */}
        <aside className="lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
          <nav
            aria-label="Admin Sections"
            className="no-scrollbar flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-[#121212] p-2 sm:p-2.5 lg:flex-col lg:space-y-1 lg:overflow-visible lg:p-3"
          >
            {tabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[42px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-left text-xs font-semibold transition-colors sm:text-sm lg:min-h-[44px] lg:w-full lg:gap-3 ${
                    active
                      ? 'bg-gold-gradient text-[#0A0A0A] shadow-sm'
                      : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>

          {/* Desktop Sidebar Quick Actions */}
          <div className="mt-4 hidden space-y-2.5 rounded-2xl border border-white/10 bg-[#121212] p-4 text-xs text-neutral-300 lg:block">
            <p className="font-bold uppercase tracking-[0.16em] text-[#E5B84B]">
              Quick Actions
            </p>
            <a
              href={buildWhatsAppUrl(buildGeneralEnquiryMessage(draftConfig), draftConfig)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 hover:border-[#F5C542]/50 hover:text-[#FCE38A]"
            >
              <span>Test WhatsApp Link</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={handleExportJson}
              className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#0A0A0A] px-3 py-2 hover:border-[#F5C542]/50 hover:text-[#FCE38A]"
            >
              <span>Download Config JSON</span>
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>

        {/* Active Tab Editor */}
        <main className="space-y-6 lg:col-span-9">
          {/* TAB 1: PUBLISH & OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E5B84B]/30 bg-[#121212] p-6">
                <h2 className="font-display text-2xl font-bold text-white">
                  Launch Readiness &amp; Final Publishing
                </h2>
                <p className="mt-1.5 text-sm text-neutral-300">
                  Review every section below. Clicking <strong>Publish Live Changes</strong> updates
                  the live website immediately and saves your config to{' '}
                  <code>src/config/publishedConfig.json</code> when running on Vite.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {readinessItems.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.tab);
                        if ('subTab' in item && item.subTab) {
                          setGallerySubTab(item.subTab);
                        }
                      }}
                      className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0B0B] p-4 text-left transition-colors hover:border-[#E5B84B]/50"
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{item.label}</p>
                        <p className="mt-1 text-xs text-neutral-400">{item.detail}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          item.ready
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {item.ready ? 'Ready' : 'Needs Info'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#121212] p-6">
                <h3 className="font-display text-lg font-bold text-[#FCE38A]">
                  Backup, Import &amp; Reset
                </h3>
                <p className="mt-1 text-xs text-neutral-400">
                  Export your published configuration as JSON for static deployments, restore from a
                  saved JSON file, or reset to initial studio defaults.
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E5B84B]/40 bg-[#0A0A0A] px-4 py-2 text-xs font-semibold text-[#FCE38A] hover:border-[#F5C542]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export publishedConfig.json</span>
                  </button>

                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-white/15 bg-[#0A0A0A] px-4 py-2 text-xs font-semibold text-neutral-200 hover:border-white/35"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Import JSON Backup</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-500/35 bg-red-950/30 px-4 py-2 text-xs font-semibold text-red-300 hover:bg-red-950/50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset to Defaults</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: HERO BACKGROUND SETTINGS */}
          {activeTab === 'hero-bg' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#E5B84B]/30 bg-[#121212] p-4 sm:p-6">
                <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                      Hero Background Settings
                    </h2>
                    <p className="mt-1 text-xs text-neutral-300 sm:text-sm">
                      Upload a hero background image, adjust overlay darkness, and choose background
                      alignment with an instant live preview.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
                    <button
                      type="button"
                      onClick={handleHeroBgResetDefault}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#0B0B0B] px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors hover:border-[#E5B84B] hover:text-[#FCE38A]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset to Default</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleHeroBgSave}
                      disabled={savingHeroBg}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gold-gradient px-5 py-2 text-xs font-bold text-[#0A0A0A] shadow-md transition-all hover:brightness-105 disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>{savingHeroBg ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </div>

                {heroSaveStatus && (
                  <div
                    role="status"
                    className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium sm:text-sm ${
                      heroSaveStatus.type === 'success'
                        ? 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
                        : 'border-red-500/40 bg-red-950/35 text-red-200'
                    }`}
                  >
                    {heroSaveStatus.type === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                    )}
                    <span>{heroSaveStatus.text}</span>
                  </div>
                )}

                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* A. Background Image Upload */}
                  <div className="space-y-4 rounded-xl border border-white/10 bg-[#0B0B0B] p-5 lg:col-span-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-white">Background Image Upload</h3>
                        <p className="text-xs text-neutral-400">
                          PNG, JPG, WebP, or SVG (max 10 MB)
                        </p>
                      </div>
                      <ImageUploadButton
                        label="Upload / Replace Image"
                        onUploaded={(url) => {
                          setHeroUploadError(null);
                          updateHeroBgDraft({ heroImageUrl: url });
                        }}
                        onError={(err) => setHeroUploadError(err)}
                      />
                    </div>

                    {heroUploadError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-200"
                      >
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                        <span>{heroUploadError}</span>
                      </div>
                    )}

                    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#141414]">
                      <img
                        src={heroBgDraft.heroImageUrl}
                        alt="Current selected hero background"
                        className="aspect-video w-full object-cover"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="hero-bg-url-input"
                        className="block text-xs font-semibold text-neutral-300"
                      >
                        Current Image Path or URL
                      </label>
                      <input
                        id="hero-bg-url-input"
                        type="text"
                        value={heroBgDraft.heroImageUrl}
                        onChange={(e) => {
                          setHeroUploadError(null);
                          updateHeroBgDraft({ heroImageUrl: e.target.value });
                        }}
                        placeholder="/images/hero-studio.jpg"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* B. Darkness Slider & C. Background Position */}
                  <div className="flex flex-col justify-between space-y-6 rounded-xl border border-white/10 bg-[#0B0B0B] p-5 lg:col-span-6">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <label
                          htmlFor="hero-darkness-slider"
                          className="text-sm font-bold text-white"
                        >
                          Background Image Darkness
                        </label>
                        <span
                          data-testid="hero-darkness-value"
                          className="rounded-full border border-[#E5B84B]/50 bg-[#1B1810] px-3 py-1 text-xs font-bold text-[#FCE38A]"
                        >
                          {heroBgDraft.heroBackgroundDarkness}%
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-neutral-400">
                        0% = no black overlay, 100% = completely black overlay. Updates live preview
                        instantly.
                      </p>

                      <div className="mt-4">
                        <input
                          id="hero-darkness-slider"
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={heroBgDraft.heroBackgroundDarkness}
                          onChange={(e) =>
                            updateHeroBgDraft({
                              heroBackgroundDarkness: Number(e.target.value),
                            })
                          }
                          className="sa-range-slider h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-neutral-700 accent-[#F5C542]"
                        />
                        <div className="mt-2 flex justify-between text-[11px] font-medium text-neutral-400">
                          <span>0% (Clear)</span>
                          <span>45% (Default)</span>
                          <span>100% (Black)</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-5">
                      <p className="text-sm font-bold text-white">Background Position</p>
                      <p className="mt-1 text-xs text-neutral-400">
                        Choose how the hero photograph aligns horizontally across screen sizes.
                      </p>
                      <div
                        className="mt-3 grid grid-cols-3 gap-2.5"
                        role="group"
                        aria-label="Background Position"
                      >
                        {(['left', 'center', 'right'] as HeroBackgroundPosition[]).map((pos) => {
                          const isSelected = heroBgDraft.heroBackgroundPosition === pos;
                          const label = pos.charAt(0).toUpperCase() + pos.slice(1);
                          return (
                            <button
                              key={pos}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() =>
                                updateHeroBgDraft({
                                  heroBackgroundPosition: pos,
                                })
                              }
                              className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                                isSelected
                                  ? 'border-[#F5C542] bg-[#F5C542] text-[#0A0A0A]'
                                  : 'border-white/15 bg-[#141414] text-neutral-200 hover:border-[#E5B84B]/55'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#141414] p-3.5 text-xs text-neutral-300">
                      Applied overlay CSS:{' '}
                      <code className="text-[#FCE38A]">
                        rgba(0, 0, 0, {(heroBgDraft.heroBackgroundDarkness / 100).toFixed(2)})
                      </code>{' '}
                      • Position:{' '}
                      <code className="text-[#FCE38A]">
                        object-{heroBgDraft.heroBackgroundPosition}
                      </code>
                    </div>
                  </div>
                </div>
              </div>

              {/* D. Live Preview (Desktop & Mobile Viewports) */}
              <div className="rounded-2xl border border-white/10 bg-[#121212] p-4 sm:p-6">
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                      Live Hero Preview
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Preview desktop &amp; mobile layouts in real time without affecting text or
                      button readability.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className="inline-flex rounded-full border border-white/15 bg-[#0B0B0B] p-1"
                      role="group"
                      aria-label="Preview Device Size"
                    >
                      <button
                        type="button"
                        aria-pressed={previewDevice === 'desktop'}
                        onClick={() => setPreviewDevice('desktop')}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          previewDevice === 'desktop'
                            ? 'bg-gold-gradient text-[#0A0A0A]'
                            : 'text-neutral-300 hover:text-white'
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Desktop</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={previewDevice === 'mobile'}
                        onClick={() => setPreviewDevice('mobile')}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          previewDevice === 'mobile'
                            ? 'bg-gold-gradient text-[#0A0A0A]'
                            : 'text-neutral-300 hover:text-white'
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mobile</span>
                      </button>
                    </div>

                    <span className="rounded-full border border-white/15 bg-[#0B0B0B] px-3 py-1.5 text-xs font-medium text-[#FCE38A]">
                      {heroBgDraft.heroBackgroundDarkness}% •{' '}
                      {heroBgDraft.heroBackgroundPosition.charAt(0).toUpperCase() +
                        heroBgDraft.heroBackgroundPosition.slice(1)}
                    </span>
                  </div>
                </div>

                <div
                  className={
                    previewDevice === 'mobile'
                      ? 'mx-auto w-full max-w-[390px] rounded-[1.5rem] border-2 border-[#E5B84B]/40 bg-[#080808] p-1.5 shadow-2xl'
                      : 'w-full'
                  }
                >
                  <HeroView
                    isPreview
                    previewDevice={previewDevice}
                    siteData={{
                      ...draftConfig,
                      media: {
                        ...draftConfig.media,
                        heroImageUrl: heroBgDraft.heroImageUrl,
                        heroBackgroundDarkness: heroBgDraft.heroBackgroundDarkness,
                        heroBackgroundPosition: heroBgDraft.heroBackgroundPosition,
                      },
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BRAND & HERO MEDIA */}
          {activeTab === 'brand' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-[#121212] p-6">
              <h2 className="font-display text-2xl font-bold text-white">
                Brand Identity, Logo &amp; Hero Media
              </h2>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300">
                    Full Brand Name
                  </label>
                  <input
                    type="text"
                    value={draftConfig.brand.name}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, name: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300">
                    Short Brand Name
                  </label>
                  <input
                    type="text"
                    value={draftConfig.brand.shortName}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, shortName: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300">
                    Positioning Label
                  </label>
                  <input
                    type="text"
                    value={draftConfig.brand.positioning}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, positioning: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={draftConfig.brand.tagline}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        brand: { ...p.brand, tagline: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300">
                  Hero Visual Highlight Banner
                </label>
                <input
                  type="text"
                  value={draftConfig.brand.highlightPill}
                  onChange={(e) =>
                    setDraftConfig((p) => ({
                      ...p,
                      brand: { ...p.brand, highlightPill: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>

              {/* Official Logo */}
              <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#E5B84B] bg-[#FAF7F0] p-1">
                      <img
                        src={draftConfig.brand.logoUrl}
                        alt="Logo preview"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Studio Logo Asset</p>
                      <p className="text-xs text-neutral-400">
                        Currently using extracted Shape Arena emblem
                      </p>
                    </div>
                  </div>
                  <ImageUploadButton
                    label="Upload New Logo"
                    onError={(err) => showToast('error', err)}
                    onUploaded={(url) =>
                      setDraftConfig((p) => ({ ...p, brand: { ...p.brand, logoUrl: url } }))
                    }
                  />
                </div>
                <input
                  type="text"
                  value={draftConfig.brand.logoUrl}
                  onChange={(e) =>
                    setDraftConfig((p) => ({
                      ...p,
                      brand: { ...p.brand, logoUrl: e.target.value },
                    }))
                  }
                  placeholder="/images/shape-arena-logo.png"
                  className={inputClass}
                />
              </div>

              {/* Hero Image & Cover Image */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white">Hero Background Photo</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('hero-bg')}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#E5B84B]/50 bg-[#1B1810] px-3 py-1.5 text-xs font-semibold text-[#FCE38A] hover:border-[#F5C542] hover:bg-[#F5C542] hover:text-[#0A0A0A]"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hero Background Settings</span>
                    </button>
                  </div>
                  <img
                    src={config.media.heroImageUrl}
                    alt="Hero preview"
                    className="aspect-video w-full rounded-lg object-cover"
                  />
                  <p className="text-xs text-neutral-400">
                    Active settings: <strong className="text-[#FCE38A]">{config.media.heroBackgroundDarkness}%</strong> darkness •{' '}
                    <strong className="text-[#FCE38A] capitalize">{config.media.heroBackgroundPosition}</strong> position.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#0B0B0B] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-white">Featured Instagram Cover</p>
                    <ImageUploadButton
                      label="Upload Photo"
                      onError={(err) => showToast('error', err)}
                      onUploaded={(url) =>
                        setDraftConfig((p) => ({
                          ...p,
                          media: {
                            ...p.media,
                            coverImageUrl: url,
                            coverImageIsPlaceholder: false,
                          },
                        }))
                      }
                    />
                  </div>
                  <img
                    src={draftConfig.media.coverImageUrl}
                    alt="Cover preview"
                    className="aspect-video w-full rounded-lg object-cover"
                  />
                  <input
                    type="text"
                    value={draftConfig.media.coverImageUrl}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        media: {
                          ...p.media,
                          coverImageUrl: e.target.value,
                          coverImageIsPlaceholder: false,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Cover Image Description (Alt Text)
                    </label>
                    <input
                      type="text"
                      value={draftConfig.media.coverImageAlt}
                      onChange={(e) =>
                        setDraftConfig((p) => ({
                          ...p,
                          media: { ...p.media, coverImageAlt: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: OUR FITNESS FACILITIES */}
          {activeTab === 'facilities' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Our Fitness Facilities ({draftConfig.facilities.length})
                  </h2>
                  <p className="mt-1 text-sm text-neutral-300">
                    Add, remove, reorder, update facility descriptions &amp; highlights, and upload
                    real photos shown on the Home page.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="#facilities"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-[#0B0B0B] px-4 py-2 text-xs font-semibold text-neutral-200 hover:border-[#F5C542] hover:text-[#FCE38A]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>View Section</span>
                  </a>
                  <button
                    type="button"
                    onClick={addFacilityItem}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Facility</span>
                  </button>
                </div>
              </div>

              {draftConfig.facilities.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-[#121212] p-8 text-center">
                  <p className="text-sm text-neutral-300">
                    No fitness facilities configured yet. Click &ldquo;Add Facility&rdquo; above to
                    create your first program card.
                  </p>
                </div>
              ) : (
                draftConfig.facilities.map((facility, idx) => (
                  <div
                    key={facility.id}
                    className="grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-[#121212] p-5 md:grid-cols-12"
                  >
                    <div className="space-y-3 md:col-span-4">
                      <img
                        src={facility.imageUrl}
                        alt={facility.name}
                        className="aspect-[4/3] w-full rounded-xl border border-white/10 object-cover"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <ImageUploadButton
                          label="Change Photo"
                          onError={(err) => showToast('error', err)}
                          onUploaded={(url) =>
                            setDraftConfig((p) => ({
                              ...p,
                              facilities: p.facilities.map((f) =>
                                f.id === facility.id ? { ...f, imageUrl: url } : f
                              ),
                            }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() => moveFacilityItem(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${facility.name} up`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B0B0B] text-neutral-300 hover:border-[#F5C542] disabled:opacity-40"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveFacilityItem(idx, 1)}
                          disabled={idx === draftConfig.facilities.length - 1}
                          aria-label={`Move ${facility.name} down`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B0B0B] text-neutral-300 hover:border-[#F5C542] disabled:opacity-40"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFacilityItem(facility.id)}
                          aria-label={`Remove ${facility.name}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/30 px-2.5 text-xs font-semibold text-red-300 hover:bg-red-950/60"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:col-span-8">
                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Facility Name
                        </label>
                        <input
                          type="text"
                          value={facility.name}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              facilities: p.facilities.map((f) =>
                                f.id === facility.id ? { ...f, name: e.target.value } : f
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Category
                        </label>
                        <select
                          value={facility.category}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              facilities: p.facilities.map((f) =>
                                f.id === facility.id
                                  ? {
                                      ...f,
                                      category: e.target.value as FitnessFacility['category'],
                                    }
                                  : f
                              ),
                            }))
                          }
                          className={inputClass}
                        >
                          {FACILITY_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Number Badge
                        </label>
                        <input
                          type="text"
                          value={facility.number}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              facilities: p.facilities.map((f) =>
                                f.id === facility.id ? { ...f, number: e.target.value } : f
                              ),
                            }))
                          }
                          placeholder="01"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Image URL / Path
                        </label>
                        <input
                          type="text"
                          value={facility.imageUrl}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              facilities: p.facilities.map((f) =>
                                f.id === facility.id ? { ...f, imageUrl: e.target.value } : f
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-neutral-300">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={facility.description}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              facilities: p.facilities.map((f) =>
                                f.id === facility.id ? { ...f, description: e.target.value } : f
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-neutral-300">
                          Highlights (one bullet per line)
                        </label>
                        <textarea
                          rows={3}
                          value={facility.highlights.join('\n')}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              facilities: p.facilities.map((f) =>
                                f.id === facility.id
                                  ? { ...f, highlights: e.target.value.split('\n') }
                                  : f
                              ),
                            }))
                          }
                          placeholder="Full Body Toning&#10;Coach Supervision&#10;Women-Only Floor"
                          className={`${inputClass} min-h-[84px]`}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 4: GALLERY PHOTOS & OUR ACHIEVEMENTS */}
          {activeTab === 'gallery' && (
            <div className="space-y-5">
              {/* Gallery Section Switcher */}
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#121212] p-2">
                <button
                  type="button"
                  onClick={() => setGallerySubTab('studio')}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    gallerySubTab === 'studio'
                      ? 'bg-gold-gradient text-[#0A0A0A] shadow'
                      : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <ImageIcon className="h-4 w-4" />
                  <span>Studio Gallery ({draftConfig.gallery.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setGallerySubTab('achievements')}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    gallerySubTab === 'achievements'
                      ? 'bg-gold-gradient text-[#0A0A0A] shadow'
                      : 'text-neutral-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Trophy className="h-4 w-4" />
                  <span>Our Achievements ({draftConfig.achievements.length})</span>
                </button>
              </div>

              {gallerySubTab === 'studio' ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-6">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">
                        Gym &amp; Zumba Photo Gallery ({draftConfig.gallery.length})
                      </h2>
                      <p className="mt-1 text-sm text-neutral-300">
                        Upload real studio photographs, categorize them, reorder cards, or remove items.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addGalleryItem}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A]"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Gallery Photo</span>
                    </button>
                  </div>

                  {draftConfig.gallery.map((item, idx) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-[#121212] p-5 md:grid-cols-12"
                    >
                      <div className="space-y-3 md:col-span-4">
                        <img
                          src={item.imageUrl}
                          alt={item.alt}
                          className="aspect-[4/3] w-full rounded-xl object-cover border border-white/10"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <ImageUploadButton
                            label="Replace Photo"
                            onError={(err) => showToast('error', err)}
                            onUploaded={(url) =>
                              setDraftConfig((p) => ({
                                ...p,
                                gallery: p.gallery.map((g) =>
                                  g.id === item.id ? { ...g, imageUrl: url, isPlaceholder: false } : g
                                ),
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move photo up"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B0B0B] text-neutral-300 hover:border-[#F5C542] disabled:opacity-40"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryItem(idx, 1)}
                            disabled={idx === draftConfig.gallery.length - 1}
                            aria-label="Move photo down"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B0B0B] text-neutral-300 hover:border-[#F5C542] disabled:opacity-40"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDraftConfig((p) => ({
                                ...p,
                                gallery: p.gallery.filter((g) => g.id !== item.id),
                              }))
                            }
                            aria-label="Delete photo"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/35 bg-red-950/30 text-red-300 hover:bg-red-950/60"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:col-span-8">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-300">Title</label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              setDraftConfig((p) => ({
                                ...p,
                                gallery: p.gallery.map((g) =>
                                  g.id === item.id ? { ...g, title: e.target.value } : g
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300">Category</label>
                          <select
                            value={item.category}
                            onChange={(e) =>
                              setDraftConfig((p) => ({
                                ...p,
                                gallery: p.gallery.map((g) =>
                                  g.id === item.id
                                    ? { ...g, category: e.target.value as GalleryCategory }
                                    : g
                                ),
                              }))
                            }
                            className={inputClass}
                          >
                            {GALLERY_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300">
                            Grid Span
                          </label>
                          <select
                            value={item.aspect}
                            onChange={(e) =>
                              setDraftConfig((p) => ({
                                ...p,
                                gallery: p.gallery.map((g) =>
                                  g.id === item.id
                                    ? { ...g, aspect: e.target.value as 'wide' | 'landscape' }
                                    : g
                                ),
                              }))
                            }
                            className={inputClass}
                          >
                            <option value="wide">Wide (7 cols)</option>
                            <option value="landscape">Standard (5 cols)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-neutral-300">
                            Image URL / Path
                          </label>
                          <input
                            type="text"
                            value={item.imageUrl}
                            onChange={(e) =>
                              setDraftConfig((p) => ({
                                ...p,
                                gallery: p.gallery.map((g) =>
                                  g.id === item.id ? { ...g, imageUrl: e.target.value } : g
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-neutral-300">
                            Lightbox Caption &amp; Alt Description
                          </label>
                          <input
                            type="text"
                            value={item.caption}
                            onChange={(e) =>
                              setDraftConfig((p) => ({
                                ...p,
                                gallery: p.gallery.map((g) =>
                                  g.id === item.id
                                    ? { ...g, caption: e.target.value, alt: e.target.value }
                                    : g
                                ),
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-6">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-white">
                        Our Achievements Gallery ({draftConfig.achievements.length})
                      </h2>
                      <p className="mt-1 text-sm text-neutral-300">
                        Manage photos shown inside the &ldquo;Our Achievements&rdquo; gallery on the About Us page.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href="#/about"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-[#0B0B0B] px-4 py-2 text-xs font-semibold text-neutral-200 hover:border-[#F5C542] hover:text-[#FCE38A]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>View About Us</span>
                      </a>
                      <button
                        type="button"
                        onClick={addAchievementItem}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A]"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Achievement Photo</span>
                      </button>
                    </div>
                  </div>

                  {draftConfig.achievements.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-white/15 bg-[#121212] p-8 text-center">
                      <p className="text-sm text-neutral-300">
                        No achievement photos yet. Click &ldquo;Add Achievement Photo&rdquo; above to showcase studio awards, certifications, or member milestones.
                      </p>
                    </div>
                  ) : (
                    draftConfig.achievements.map((item, idx) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-[#121212] p-5 md:grid-cols-12"
                      >
                        <div className="space-y-3 md:col-span-4">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="aspect-[4/3] w-full rounded-xl border border-white/10 object-cover"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <ImageUploadButton
                              label="Replace Photo"
                              onError={(err) => showToast('error', err)}
                              onUploaded={(url) =>
                                setDraftConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.map((a) =>
                                    a.id === item.id ? { ...a, imageUrl: url, isPlaceholder: false } : a
                                  ),
                                }))
                              }
                            />
                            <button
                              type="button"
                              onClick={() => moveAchievementItem(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move achievement up"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B0B0B] text-neutral-300 hover:border-[#F5C542] disabled:opacity-40"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveAchievementItem(idx, 1)}
                              disabled={idx === draftConfig.achievements.length - 1}
                              aria-label="Move achievement down"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0B0B0B] text-neutral-300 hover:border-[#F5C542] disabled:opacity-40"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.filter((a) => a.id !== item.id),
                                }))
                              }
                              aria-label="Delete achievement"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/35 bg-red-950/30 text-red-300 hover:bg-red-950/60"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:col-span-8">
                          <div>
                            <label className="block text-xs font-semibold text-neutral-300">
                              Achievement Title
                            </label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                setDraftConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.map((a) =>
                                    a.id === item.id ? { ...a, title: e.target.value } : a
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-neutral-300">
                              Year / Badge Label
                            </label>
                            <input
                              type="text"
                              value={item.year}
                              onChange={(e) =>
                                setDraftConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.map((a) =>
                                    a.id === item.id ? { ...a, year: e.target.value } : a
                                  ),
                                }))
                              }
                              placeholder="e.g. 2026 or 14+ Years"
                              className={inputClass}
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-neutral-300">
                              Image URL / Path
                            </label>
                            <input
                              type="text"
                              value={item.imageUrl}
                              onChange={(e) =>
                                setDraftConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.map((a) =>
                                    a.id === item.id ? { ...a, imageUrl: e.target.value } : a
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-neutral-300">
                              Caption / Story
                            </label>
                            <textarea
                              rows={2}
                              value={item.caption}
                              onChange={(e) =>
                                setDraftConfig((p) => ({
                                  ...p,
                                  achievements: p.achievements.map((a) =>
                                    a.id === item.id ? { ...a, caption: e.target.value } : a
                                  ),
                                }))
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 5: ABOUT US & FOUNDER */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    About Us &amp; Founder Profile
                  </h2>
                  <p className="mt-1 text-sm text-neutral-300">
                    Update Founder photo, qualifications, studio history year, mission cards, and
                    Why Choose highlights shown on the About Us page.
                  </p>
                </div>
                <a
                  href="#/about"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 bg-[#0B0B0B] px-4 py-2 text-xs font-semibold text-neutral-200 hover:border-[#F5C542] hover:text-[#FCE38A]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>View About Us</span>
                </a>
              </div>

              {/* Founder Portrait & Core Info */}
              <div className="grid grid-cols-1 gap-6 rounded-2xl border border-white/10 bg-[#121212] p-6 md:grid-cols-12">
                <div className="space-y-3 md:col-span-4">
                  <img
                    src={draftConfig.about.founderImageUrl}
                    alt={draftConfig.about.founderName}
                    className="aspect-[3/4] w-full rounded-xl border border-white/10 object-cover object-top"
                  />
                  <ImageUploadButton
                    label="Change Founder Photo"
                    onError={(err) => showToast('error', err)}
                    onUploaded={(url) =>
                      setDraftConfig((p) => ({
                        ...p,
                        about: { ...p.about, founderImageUrl: url },
                      }))
                    }
                  />
                </div>

                <div className="space-y-4 md:col-span-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Founder Full Name
                      </label>
                      <input
                        type="text"
                        value={draftConfig.about.founderName}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            about: { ...p.about, founderName: e.target.value },
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Founded Year
                      </label>
                      <input
                        type="text"
                        value={draftConfig.about.foundedYear}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            about: { ...p.about, foundedYear: e.target.value },
                          }))
                        }
                        placeholder="2012"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Founder Role / Title Line
                    </label>
                    <input
                      type="text"
                      value={draftConfig.about.founderRole}
                      onChange={(e) =>
                        setDraftConfig((p) => ({
                          ...p,
                          about: { ...p.about, founderRole: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Founder Photo URL / Path
                    </label>
                    <input
                      type="text"
                      value={draftConfig.about.founderImageUrl}
                      onChange={(e) =>
                        setDraftConfig((p) => ({
                          ...p,
                          about: { ...p.about, founderImageUrl: e.target.value },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Professional Qualifications (one per line)
                    </label>
                    <textarea
                      rows={4}
                      value={draftConfig.about.qualifications.join('\n')}
                      onChange={(e) =>
                        setDraftConfig((p) => ({
                          ...p,
                          about: {
                            ...p.about,
                            qualifications: e.target.value.split('\n'),
                          },
                        }))
                      }
                      className={`${inputClass} min-h-[110px]`}
                    />
                  </div>
                </div>
              </div>

              {/* Our Mission Cards */}
              <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121212] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#FCE38A]">
                      Our Mission Pillars ({draftConfig.about.missionItems.length})
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Edit, add, or remove mission cards shown in Chapter 03 on About Us.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftConfig((p) => ({
                        ...p,
                        about: {
                          ...p.about,
                          missionItems: [
                            ...p.about.missionItems,
                            {
                              title: 'New Mission Pillar',
                              description: 'Describe how Shape Arena empowers members.',
                            },
                          ],
                        },
                      }))
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Mission Pillar</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {draftConfig.about.missionItems.map((m, idx) => (
                    <div
                      key={idx}
                      className="space-y-3 rounded-xl border border-white/10 bg-[#0B0B0B] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#F5C542]">
                          Pillar {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                missionItems: p.about.missionItems.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          aria-label={`Remove mission pillar ${m.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/35 bg-red-950/30 text-red-300 hover:bg-red-950/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={m.title}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              missionItems: p.about.missionItems.map((item, i) =>
                                i === idx ? { ...item, title: e.target.value } : item
                              ),
                            },
                          }))
                        }
                        placeholder="Mission title"
                        className={inputClass}
                      />
                      <textarea
                        rows={2}
                        value={m.description}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              missionItems: p.about.missionItems.map((item, i) =>
                                i === idx ? { ...item, description: e.target.value } : item
                              ),
                            },
                          }))
                        }
                        placeholder="Mission description"
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Why Choose Shape Arena */}
              <div className="rounded-2xl border border-white/10 bg-[#121212] p-6">
                <label className="block font-display text-xl font-bold text-white">
                  Why Choose Shape Arena? (one point per line)
                </label>
                <p className="mt-1 text-xs text-neutral-400">
                  Displayed in the Why Choose chapter on the About Us page.
                </p>
                <textarea
                  rows={5}
                  value={draftConfig.about.whyChoosePoints.join('\n')}
                  onChange={(e) =>
                    setDraftConfig((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        whyChoosePoints: e.target.value.split('\n'),
                      },
                    }))
                  }
                  className={`${inputClass} mt-3 min-h-[140px]`}
                />
              </div>
            </div>
          )}

          {/* TAB 4: VIDEO & WRITTEN REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-8">
              {/* Video Reviews Manager */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5B84B]/30 bg-[#121212] p-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E5B84B]">
                      Instagram Video Template
                    </p>
                    <h2 className="font-display mt-1 text-2xl font-bold text-white">
                      Video Reviews ({draftConfig.videoReviews.length})
                    </h2>
                    <p className="mt-1 text-sm text-neutral-300">
                      Upload a cover photo and paste the Instagram Reel/Video URL. Clicking the
                      cover card on the website opens that Instagram video directly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addVideoReview}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Video Review</span>
                  </button>
                </div>

                {draftConfig.videoReviews.map((video) => (
                  <div
                    key={video.id}
                    className="grid grid-cols-1 gap-5 rounded-2xl border border-white/10 bg-[#121212] p-5 md:grid-cols-12"
                  >
                    <div className="space-y-3 md:col-span-4">
                      <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-white/10 bg-black">
                        <img
                          src={video.coverImageUrl}
                          alt={video.memberName}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-2.5 top-2.5 rounded-full bg-[#0A0A0A]/80 px-2.5 py-1 text-[10px] font-bold text-[#FCE38A]">
                          Cover Preview
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <ImageUploadButton
                          label="Upload Cover Photo"
                          onError={(err) => showToast('error', err)}
                          onUploaded={(url) =>
                            setDraftConfig((p) => ({
                              ...p,
                              videoReviews: p.videoReviews.map((v) =>
                                v.id === video.id
                                  ? { ...v, coverImageUrl: url, isPlaceholder: false }
                                  : v
                              ),
                            }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig((p) => ({
                              ...p,
                              videoReviews: p.videoReviews.filter((v) => v.id !== video.id),
                            }))
                          }
                          aria-label="Remove video review"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-red-500/35 bg-red-950/30 text-red-300 hover:bg-red-950/60"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:col-span-8">
                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Member Name / Title
                        </label>
                        <input
                          type="text"
                          value={video.memberName}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              videoReviews: p.videoReviews.map((v) =>
                                v.id === video.id ? { ...v, memberName: e.target.value } : v
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Instagram Handle
                        </label>
                        <input
                          type="text"
                          value={video.instagramHandle}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              videoReviews: p.videoReviews.map((v) =>
                                v.id === video.id ? { ...v, instagramHandle: e.target.value } : v
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#FCE38A]">
                          Instagram Video / Reel Link (Redirect URL on Click)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="url"
                            value={video.instagramVideoUrl}
                            onChange={(e) =>
                              setDraftConfig((p) => ({
                                ...p,
                                videoReviews: p.videoReviews.map((v) =>
                                  v.id === video.id
                                    ? { ...v, instagramVideoUrl: e.target.value }
                                    : v
                                ),
                              }))
                            }
                            placeholder="https://www.instagram.com/reel/..."
                            className={inputClass}
                          />
                          <a
                            href={video.instagramVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[#E5B84B]/45 px-3 text-xs font-semibold text-[#FCE38A] hover:bg-[#E5B84B]/10"
                          >
                            <Instagram className="h-3.5 w-3.5" />
                            <span>Test</span>
                          </a>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Program Badge
                        </label>
                        <input
                          type="text"
                          value={video.programTag}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              videoReviews: p.videoReviews.map((v) =>
                                v.id === video.id ? { ...v, programTag: e.target.value } : v
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Duration Label (Optional)
                        </label>
                        <input
                          type="text"
                          value={video.durationLabel ?? ''}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              videoReviews: p.videoReviews.map((v) =>
                                v.id === video.id ? { ...v, durationLabel: e.target.value } : v
                              ),
                            }))
                          }
                          placeholder="e.g. 0:45 Reel"
                          className={inputClass}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-neutral-300">
                          Cover Quote / Caption
                        </label>
                        <textarea
                          rows={2}
                          value={video.quote}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              videoReviews: p.videoReviews.map((v) =>
                                v.id === video.id ? { ...v, quote: e.target.value } : v
                              ),
                            }))
                          }
                          className={`${inputClass} min-h-[72px]`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Written Reviews Manager */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121212] p-6">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white">
                      Written Customer Reviews ({draftConfig.reviews.length})
                    </h3>
                    <p className="mt-1 text-sm text-neutral-300">
                      Add verified member testimonials supplied by Shape Arena.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addTextReview}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#E5B84B]/60 px-4 py-2 text-xs font-bold text-[#FCE38A] hover:bg-[#E5B84B]/10"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Text Review</span>
                  </button>
                </div>

                {draftConfig.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="space-y-3 rounded-2xl border border-white/10 bg-[#121212] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm font-bold text-[#FCE38A]">{rev.memberName}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftConfig((p) => ({
                            ...p,
                            reviews: p.reviews.filter((r) => r.id !== rev.id),
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-red-500/35 px-2.5 py-1 text-xs text-red-300 hover:bg-red-950/50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Member Name
                        </label>
                        <input
                          type="text"
                          value={rev.memberName}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              reviews: p.reviews.map((r) =>
                                r.id === rev.id ? { ...r, memberName: e.target.value } : r
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Instagram Handle
                        </label>
                        <input
                          type="text"
                          value={rev.instagramHandle ?? ''}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              reviews: p.reviews.map((r) =>
                                r.id === rev.id ? { ...r, instagramHandle: e.target.value } : r
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-neutral-300">
                          Program Tag
                        </label>
                        <input
                          type="text"
                          value={rev.programTag ?? ''}
                          onChange={(e) =>
                            setDraftConfig((p) => ({
                              ...p,
                              reviews: p.reviews.map((r) =>
                                r.id === rev.id ? { ...r, programTag: e.target.value } : r
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Review Quote
                      </label>
                      <textarea
                        rows={2}
                        value={rev.reviewText}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            reviews: p.reviews.map((r) =>
                              r.id === rev.id ? { ...r, reviewText: e.target.value } : r
                            ),
                          }))
                        }
                        className={`${inputClass} min-h-[72px]`}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                      <ImageUploadButton
                        label={rev.avatarUrl ? 'Change Member Photo' : 'Upload Member Photo'}
                        onError={(err) => showToast('error', err)}
                        onUploaded={(url) =>
                          setDraftConfig((p) => ({
                            ...p,
                            reviews: p.reviews.map((r) =>
                              r.id === rev.id ? { ...r, avatarUrl: url, isPlaceholder: false } : r
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: PLANS & GUIDELINES (NO PRICING) */}
          {activeTab === 'plans' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5B84B]/30 bg-[#121212] p-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Fitness Plans &amp; Studio Guidelines ({draftConfig.plans.length})
                  </h2>
                  <p className="mt-1 text-sm text-neutral-300">
                    Add, remove, or customize plans, durations, included/excluded benefits, CTA labels,
                    and studio guidelines.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const newPlan: FitnessPlan = {
                      id: `plan-${Date.now()}`,
                      name: 'New Membership Plan',
                      subtitle: 'Custom Studio Program',
                      durations: ['1 Month', '3 Months', '6 Months', 'Annual Plan'],
                      includedFeatures: ['Guided studio access', 'Women-only environment'],
                      excludedFeatures: [],
                      ctaLabel: 'Enquire About This Plan',
                    };
                    setDraftConfig((p) => ({ ...p, plans: [...p.plans, newPlan] }));
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Plan</span>
                </button>
              </div>

              {draftConfig.plans.map((plan) => (
                <div
                  key={plan.id}
                  className="space-y-4 rounded-2xl border border-white/10 bg-[#121212] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#FCE38A]">
                      <input
                        type="checkbox"
                        checked={Boolean(plan.isFeatured)}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id ? { ...pl, isFeatured: e.target.checked } : pl
                            ),
                          }))
                        }
                        className="accent-[#F5C542]"
                      />
                      <span>Highlight as Featured Plan</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftConfig((p) => ({
                          ...p,
                          plans: p.plans.filter((pl) => pl.id !== plan.id),
                        }))
                      }
                      aria-label={`Remove ${plan.name}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/30 px-3 text-xs font-semibold text-red-300 hover:bg-red-950/60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove Plan</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Plan Name
                      </label>
                      <input
                        type="text"
                        value={plan.name}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id ? { ...pl, name: e.target.value } : pl
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Subtitle
                      </label>
                      <input
                        type="text"
                        value={plan.subtitle}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id ? { ...pl, subtitle: e.target.value } : pl
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Badge (Optional)
                      </label>
                      <input
                        type="text"
                        value={plan.badge ?? ''}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id
                                ? { ...pl, badge: e.target.value || undefined }
                                : pl
                            ),
                          }))
                        }
                        placeholder="e.g. Best Value"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Button Label
                      </label>
                      <input
                        type="text"
                        value={plan.ctaLabel}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id ? { ...pl, ctaLabel: e.target.value } : pl
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Durations (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={plan.durations.join('\n')}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id
                                ? { ...pl, durations: e.target.value.split('\n') }
                                : pl
                            ),
                          }))
                        }
                        className={`${inputClass} min-h-[100px]`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Included Features (one per line)
                      </label>
                      <textarea
                        rows={4}
                        value={plan.includedFeatures.join('\n')}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id
                                ? { ...pl, includedFeatures: e.target.value.split('\n') }
                                : pl
                            ),
                          }))
                        }
                        className={`${inputClass} min-h-[100px]`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300">
                        Excluded Notes (one per line, optional)
                      </label>
                      <textarea
                        rows={4}
                        value={(plan.excludedFeatures ?? []).join('\n')}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            plans: p.plans.map((pl) =>
                              pl.id === plan.id
                                ? { ...pl, excludedFeatures: e.target.value.split('\n') }
                                : pl
                            ),
                          }))
                        }
                        className={`${inputClass} min-h-[100px]`}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {/* Studio Guidelines Editor */}
              <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121212] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#FCE38A]">
                      Studio Terms &amp; General Guidelines ({draftConfig.studioGuidelines.length})
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Edit, add, or remove rules shown beneath the plans grid.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftConfig((p) => ({
                        ...p,
                        studioGuidelines: [
                          ...p.studioGuidelines,
                          {
                            title: 'New Studio Guideline',
                            description: 'Add clear studio policy details here.',
                          },
                        ],
                      }))
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-gold-gradient px-4 py-2 text-xs font-bold text-[#0A0A0A]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Guideline</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {draftConfig.studioGuidelines.map((guide, idx) => (
                    <div
                      key={idx}
                      className="space-y-3 rounded-xl border border-white/10 bg-[#0B0B0B] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#F5C542]">
                          Guideline {String(idx + 1).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftConfig((p) => ({
                              ...p,
                              studioGuidelines: p.studioGuidelines.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label={`Remove guideline ${guide.title}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/35 bg-red-950/30 text-red-300 hover:bg-red-950/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={guide.title}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            studioGuidelines: p.studioGuidelines.map((g, i) =>
                              i === idx ? { ...g, title: e.target.value } : g
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                      <textarea
                        rows={2}
                        value={guide.description}
                        onChange={(e) =>
                          setDraftConfig((p) => ({
                            ...p,
                            studioGuidelines: p.studioGuidelines.map((g, i) =>
                              i === idx ? { ...g, description: e.target.value } : g
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: CONTACT & LOCATION */}
          {activeTab === 'contact' && (
            <div className="space-y-6 rounded-2xl border border-white/10 bg-[#121212] p-6">
              <h2 className="font-display text-2xl font-bold text-white">
                Contact Details, Google Maps &amp; Security
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    WhatsApp Number (Country code + digits only)
                  </label>
                  <input
                    type="text"
                    value={draftConfig.contact.whatsappNumber}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: {
                          ...p.contact,
                          whatsappNumber: e.target.value,
                          isContactPlaceholder: false,
                        },
                      }))
                    }
                    placeholder="919876543210"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    WhatsApp Display Text
                  </label>
                  <input
                    type="text"
                    value={draftConfig.contact.whatsappDisplay}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: {
                          ...p.contact,
                          whatsappDisplay: e.target.value,
                          isContactPlaceholder: false,
                        },
                      }))
                    }
                    placeholder="+91 98765 43210"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Phone Display Text
                  </label>
                  <input
                    type="text"
                    value={draftConfig.contact.phoneDisplay}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: {
                          ...p.contact,
                          phoneDisplay: e.target.value,
                          isContactPlaceholder: false,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Phone Call Link (tel:+91...)
                  </label>
                  <input
                    type="text"
                    value={draftConfig.contact.phoneHref}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, phoneHref: e.target.value },
                      }))
                    }
                    placeholder="tel:+919876543210"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Instagram Profile URL
                  </label>
                  <input
                    type="url"
                    value={draftConfig.contact.instagramUrl}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, instagramUrl: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Instagram Handle
                  </label>
                  <input
                    type="text"
                    value={draftConfig.contact.instagramHandle}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, instagramHandle: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={draftConfig.contact.email}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, email: e.target.value },
                      }))
                    }
                    placeholder="hello@shapearena.in"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Studio Hours
                  </label>
                  <input
                    type="text"
                    value={draftConfig.contact.studioHours}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        contact: { ...p.contact, studioHours: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="border-t border-white/10 pt-5 space-y-4">
                <h3 className="font-display text-lg font-bold text-[#FCE38A]">
                  Location &amp; Google Maps
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Studio Display Name
                    </label>
                    <input
                      type="text"
                      value={draftConfig.location.studioName}
                      onChange={(e) =>
                        setDraftConfig((p) => ({
                          ...p,
                          location: {
                            ...p.location,
                            studioName: e.target.value,
                            isLocationPlaceholder: false,
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Landmark / Sub-note
                    </label>
                    <input
                      type="text"
                      value={draftConfig.location.landmarkNote}
                      onChange={(e) =>
                        setDraftConfig((p) => ({
                          ...p,
                          location: {
                            ...p.location,
                            landmarkNote: e.target.value,
                            isLocationPlaceholder: false,
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Complete Studio Address (one line per row)
                  </label>
                  <textarea
                    rows={2}
                    value={draftConfig.location.addressLines.join('\n')}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        location: {
                          ...p.location,
                          addressLines: e.target.value.split('\n'),
                          isLocationPlaceholder: false,
                        },
                      }))
                    }
                    className={`${inputClass} min-h-[72px]`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Google Maps Embed URL or &lt;iframe&gt; Code
                  </label>
                  <input
                    type="text"
                    value={draftConfig.location.googleMapsEmbedUrl}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const extracted = /<iframe/i.test(raw)
                        ? extractGoogleMapsEmbedSrc(raw) || raw
                        : raw.trim();
                      setDraftConfig((p) => ({
                        ...p,
                        location: {
                          ...p.location,
                          googleMapsEmbedUrl: extracted,
                          isLocationPlaceholder: false,
                        },
                      }));
                    }}
                    placeholder="Paste https://www.google.com/maps/embed?pb=... or full <iframe> tag"
                    className={inputClass}
                  />
                  <p className="mt-1 text-[11px] text-neutral-400">
                    Accepts either the embed URL or the full &lt;iframe&gt; code copied from Google Maps.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Google Maps Directions URL
                  </label>
                  <input
                    type="url"
                    value={draftConfig.location.googleMapsDirectionsUrl}
                    onChange={(e) =>
                      setDraftConfig((p) => ({
                        ...p,
                        location: {
                          ...p.location,
                          googleMapsDirectionsUrl: e.target.value,
                          isLocationPlaceholder: false,
                        },
                      }))
                    }
                    placeholder="https://maps.app.goo.gl/..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <label className="block text-xs font-semibold text-neutral-300">
                  Admin Portal Passcode
                </label>
                <input
                  type="text"
                  value={draftConfig.admin.passcode}
                  onChange={(e) =>
                    setDraftConfig((p) => ({
                      ...p,
                      admin: { ...p.admin, passcode: e.target.value },
                    }))
                  }
                  className={`${inputClass} max-w-xs`}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
