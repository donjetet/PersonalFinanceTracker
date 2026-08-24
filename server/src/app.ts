import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import router from './routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Behind Vercel's proxy. Without this, req.ip is the proxy address, so
// express-rate-limit keys every caller to the same bucket and emits an
// ERR_ERL_UNEXPECTED_X_FORWARDED_FOR validation error.
app.set('trust proxy', 1);

app.use(helmet());

const allowedOrigins = env.CLIENT_URL
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''));

console.log('Allowed CORS origins:', allowedOrigins);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
};

// handle preflight for all routes BEFORE other middleware
app.options('*', cors(corsOptions));
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/v1', router);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use(errorHandler);

export default app;
