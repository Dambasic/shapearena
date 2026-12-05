import fs from 'node:fs';
import type { ServerResponse } from 'node:http';
import {
  applyCorsHeaders,
  isAuthorizedInternalRequest,
  type NodeRequest,
  readJsonBody,
  sendJson,
} from '../lib/http.js';
import {
  type ConfigRecord,
  getConfigStorageMode,
  loadPublishedConfig,
  savePublishedConfig,
  validateConfigPayload,
} from '../services/configStore.js';
import {
  getMediaStorageMode,
  resolveLocalUploadFile,
  storeImageAsset,
} from '../services/mediaStore.js';

function normalizeRoutePath(rawUrl: string | undefined): string {
  const pathname = (rawUrl || '/').split('?')[0].replace(/\/+$/, '') || '/';
  if (pathname === '/api') return '/';
  if (pathname.startsWith('/api/')) return pathname.slice(4);
  return pathname;
}

export async function handleHealth(req: NodeRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    service: 'shape-arena-backend',
    environment: process.env.VERCEL === '1' ? 'vercel' : 'local',
    storage: {
      config: getConfigStorageMode(),
      media: getMediaStorageMode(),
    },
    timestamp: new Date().toISOString(),
  });
}

export async function handlePublishConfig(req: NodeRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'GET') {
    try {
      const config = await loadPublishedConfig();
      sendJson(res, 200, config);
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to load configuration',
      });
    }
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const parsed = await readJsonBody<ConfigRecord>(req, 2 * 1024 * 1024);
    if (!validateConfigPayload(parsed)) {
      sendJson(res, 400, { ok: false, error: 'Invalid site configuration payload' });
      return;
    }
    const result = await savePublishedConfig(parsed);
    sendJson(res, 200, result);
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to publish configuration',
    });
  }
}

export async function handleUploadImage(req: NodeRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const payload = await readJsonBody<{ filename?: string; dataUrl?: string }>(
      req,
      12 * 1024 * 1024
    );
    if (!payload.filename || !payload.dataUrl || typeof payload.dataUrl !== 'string') {
      sendJson(res, 400, { ok: false, error: 'Missing filename or image dataUrl' });
      return;
    }

    const result = await storeImageAsset({
      filename: payload.filename,
      dataUrl: payload.dataUrl,
    });
    sendJson(res, 200, result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Image upload failed';
    const status = message === 'Unsupported image format' ? 400 : 500;
    sendJson(res, status, { ok: false, error: message });
  }
}

export async function handleBackendRequest(req: NodeRequest, res: ServerResponse): Promise<void> {
  applyCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  const route = normalizeRoutePath(req.url);

  if (route === '/' || route === '/index' || route === '/health') {
    await handleHealth(req, res);
    return;
  }

  if (!isAuthorizedInternalRequest(req)) {
    sendJson(res, 401, { ok: false, error: 'Unauthorized backend access' });
    return;
  }

  if (route === '/publish-config' || route === '/config') {
    await handlePublishConfig(req, res);
    return;
  }

  if (route === '/upload-image') {
    await handleUploadImage(req, res);
    return;
  }

  if (route.startsWith('/images/uploads/')) {
    const requested = route.slice('/images/uploads/'.length);
    const asset = resolveLocalUploadFile(requested);
    if (!asset) {
      sendJson(res, 404, { ok: false, error: 'Uploaded asset not found' });
      return;
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', asset.contentType);
    res.setHeader('Cache-Control', 'no-cache');
    fs.createReadStream(asset.filePath).pipe(res);
    return;
  }

  sendJson(res, 404, { ok: false, error: `Unknown backend route: ${route}` });
}
