/// <reference path="../src/types/express.d.ts" />
// Vercel serverless entry point.
// Local dev still uses src/index.ts (app.listen); this file only exports the
// Express app so Vercel can invoke it per-request.
import type { IncomingMessage, ServerResponse } from 'http';
import '../src/config/env';
import app from '../src/app';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  // @vercel/node installs a lazy `body` getter on the request (see
  // VERCEL_SHOULD_ADD_HELPERS). body-parser assigns req.body itself, which a
  // getter-only property silently swallows, so remove it and let Express read
  // the raw stream as it would anywhere else.
  if (Object.getOwnPropertyDescriptor(req, 'body')?.get) {
    delete (req as { body?: unknown }).body;
  }

  return (app as unknown as (r: IncomingMessage, s: ServerResponse) => void)(req, res);
}
