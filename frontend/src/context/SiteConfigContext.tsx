import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  clampDarkness,
  defaultSiteConfig,
  type HeroBackgroundPosition,
  mergeSiteConfig,
  normalizeHeroPosition,
  siteConfig as initialConfig,
  type SiteConfig,
} from '../config/siteConfig';
import { buildApiUrl } from '../lib/apiClient';

const STORAGE_KEY = 'shape_arena_published_config_v4';

interface PublishResult {
  ok: boolean;
  persistedToDisk: boolean;
  message: string;
}

export interface HeroBackgroundSettingsInput {
  heroImageUrl: string;
  heroBackgroundDarkness: number;
  heroBackgroundPosition: HeroBackgroundPosition;
}

interface SiteConfigContextValue {
  config: SiteConfig;
  draftConfig: SiteConfig;
  setDraftConfig: React.Dispatch<React.SetStateAction<SiteConfig>>;
  hasUnpublishedChanges: boolean;
  lastPublishedAt: string | null;
  publishChanges: () => Promise<PublishResult>;
  saveHeroBackgroundSettings: (settings: HeroBackgroundSettingsInput) => Promise<PublishResult>;
  discardDraft: () => void;
  resetToDefaults: () => Promise<PublishResult>;
  importConfigJson: (jsonText: string) => { ok: boolean; error?: string };
  uploadImageAsset: (file: File) => Promise<{ ok: boolean; url?: string; error?: string }>;
}

const SiteConfigContext = createContext<SiteConfigContextValue | null>(null);

function loadInitialPublishedConfig(): SiteConfig {
  if (typeof window === 'undefined') return initialConfig;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return mergeSiteConfig(JSON.parse(raw) as Partial<SiteConfig>);
    }
  } catch {
    // Ignore malformed localStorage
  }
  return initialConfig;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.readAsDataURL(file);
  });
}

async function compressImageDataUrl(file: File): Promise<string> {
  const rawUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/svg+xml') return rawUrl;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const renderScaled = (maxDim: number, mime: string, quality: number) => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return rawUrl;
        ctx.drawImage(img, 0, 0, w, h);
        return canvas.toDataURL(mime, quality);
      };

      const keepPng = file.type === 'image/png' && file.size <= 450 * 1024;
      let output = renderScaled(1600, keepPng ? 'image/png' : 'image/jpeg', 0.84);
      if (output.length > 2_400_000) {
        output = renderScaled(1200, 'image/jpeg', 0.78);
      }
      resolve(output);
    };
    img.onerror = () => reject(new Error('The selected file could not be decoded as an image.'));
    img.src = rawUrl;
  });
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

