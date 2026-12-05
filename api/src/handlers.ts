import type { ServerResponse } from 'node:http';
import {
  type ApiRequest,
  applyCors,
  directLoadConfig,
  directSaveConfig,
  directUploadImage,
  forwardToBackend,
  getBackendBaseUrl,
  getDirectKvCredentials,
  getDirectSupabaseCredentials,
  readJsonBody,
  sendJson,
} from './runtime.js';

export async function handleApiHealth(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (applyCors(req, res)) return;

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  const backendUrl = getBackendBaseUrl();
  if (backendUrl) {
    try {
      const upstream = await forwardToBackend('/api/health', { method: 'GET' });
      sendJson(res, 200, {
        ok: true,
        service: 'shape-arena-api-gateway',
        mode: 'proxy',
        backendUrl,
        backend: upstream?.data ?? null,
        timestamp: new Date().toISOString(),
      });
      return;
    } catch (err) {
      sendJson(res, 502, {
        ok: false,
        service: 'shape-arena-api-gateway',
        mode: 'proxy',
        error: err instanceof Error ? err.message : 'Backend service unreachable',
      });
      return;
    }
  }

  sendJson(res, 200, {
    ok: true,
    service: 'shape-arena-api',
    mode: 'direct',
    storage: {
      supabaseConfigured: Boolean(getDirectSupabaseCredentials()),
      kvConfigured: Boolean(getDirectKvCredentials()),
      blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
    },
    timestamp: new Date().toISOString(),
  });
}

export async function handleApiPublishConfig(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (applyCors(req, res)) return;

  if (req.method === 'GET') {
    try {
      const upstream = await forwardToBackend('/api/publish-config', { method: 'GET' });
      if (upstream) {
        sendJson(res, upstream.status, upstream.data);
        return;
      }

      const config = await directLoadConfig();
      sendJson(res, 200, config);
    } catch (err) {
      sendJson(res, 500, {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to read configuration',
      });
    }
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Method not allowed' });
    return;
  }

  try {
    const payload = await readJsonBody<Record<string, unknown>>(req, 2 * 1024 * 1024);
    if (!payload || typeof payload !== 'object' || !payload.brand || !Array.isArray(payload.plans)) {
      sendJson(res, 400, { ok: false, error: 'Invalid site configuration payload' });
      return;
    }

    const upstream = await forwardToBackend('/api/publish-config', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (upstream) {
      sendJson(res, upstream.status, upstream.data);
      return;
    }

    const result = await directSaveConfig(payload);
    sendJson(res, 200, result);
  } catch (err) {
    sendJson(res, 500, {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to save configuration',
    });
  }
}

export async function handleApiUploadImage(req: ApiRequest, res: ServerResponse): Promise<void> {
  if (applyCors(req, res)) return;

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

    const upstream = await forwardToBackend('/api/upload-image', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (upstream) {
      sendJson(res, upstream.status, upstream.data);
      return;
    }

    const result = await directUploadImage(payload.filename, payload.dataUrl);
    sendJson(res, 200, result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    const status = message === 'Unsupported image format' ? 400 : 500;
    sendJson(res, status, { ok: false, error: message });
  }
}
