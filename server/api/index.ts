/// <reference path="../src/types/express.d.ts" />
// Vercel serverless entry point.
// Local dev still uses src/index.ts (app.listen); this file only exports the
// Express app so Vercel can invoke it per-request.
import '../src/config/env';
import app from '../src/app';

export default app;
