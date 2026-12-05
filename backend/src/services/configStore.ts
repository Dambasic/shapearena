import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface ConfigRecord {
  brand: Record<string, unknown>;
  plans: unknown[];
  [key: string]: unknown;
}

export interface SaveConfigResult {
  ok: true;
  persistedToDisk: boolean;
  storage: 'kv' | 'disk' | 'memory';
  savedAt: string;
  warning?: string;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CWD_SEED_PATH = path.resolve(process.cwd(), 'data/publishedConfig.json');
const LOCAL_SEED_PATH = path.resolve(__dirname, '../../data/publishedConfig.json');
const MONOREPO_FRONTEND_CONFIG_PATH = path.resolve(
  __dirname,
  '../../../frontend/src/config/publishedConfig.json'
);
const KV_CONFIG_KEY = process.env.CONFIG_STORAGE_KEY || 'shape_arena:published_config_v3';

let memoryCache: ConfigRecord | null = null;

function getRedisCredentials(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

function readSeedFromDisk(): ConfigRecord {
  if (memoryCache) return memoryCache;

  const candidates = [CWD_SEED_PATH, LOCAL_SEED_PATH, MONOREPO_FRONTEND_CONFIG_PATH];
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, 'utf8');
        const parsed = JSON.parse(raw) as ConfigRecord;
        if (parsed && typeof parsed === 'object') {
          memoryCache = parsed;
          return parsed;
        }
      }
    } catch {
      // Try next candidate
    }
  }
  return { brand: {}, plans: [] };
}

export function getConfigStorageMode(): 'kv' | 'disk' | 'memory' {
  if (getRedisCredentials()) return 'kv';
  if (process.env.VERCEL !== '1') return 'disk';
  return 'memory';
}

export async function loadPublishedConfig(): Promise<ConfigRecord> {
  const redis = getRedisCredentials();
  if (redis) {
    try {
      const response = await fetch(`${redis.url}/get/${encodeURIComponent(KV_CONFIG_KEY)}`, {
        headers: {
          Authorization: `Bearer ${redis.token}`,
        },
        cache: 'no-store',
      });
      if (response.ok) {
        const payload = (await response.json()) as { result?: string | ConfigRecord | null };
        if (typeof payload.result === 'string' && payload.result.trim()) {
          const parsed = JSON.parse(payload.result) as ConfigRecord;
          memoryCache = parsed;
          return parsed;
        }
        if (payload.result && typeof payload.result === 'object') {
          memoryCache = payload.result;
          return payload.result;
        }
      }
    } catch {
      // Fall back to seed JSON below
    }
  }

  return readSeedFromDisk();
}

export function validateConfigPayload(value: unknown): value is ConfigRecord {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return Boolean(
    candidate.brand &&
      typeof candidate.brand === 'object' &&
      Array.isArray(candidate.plans)
  );
}

export async function savePublishedConfig(config: ConfigRecord): Promise<SaveConfigResult> {
  const savedAt = new Date().toISOString();
  memoryCache = config;

  const redis = getRedisCredentials();
  if (redis) {
    const response = await fetch(redis.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redis.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['SET', KV_CONFIG_KEY, JSON.stringify(config)]),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`KV persistence failed (HTTP ${response.status}): ${text.slice(0, 140)}`);
    }
    return {
      ok: true,
      persistedToDisk: true,
      storage: 'kv',
      savedAt,
    };
  }

  if (process.env.VERCEL !== '1') {
    const formatted = `${JSON.stringify(config, null, 2)}\n`;
    fs.mkdirSync(path.dirname(LOCAL_SEED_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_SEED_PATH, formatted, 'utf8');

    // Sync frontend seed JSON in local monorepo dev when present
    if (fs.existsSync(path.dirname(MONOREPO_FRONTEND_CONFIG_PATH))) {
      fs.writeFileSync(MONOREPO_FRONTEND_CONFIG_PATH, formatted, 'utf8');
    }

    return {
      ok: true,
      persistedToDisk: true,
      storage: 'disk',
      savedAt,
    };
  }

  return {
    ok: true,
    persistedToDisk: false,
    storage: 'memory',
    savedAt,
    warning:
      'Set KV_REST_API_URL + KV_REST_API_TOKEN (Upstash/Vercel KV) on Vercel for persistent database storage.',
  };
}
