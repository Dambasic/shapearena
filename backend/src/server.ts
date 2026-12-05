import http from 'node:http';
import { handleBackendRequest } from './handlers/adminHandlers.js';

const PORT = Number(process.env.BACKEND_PORT || process.env.PORT || 4000);
const HOST = process.env.HOST || '0.0.0.0';

const server = http.createServer((req, res) => {
  handleBackendRequest(req, res).catch((err) => {
    console.error('Unhandled backend error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: 'Internal server error' }));
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Shape Arena Backend listening on http://localhost:${PORT}`);
});
