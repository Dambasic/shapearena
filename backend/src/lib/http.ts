import type { IncomingMessage, ServerResponse } from 'node:http';

export type NodeRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string | string[]>;
};

export function applyCorsHeaders(req: IncomingMessage, res: ServerResponse): void {
  const configured = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const requestOrigin = typeof req.headers.origin === 'string' ? req.headers.origin : '';

  if (configured.length === 0 || configured.includes('*')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (requestOrigin && configured.includes(requestOrigin)) {
    res.setHeader('Access-Control-Allow-Origin', requestOrigin);
    res.setHeader('Vary', 'Origin');
  } else {
    res.setHeader('Access-Control-Allow-Origin', configured[0]);
    res.setHeader('Vary', 'Origin');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Internal-Api-Key'
  );
}

export function isAuthorizedInternalRequest(req: IncomingMessage): boolean {
  const secret = process.env.INTERNAL_API_SECRET?.trim();
  if (!secret) return true;
  const headerVal = req.headers['x-internal-api-key'];
  const provided = Array.isArray(headerVal) ? headerVal[0] : headerVal;
  return provided === secret;
}

export function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody<T = unknown>(
  req: NodeRequest,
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