export function SiteConfigProvider({ children }: { children: ReactNode }) {
  const [publishedConfig, setPublishedConfig] = useState<SiteConfig>(loadInitialPublishedConfig);
  const [draftConfig, setDraftConfig] = useState<SiteConfig>(loadInitialPublishedConfig);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(buildApiUrl('/api/publish-config'))
      .then((res) => (res.ok ? res.json() : null))
      .then((remoteConfig) => {
        if (!active || !remoteConfig || !remoteConfig.brand || !remoteConfig.plans) return;
        const remoteStamp =
          typeof remoteConfig._updatedAt === 'string' ? Date.parse(remoteConfig._updatedAt) : 0;

        let localStamp = 0;
        let hasLocal = false;
        try {
          const rawLocal = window.localStorage.getItem(STORAGE_KEY);
          if (rawLocal) {
            hasLocal = true;
            const parsedLocal = JSON.parse(rawLocal) as { _updatedAt?: string };
            if (typeof parsedLocal?._updatedAt === 'string') {
              localStamp = Date.parse(parsedLocal._updatedAt) || 0;
            }
          }
        } catch {
          hasLocal = false;
        }

        if (!hasLocal || (remoteStamp > 0 && remoteStamp >= localStamp)) {
          const merged = mergeSiteConfig(remoteConfig as Partial<SiteConfig>);
          try {
            window.localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify({ ...merged, _updatedAt: remoteConfig._updatedAt })
            );
          } catch {
            // Ignore localStorage quota error
          }
          setPublishedConfig(merged);
          setDraftConfig(merged);
        }
      })
      .catch(() => {
        // Static host without /api backend reachable
      });
    return () => {
      active = false;
    };
  }, []);

  const hasUnpublishedChanges =
    JSON.stringify(publishedConfig) !== JSON.stringify(draftConfig);

  const persistConfig = useCallback(
    async (nextConfig: SiteConfig, syncDraft = true): Promise<PublishResult> => {
      const updatedAt = new Date().toISOString();
      const payloadToPersist = { ...nextConfig, _updatedAt: updatedAt };

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payloadToPersist));
      } catch {
        return {
          ok: false,
          persistedToDisk: false,
          message: 'Browser storage limit reached. Try exporting JSON or using smaller images.',
        };
      }

      setPublishedConfig(nextConfig);
      if (syncDraft) {
        setDraftConfig(nextConfig);
      }
      setLastPublishedAt(new Date().toLocaleTimeString());

      try {
        const response = await fetch(buildApiUrl('/api/publish-config'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadToPersist),
        });
        if (response.ok) {
          const result = (await response.json()) as { persistedToDisk?: boolean };
          if (result.persistedToDisk) {
            return {
              ok: true,
              persistedToDisk: true,
              message:
                'Saved & published! Changes are live and persisted to the backend database.',
            };
          }
        } else if (response.status !== 404) {
          const errPayload = (await response.json().catch(() => ({}))) as { error?: string };
          return {
            ok: false,
            persistedToDisk: false,
            message: errPayload.error || `Server save failed (HTTP ${response.status}).`,
          };
        }
      } catch {
        // Static build fallback
      }

      return {
        ok: true,
        persistedToDisk: false,
        message: 'Saved to live browser session! Use "Export JSON" to commit to static hosting.',
      };
    },
    []
  );

  const publishChanges = useCallback(async () => {
    return persistConfig(draftConfig, true);
  }, [draftConfig, persistConfig]);

  /**
   * Saves Hero Background Settings onto the currently published config without overwriting
   * other unrelated published website settings.
   */
  const saveHeroBackgroundSettings = useCallback(
    async (settings: HeroBackgroundSettingsInput): Promise<PublishResult> => {
      const normalizedMedia = {
        ...publishedConfig.media,
        heroImageUrl: settings.heroImageUrl.trim() || defaultSiteConfig.media.heroImageUrl,
        heroBackgroundDarkness: clampDarkness(settings.heroBackgroundDarkness, 45),
        heroBackgroundPosition: normalizeHeroPosition(settings.heroBackgroundPosition),
      };

      const nextPublished: SiteConfig = {
        ...publishedConfig,
        media: normalizedMedia,
      };

      // Update draft media fields to match while preserving any other pending draft edits
      setDraftConfig((prev) => ({
        ...prev,
        media: {
          ...prev.media,
          heroImageUrl: normalizedMedia.heroImageUrl,
          heroBackgroundDarkness: normalizedMedia.heroBackgroundDarkness,
          heroBackgroundPosition: normalizedMedia.heroBackgroundPosition,
        },
      }));

      return persistConfig(nextPublished, false);
    },
    [persistConfig, publishedConfig]
  );

  const discardDraft = useCallback(() => {
    setDraftConfig(publishedConfig);
  }, [publishedConfig]);

  const resetToDefaults = useCallback(async () => {
    window.localStorage.removeItem(STORAGE_KEY);
    return persistConfig(defaultSiteConfig, true);
  }, [persistConfig]);

  const importConfigJson = useCallback((jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<SiteConfig>;
      const merged = mergeSiteConfig(parsed);
      setDraftConfig(merged);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Invalid JSON file. Please select a valid Shape Arena export.' };
    }
  }, []);

  const uploadImageAsset = useCallback(async (file: File) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return {
        ok: false,
        error: 'Please upload a PNG, JPG, WebP, or SVG image file.',
      };
    }
    if (file.size > 10 * 1024 * 1024) {
      return {
        ok: false,
        error: 'Image exceeds the 10 MB limit. Please choose a smaller file.',
      };
    }

    try {
      const dataUrl = await compressImageDataUrl(file);
      try {
        const res = await fetch(buildApiUrl('/api/upload-image'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, dataUrl }),
        });
        if (res.ok) {
          const data = (await res.json()) as { ok: boolean; url?: string; error?: string };
          if (data.ok && data.url) {
            return { ok: true, url: data.url };
          }
          return { ok: false, error: data.error || 'Image upload failed on the server.' };
        }
        if (res.status !== 404) {
          const errData = (await res.json().catch(() => ({}))) as { error?: string };
          return {
            ok: false,
            error: errData.error || `Upload rejected by server (HTTP ${res.status}).`,
          };
        }
      } catch {
        // Static build fallback when /api/upload-image is unavailable
      }
      return { ok: true, url: dataUrl };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to process image upload.',
      };
    }
  }, []);

  return (
    <SiteConfigContext.Provider
      value={{
        config: publishedConfig,
        draftConfig,
        setDraftConfig,
        hasUnpublishedChanges,
        lastPublishedAt,
        publishChanges,
        saveHeroBackgroundSettings,
        discardDraft,
        resetToDefaults,
        importConfigJson,
        uploadImageAsset,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) {
    throw new Error('useSiteConfig must be used within SiteConfigProvider');
  }
  return ctx;
}
