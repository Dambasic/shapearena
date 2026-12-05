import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function readRawBody(req: IncomingMessage, maxBytes = 12 * 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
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
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

async function tryForwardToLocalApiGateway(
  apiBaseUrl: string,
  reqUrl: string,
  method: string,
  body: string | undefined,
  res: ServerResponse
): Promise<boolean> {
  try {
    const targetUrl = `${apiBaseUrl.replace(/\/+$/, '')}${reqUrl}`;
    const upstream = await fetch(targetUrl, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body,
    });
    const text = await upstream.text();
    res.statusCode = upstream.status;
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    res.end(text);
    return true;
  } catch {
    return false;
  }
}

function shapeArenaDevPlugin(): Plugin {
  const rootDir = process.cwd();
  const configPath = path.resolve(rootDir, 'src/config/publishedConfig.json');
  const uploadsDir = path.resolve(rootDir, 'public/images/uploads');
  const devApiTarget = (process.env.VITE_DEV_API_TARGET || 'http://127.0.0.1:4001').trim();

  const attachRoutes = (middlewares: {
    use: (path: string, handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void;
  }) => {
    middlewares.use('/images/uploads', (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const reqUrl = (req.url || '/').split('?')[0];
      const safeRel = path.basename(reqUrl);
      const filePath = path.join(uploadsDir, safeRel);
      if (!safeRel || !filePath.startsWith(uploadsDir) || !fs.existsSync(filePath)) {
        next();
        return;
      }
      const ext = path.extname(safeRel).toLowerCase();
      const mimeMap: Record<string, string> = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
      };
      res.statusCode = 200;
      res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
      res.setHeader('Cache-Control', 'no-cache');
      fs.createReadStream(filePath).pipe(res);
    });

    middlewares.use('/api/publish-config', async (req, res, next) => {
      const method = req.method || 'GET';
      const body = method === 'POST' ? await readRawBody(req, 2 * 1024 * 1024).catch(() => '') : undefined;

      if (await tryForwardToLocalApiGateway(devApiTarget, '/api/publish-config', method, body, res)) {
        return;
      }

      if (method === 'GET') {
        try {
          const raw = fs.existsSync(configPath) ? fs.readFileSync(configPath, 'utf8') : '{}';
          sendJson(res, 200, JSON.parse(raw));
        } catch {
          sendJson(res, 500, { ok: false, error: 'Failed to read config' });
        }
        return;
      }
      if (method !== 'POST') {
        next();
        return;
      }
      try {
        const parsed = JSON.parse(body || '{}');
        if (!parsed || typeof parsed !== 'object' || !parsed.brand || !parsed.plans) {
          sendJson(res, 400, { ok: false, error: 'Invalid site configuration payload' });
          return;
        }
        fs.mkdirSync(path.dirname(configPath), { recursive: true });
        fs.writeFileSync(configPath, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
        sendJson(res, 200, { ok: true, persistedToDisk: true, savedAt: new Date().toISOString() });
      } catch (err) {
        sendJson(res, 500, {
          ok: false,
          error: err instanceof Error ? err.message : 'Failed to save config',
        });
      }
    });

    middlewares.use('/api/upload-image', async (req, res, next) => {
      if (req.method !== 'POST') {
        next();
        return;
      }
      try {
        const raw = await readRawBody(req, 12 * 1024 * 1024);
        if (await tryForwardToLocalApiGateway(devApiTarget, '/api/upload-image', 'POST', raw, res)) {
          return;
        }

        const { filename, dataUrl } = JSON.parse(raw) as { filename?: string; dataUrl?: string };
        if (!filename || !dataUrl || typeof dataUrl !== 'string') {
          sendJson(res, 400, { ok: false, error: 'Missing filename or image dataUrl' });
          return;
        }

        const match = /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i.exec(
          dataUrl
        );
        if (!match) {
          sendJson(res, 400, { ok: false, error: 'Unsupported image format' });
          return;
        }

        const extMap: Record<string, string> = {
          png: 'png',
          jpeg: 'jpg',
          jpg: 'jpg',
          webp: 'webp',
          'svg+xml': 'svg',
        };
        const ext = extMap[match[1].toLowerCase()] || 'png';
        const baseName =
          path
            .basename(filename, path.extname(filename))
            .toLowerCase()
            .replace(/[^a-z0-9-_]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || 'studio-asset';

        const safeName = `${baseName}-${Date.now()}.${ext}`;
        fs.mkdirSync(uploadsDir, { recursive: true });
        fs.writeFileSync(path.join(uploadsDir, safeName), Buffer.from(match[2], 'base64'));

        sendJson(res, 200, {
          ok: true,
          url: `/images/uploads/${safeName}`,
          filename: safeName,
        });
      } catch (err) {
        sendJson(res, 500, {
          ok: false,
          error: err instanceof Error ? err.message : 'Upload failed',
        });
      }
    });
  };

  return {
    name: 'shape-arena-dev-bridge',
    configureServer(server) {
      attachRoutes(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRoutes(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), shapeArenaDevPlugin()],
});
