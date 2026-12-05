import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';

export type ApiRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string | string[]>;
};

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONOREPO_BACKEND_CONFIG = path.resolve(
  __dirname,
  '../../backend/data/publishedConfig.json'
);
const MONOREPO_FRONTEND_CONFIG = path.resolve(
  __dirname,
  '../../frontend/src/config/publishedConfig.json'
);
const KV_CONFIG_KEY = process.env.CONFIG_STORAGE_KEY || 'shape_arena:published_config_v3';
const SUPABASE_TABLE = (process.env.SUPABASE_CONFIG_TABLE || 'site_configs').trim();
const SUPABASE_ROW_ID = (process.env.SUPABASE_CONFIG_ROW_ID || 'main').trim();
const SUPABASE_BUCKET = (process.env.SUPABASE_MEDIA_BUCKET || 'shape-arena-media').trim();

export function applyCors(req: IncomingMessage, res: ServerResponse): boolean {
  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';

  if (configured.length === 0 || configured.includes('*')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (origin && configured.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', configured[0]);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return true;
  }
  return false;
}

export function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody<T = unknown>(
  req: ApiRequest,
  maxBytes = 12 * 1024 * 1024
): Promise<T> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
        throw new Error('Payload too large');
      }
      return JSON.parse(req.body) as T;
    }
    if (Buffer.isBuffer(req.body)) {
      if (req.body.length > maxBytes) {
        throw new Error('Payload too large');
      }
      return JSON.parse(req.body.toString('utf8')) as T;
    }
    if (typeof req.body === 'object' && req.body !== null) {
      return req.body as T;
    }
  }

  const raw = await new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

  if (!raw.trim()) {
    throw new Error('Empty request body');
  }
  return JSON.parse(raw) as T;
}

export function getBackendBaseUrl(): string | null {
  const url = process.env.BACKEND_SERVICE_URL?.trim();
  return url ? url.replace(/\/+$/, '') : null;
}

export async function forwardToBackend(
  endpointPath: string,
  init: { method?: string; body?: string; headers?: Record<string, string> } = {}
): Promise<{ status: number; data: unknown } | null> {
  const baseUrl = getBackendBaseUrl();
  if (!baseUrl) return null;

  const headers: Record<string, string> = { ...(init.headers ?? {}) };
  const internalKey = process.env.INTERNAL_API_SECRET?.trim();
  if (internalKey) {
    headers['X-Internal-Api-Key'] = internalKey;
  }
  if (init.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    method: init.method || 'GET',
    body: init.body,
    headers,
  });

  const text = await response.text();
  try {
    return { status: response.status, data: JSON.parse(text) };
  } catch {
    return { status: response.status, data: { ok: response.ok, message: text } };
  }
}

export function getDirectSupabaseCredentials(): { url: string; serviceKey: string } | null {
  const url = (process.env.SUPABASE_URL || '').trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/+$/, ''), serviceKey };
}

