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
  storage: 'supabase' | 'kv' | 'disk' | 'memory';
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
const SUPABASE_TABLE = (process.env.SUPABASE_CONFIG_TABLE || 'site_configs').trim();
const SUPABASE_ROW_ID = (process.env.SUPABASE_CONFIG_ROW_ID || 'main').trim();

let memoryCache: ConfigRecord | null = null;

export function getSupabaseCredentials(): { url: string; serviceKey: string } | null {
  const url = (process.env.SUPABASE_URL || '').trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/+$/, ''), serviceKey };
}

export function buildSupabaseHeaders(
  serviceKey: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: serviceKey,
    ...extra,
  };
  if (!serviceKey.startsWith('sb_')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  return headers;
}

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

export function getConfigStorageMode(): 'supabase' | 'kv' | 'disk' | 'memory' {
  if (getSupabaseCredentials()) return 'supabase';
  if (getRedisCredentials()) return 'kv';
  if (process.env.VERCEL !== '1') return 'disk';
  return 'memory';
}

export async function loadPublishedConfig(): Promise<ConfigRecord> {
  const supabase = getSupabaseCredentials();
  if (supabase) {
    try {
      const endpoint =
        `${supabase.url}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}` +
        `?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=config&limit=1`;
      const response = await fetch(endpoint, {
        headers: buildSupabaseHeaders(supabase.serviceKey),
        cache: 'no-store',
      });
      if (response.ok) {
        const rows = (await response.json()) as Array<{ config?: ConfigRecord }>;
        if (Array.isArray(rows) && rows[0]?.config && typeof rows[0].config === 'object') {
          memoryCache = rows[0].config;
          return rows[0].config;
        }
      }
    } catch {
      // Fall back to seed JSON if table is empty or unreachable
    }
  }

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

  const supabase = getSupabaseCredentials();
  if (supabase) {
    const endpoint = `${supabase.url}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}?on_conflict=id`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildSupabaseHeaders(supabase.serviceKey, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({
        id: SUPABASE_ROW_ID,
        config,
        updated_at: savedAt,
      }),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(
        `Supabase config save failed (HTTP ${response.status}): ${text.slice(0, 180)}`
      );
    }
    return {
      ok: true,
      persistedToDisk: true,
      storage: 'supabase',
      savedAt,
    };
  }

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
      'Set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY on Vercel for persistent database storage.',
  };
}
