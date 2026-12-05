import http from 'node:http';
import { handleApiHealth, handleApiPublishConfig, handleApiUploadImage } from './handlers.js';
import { sendJson } from './runtime.js';

const PORT = Number(process.env.API_PORT || process.env.PORT || 4001);
const HOST = process.env.HOST || '0.0.0.0';

const server = http.createServer(async (req, res) => {
  const pathname = (req.url || '/').split('?')[0].replace(/\/+$/, '') || '/';
  try {
    if (pathname === '/' || pathname === '/health' || pathname === '/api/health') {
      await handleApiHealth(req, res);
      return;
    }
    if (pathname === '/publish-config' || pathname === '/api/publish-config') {
      await handleApiPublishConfig(req, res);
      return;
    }
    if (pathname === '/upload-image' || pathname === '/api/upload-image') {
      await handleApiUploadImage(req, res);
      return;
    }
    sendJson(res, 404, { ok: false, error: `API route not found: ${pathname}` });
  } catch (err) {
    console.error('Unhandled API gateway error:', err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: 'Internal API error' });
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Shape Arena API Gateway listening on http://localhost:${PORT}`);
});
