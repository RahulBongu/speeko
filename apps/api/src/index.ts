import 'dotenv/config';
import Fastify from 'fastify';
import compress from '@fastify/compress';
import cors from '@fastify/cors';
import { healthRoutes } from './routes/health.js';
import { authRoutes } from './routes/auth.js';
import { progressRoutes } from './routes/progress.js';
import { lessonCompletionRoutes } from './routes/lesson-completions.js';
import { habitRoutes } from './routes/habits.js';
import { accountRoutes } from './routes/account.js';
import { shopRoutes } from './routes/shop.js';
import { socialRoutes } from './routes/social.js';
import { courseRoutes } from './routes/courses.js';
import { aiRoutes } from './routes/ai.js';
import { closeDb, runMigrations } from './db/client.js';
import { parseTrustProxyHops } from './client-ip.js';
import { rateLimitPlugin } from './rate-limit.js';
import cacheHeadersPlugin from './cache-headers.js';

const trustProxyHops = parseTrustProxyHops(process.env.TRUST_PROXY_HOPS);

const app = Fastify({
  logger: true,
  // Trust exactly the configured number of platform proxy hops. Fastify's
  // types omit proxy-addr's numeric form, so express it as the equivalent
  // predicate (hop 0 is the socket peer). Invalid values fail closed to 0
  // inside parseTrustProxyHops.
  trustProxy:
    trustProxyHops > 0 ? (_address, hop) => hop < trustProxyHops : false,
});

if (trustProxyHops === 0 && process.env.TRUST_PROXY_HOPS) {
  app.log.warn(
    `Ignoring invalid TRUST_PROXY_HOPS=${process.env.TRUST_PROXY_HOPS}; ` +
      'expected an integer between 0 and 8.',
  );
}

const clientOrigins = (process.env.CLIENT_ORIGINS ?? 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

async function main() {
  await app.register(cors, {
    origin: clientOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  });
  await app.register(compress, {
    global: true,
    globalDecompression: false,
    threshold: 1024,
    encodings: ['br', 'gzip'],
  });
  await app.register(rateLimitPlugin);
  await app.register(cacheHeadersPlugin);
  await app.register(healthRoutes);
  await app.register(authRoutes);
  await app.register(progressRoutes);
  await app.register(lessonCompletionRoutes);
  await app.register(habitRoutes);
  await app.register(accountRoutes);
  await app.register(shopRoutes);
  await app.register(socialRoutes);
  await app.register(courseRoutes);
  await app.register(aiRoutes);
  app.addHook('onClose', async () => {
    await closeDb();
  });
  try {
    await runMigrations();
    app.log.info('Database migrations applied.');
  } catch (err) {
    app.log.warn({ err }, 'Migration step skipped/failed (DB may be unavailable).');
  }

  const port = Number(process.env.PORT ?? 3001);
  const host = process.env.HOST ?? '0.0.0.0';
  await app.listen({ port, host });
  app.log.info(`Speeko API listening on http://${host}:${port}`);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
