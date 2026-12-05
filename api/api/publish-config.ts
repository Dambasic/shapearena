import type { ServerResponse } from 'node:http';
import { handleApiPublishConfig } from '../src/handlers.js';
import type { ApiRequest } from '../src/runtime.js';

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  await handleApiPublishConfig(req, res);
}