function buildSupabaseHeaders(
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

export function getDirectKvCredentials(): { url: string; token: string } | null {
  const url = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const token = (
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

export async function directLoadConfig(): Promise<Record<string, unknown>> {
  const supabase = getDirectSupabaseCredentials();
  if (supabase) {
    try {
      const endpoint =
        `${supabase.url}/rest/v1/${encodeURIComponent(SUPABASE_TABLE)}` +
        `?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=config&limit=1`;
      const response = await fetch(endpoint, {
        headers: buildSupabaseHeaders(supabase.serviceKey),
      });
      if (response.ok) {
        const rows = (await response.json()) as Array<{ config?: Record<string, unknown> }>;
        if (Array.isArray(rows) && rows[0]?.config && typeof rows[0].config === 'object') {
          return rows[0].config;
        }
      }
    } catch {
      // Fall back to KV / seed JSON
    }
  }

  const kv = getDirectKvCredentials();
  if (kv) {
    try {
      const response = await fetch(`${kv.url}/get/${encodeURIComponent(KV_CONFIG_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
      });
      if (response.ok) {
        const json = (await response.json()) as { result?: string | Record<string, unknown> | null };
        if (typeof json.result === 'string' && json.result.trim()) {
          return JSON.parse(json.result) as Record<string, unknown>;
        }
        if (json.result && typeof json.result === 'object') {
          return json.result;
        }
      }
    } catch {
      // Fall back to seed JSON if KV has no key yet
    }
  }

  for (const filePath of [MONOREPO_BACKEND_CONFIG, MONOREPO_FRONTEND_CONFIG]) {
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Record<string, unknown>;
      }
    } catch {
      // Ignore read errors
    }
  }
  return {};
}

export async function directSaveConfig(config: Record<string, unknown>) {
  const savedAt = new Date().toISOString();

  const supabase = getDirectSupabaseCredentials();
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
      throw new Error(`Supabase config save failed (HTTP ${response.status}): ${text.slice(0, 180)}`);
    }
    return { ok: true, persistedToDisk: true, storage: 'supabase', savedAt };
  }

  const kv = getDirectKvCredentials();
  if (kv) {
    const response = await fetch(kv.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kv.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(['SET', KV_CONFIG_KEY, JSON.stringify(config)]),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`KV persistence failed (HTTP ${response.status}): ${text.slice(0, 140)}`);
    }
    return { ok: true, persistedToDisk: true, storage: 'kv', savedAt };
  }

  if (process.env.VERCEL !== '1' && fs.existsSync(path.dirname(MONOREPO_FRONTEND_CONFIG))) {
    const formatted = `${JSON.stringify(config, null, 2)}\n`;
    fs.writeFileSync(MONOREPO_FRONTEND_CONFIG, formatted, 'utf8');
    if (fs.existsSync(path.dirname(MONOREPO_BACKEND_CONFIG))) {
      fs.writeFileSync(MONOREPO_BACKEND_CONFIG, formatted, 'utf8');
    }
    return { ok: true, persistedToDisk: true, storage: 'disk', savedAt };
  }

  return {
    ok: true,
    persistedToDisk: false,
    storage: 'stateless',
    savedAt,
    warning:
      'Set BACKEND_SERVICE_URL or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY on Vercel for persistent storage.',
  };
}

export async function directUploadImage(filename: string, dataUrl: string) {
  const match = /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl
  );
  if (!match) {
    throw new Error('Unsupported image format');
  }

  const extMap: Record<string, { ext: string; mime: string }> = {
    png: { ext: 'png', mime: 'image/png' },
    jpeg: { ext: 'jpg', mime: 'image/jpeg' },
    jpg: { ext: 'jpg', mime: 'image/jpeg' },
    webp: { ext: 'webp', mime: 'image/webp' },
    'svg+xml': { ext: 'svg', mime: 'image/svg+xml' },
  };
  const info = extMap[match[1].toLowerCase()] || { ext: 'png', mime: 'image/png' };
  const baseName =
    path
      .basename(filename, path.extname(filename))
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'studio-asset';
  const safeName = `${baseName}-${Date.now()}.${info.ext}`;
  const buffer = Buffer.from(match[2], 'base64');

  const supabase = getDirectSupabaseCredentials();
  if (supabase) {
    const objectPath = `uploads/${safeName}`;
    const uploadEndpoint = `${supabase.url}/storage/v1/object/${encodeURIComponent(
      SUPABASE_BUCKET
    )}/${objectPath}`;
    const uploadRes = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: buildSupabaseHeaders(supabase.serviceKey, {
        'Content-Type': info.mime,
        'x-upsert': 'true',
      }),
      body: buffer,
    });
    if (!uploadRes.ok) {
      const text = await uploadRes.text().catch(() => '');
      throw new Error(
        `Supabase Storage upload failed (HTTP ${uploadRes.status}): ${text.slice(0, 180)}`
      );
    }
    const publicUrl = `${supabase.url}/storage/v1/object/public/${encodeURIComponent(
      SUPABASE_BUCKET
    )}/${objectPath}`;
    return { ok: true, url: publicUrl, filename: safeName, storage: 'supabase' };
  }

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blobToken) {
    const uploadRes = await fetch(`https://blob.vercel-storage.com/uploads/${safeName}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${blobToken}`,
        'x-api-version': '7',
        'x-content-type': info.mime,
        'x-add-random-suffix': '1',
      },
      body: buffer,
    });
    if (!uploadRes.ok) {
      const text = await uploadRes.text().catch(() => '');
      throw new Error(`Vercel Blob upload failed (HTTP ${uploadRes.status}): ${text.slice(0, 140)}`);
    }
    const blobMeta = (await uploadRes.json()) as { url: string };
    return { ok: true, url: blobMeta.url, filename: safeName, storage: 'blob' };
  }

  return { ok: true, url: dataUrl, filename: safeName, storage: 'inline' };
}
