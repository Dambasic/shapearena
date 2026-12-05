import type { ServerResponse } from 'node:http';
import type { NodeRequest } from '../src/lib/http.js';
import { handleBackendRequest } from '../src/handlers/adminHandlers.js';

export default async function handler(req: NodeRequest, res: ServerResponse) {
  await handleBackendRequest(req, res);
}
