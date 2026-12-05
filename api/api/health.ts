import type { ServerResponse } from 'node:http';
import { handleApiHealth } from '../src/handlers.js';
import type { ApiRequest } from '../src/runtime.js';

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  await handleApiHealth(req, res);
}
