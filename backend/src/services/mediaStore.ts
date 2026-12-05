import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSupabaseCredentials } from './configStore.js';

export interface UploadImageInput {
  filename: string;
  dataUrl: string;
}

export interface UploadImageResult {
  ok: true;
  url: string;
  filename: string;
  storage: 'supabase' | 'blob' | 'disk' | 'inline';
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../data/uploads');
const MONOREPO_FRONTEND_UPLOADS_DIR = path.resolve(
  __dirname,
  '../../../frontend/public/images/uploads'
);
const SUPABASE_BUCKET = (process.env.SUPABASE_MEDIA_BUCKET || 'shape-arena-media').trim();

const EXT_MAP: Record<string, { ext: string; mime: string }> = {
  png: { ext: 'png', mime: 'image/png' },
  jpeg: { ext: 'jpg', mime: 'image/jpeg' },
  jpg: { ext: 'jpg', mime: 'image/jpeg' },
  webp: { ext: 'webp', mime: 'image/webp' },
  'svg+xml': { ext: 'svg', mime: 'image/svg+xml' },
};

const SERVE_MIME_MAP: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export function getMediaStorageMode(): 'supabase' | 'blob' | 'disk' | 'inline' {
  if (getSupabaseCredentials()) return 'supabase';
  if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) return 'blob';
  if (process.env.VERCEL !== '1') return 'disk';
  return 'inline';
}

export async function storeImageAsset(input: UploadImageInput): Promise<UploadImageResult> {
  const { filename, dataUrl } = input;
  const match = /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl
  );
  if (!match) {
    throw new Error('Unsupported image format');
  }

  const formatInfo = EXT_MAP[match[1].toLowerCase()] || { ext: 'png', mime: 'image/png' };
  const baseName =
    path
      .basename(filename, path.extname(filename))
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'studio-asset';

  const safeName = `${baseName}-${Date.now()}.${formatInfo.ext}`;
  const buffer = Buffer.from(match[2], 'base64');

  const supabase = getSupabaseCredentials();
  if (supabase) {
    const objectPath = `uploads/${safeName}`;
    const uploadEndpoint = `${supabase.url}/storage/v1/object/${encodeURIComponent(
      SUPABASE_BUCKET
    )}/${objectPath}`;
    const uploadRes = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        apikey: supabase.serviceKey,
        Authorization: `Bearer ${supabase.serviceKey}`,
        'Content-Type': formatInfo.mime,
        'x-upsert': 'true',
      },
      body: buffer,
    });
    if (!uploadRes.ok) {
      const errText = await uploadRes.text().catch(() => '');
      throw new Error(
        `Supabase Storage upload failed (HTTP ${uploadRes.status}): ${errText.slice(0, 180)}`
      );
    }
    const publicUrl = `${supabase.url}/storage/v1/object/public/${encodeURIComponent(
      SUPABASE_BUCKET
    )}/${objectPath}`;
    return {
      ok: true,
      url: publicUrl,
      filename: safeName,
      storage: 'supabase',
    };
  }

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (blobToken) {
    const uploadRes = await fetch(`https://blob.vercel-storage.com/uploads/${safeName}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${blobToken}`,
        'x-api-version': '7',
        'x-content-type': formatInfo.mime,
        'x-add-random-suffix': '1',
      },
      body: buffer,
    });
    if (!uploadRes.ok) {
      const errText = await uploadRes.text().catch(() => '');
      throw new Error(
        `Vercel Blob upload failed (HTTP ${uploadRes.status}): ${errText.slice(0, 140)}`
      );
    }
    const blobMeta = (await uploadRes.json()) as { url: string };
    return {
      ok: true,
      url: blobMeta.url,
      filename: safeName,
      storage: 'blob',
    };
  }

  if (process.env.VERCEL !== '1') {
    fs.mkdirSync(LOCAL_UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(path.join(LOCAL_UPLOADS_DIR, safeName), buffer);

    if (fs.existsSync(path.resolve(__dirname, '../../../frontend/public/images'))) {
      fs.mkdirSync(MONOREPO_FRONTEND_UPLOADS_DIR, { recursive: true });
      fs.writeFileSync(path.join(MONOREPO_FRONTEND_UPLOADS_DIR, safeName), buffer);
    }

    return {
      ok: true,
      url: `/images/uploads/${safeName}`,
      filename: safeName,
      storage: 'disk',
    };
  }

  return {
    ok: true,
    url: dataUrl,
    filename: safeName,
    storage: 'inline',
  };
}

export function resolveLocalUploadFile(
  requestedName: string
): { filePath: string; contentType: string } | null {
  const safeName = path.basename(requestedName);
  if (!safeName) return null;

  const candidates = [
    path.join(LOCAL_UPLOADS_DIR, safeName),
    path.join(MONOREPO_FRONTEND_UPLOADS_DIR, safeName),
  ];

  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const ext = path.extname(safeName).toLowerCase();
      return {
        filePath,
        contentType: SERVE_MIME_MAP[ext] || 'application/octet-stream',
      };
    }
  }
  return null;
}
