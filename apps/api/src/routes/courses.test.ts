import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import Fastify, { type FastifyInstance } from 'fastify';
import compress from '@fastify/compress';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import cacheHeadersPlugin, { NO_STORE_CACHE_CONTROL } from '../cache-headers.js';
import { COURSE_CACHE_CONTROL, courseRoutes } from './courses.js';

const COURSE = {
  id: 'hi-starter',
  locale: 'hi',
  title: 'Hindi Starter',
  difficulty: 'A1',
  version: '1.0.0',
  reviewStatus: 'automated_reviewed',
  units: [
    {
      id: 'u1',
      title: 'Unit one',
      order: 0,
      reviewStatus: 'automated_reviewed',
      lessons: [
        {
          id: 'l1',
          title: 'Lesson one',
          order: 0,
          difficulty: 'A1',
          reviewStatus: 'automated_reviewed',
          exercises: [
            {
              id: 'e1',
              kind: 'chooseMeaning',
              prompt: 'What does this word mean? '.repeat(100),
              options: ['One', 'Two'],
              answerIndex: 0,
            },
          ],
        },
      ],
    },
  ],
};
const MANIFEST = [
  {
    id: 'hi-starter',
    locale: 'hi',
    title: 'Hindi Starter',
    difficulty: 'A1',
    units: 1,
    lessons: 1,
    exercises: 1,
    reviewStatus: 'automated_reviewed',
    file: 'hi-starter.json',
  },
];

describe('course routes', () => {
  let app: FastifyInstance;
  let dir: string;

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'speeko-courses-'));
    writeFileSync(join(dir, 'hi-starter.json'), JSON.stringify(COURSE, null, 2));
    writeFileSync(join(dir, 'manifest.json'), JSON.stringify(MANIFEST, null, 2));
    app = Fastify();
    await app.register(compress, {
      global: true,
      globalDecompression: false,
      threshold: 1024,
      encodings: ['br', 'gzip'],
    });
    await app.register(cacheHeadersPlugin);
    await app.register(courseRoutes, { contentDir: dir });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it('serves cached course JSON with a public cache policy and weak ETag', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/api/courses/hi-starter',
      headers: { 'accept-encoding': 'identity' },
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe(COURSE_CACHE_CONTROL);
    expect(res.headers['content-type']).toBe('application/json; charset=utf-8');
    expect(res.headers['vary']).toBe('Accept-Encoding');
    expect(res.headers['etag']).toMatch(/^W\/"[A-Za-z0-9_-]+"$/);
    expect(res.json()).toEqual(COURSE);
  });

  it('returns 304 for matching weak or strong validators and preserves caching headers', async () => {
    const first = await app.inject({
      method: 'GET',
      url: '/api/courses/hi-starter',
      headers: { 'accept-encoding': 'identity' },
    });
    const etag = first.headers['etag'] as string;
    for (const candidate of [etag, etag.slice(2), `W/"stale", ${etag}`, '*']) {
      const res = await app.inject({
        method: 'GET',
        url: '/api/courses/hi-starter',
        headers: { 'if-none-match': candidate },
      });
      expect(res.statusCode).toBe(304);
      expect(res.body).toBe('');
      expect(res.headers['cache-control']).toBe(COURSE_CACHE_CONTROL);
      expect(res.headers['etag']).toBe(etag);
      expect(res.headers['vary']).toBe('Accept-Encoding');
    }
    const miss = await app.inject({
      method: 'GET',
      url: '/api/courses/hi-starter',
      headers: { 'if-none-match': 'W/"other"' },
    });
    expect(miss.statusCode).toBe(200);
  });

  it('compresses large course JSON when the client accepts br or gzip', async () => {
    const identity = await app.inject({
      method: 'GET',
      url: '/api/courses/hi-starter',
      headers: { 'accept-encoding': 'identity' },
    });
    const gzip = await app.inject({
      method: 'GET',
      url: '/api/courses/hi-starter',
      headers: { 'accept-encoding': 'gzip' },
    });
    expect(gzip.statusCode).toBe(200);
    expect(gzip.headers['content-encoding']).toBe('gzip');
    expect(gzip.rawPayload.length).toBeLessThan(identity.rawPayload.length);

    const br = await app.inject({
      method: 'GET',
      url: '/api/courses/hi-starter',
      headers: { 'accept-encoding': 'br' },
    });
    expect(br.statusCode).toBe(200);
    expect(br.headers['content-encoding']).toBe('br');
    expect(br.rawPayload.length).toBeLessThan(identity.rawPayload.length);
  });

  it('caches the manifest and serves validated course files', async () => {
    const manifest = await app.inject({ method: 'GET', url: '/api/courses' });
    expect(manifest.statusCode).toBe(200);
    expect(manifest.headers['cache-control']).toBe(COURSE_CACHE_CONTROL);
    expect(manifest.headers['etag']).toMatch(/^W\//);
    expect(manifest.json()).toEqual(MANIFEST);
  });

  it('reuses the in-memory copy and does not cache failures', async () => {
    const first = await app.inject({ method: 'GET', url: '/api/courses/hi-starter' });
    writeFileSync(
      join(dir, 'hi-starter.json'),
      JSON.stringify({ ...COURSE, title: 'Changed on disk' }),
    );
    const second = await app.inject({ method: 'GET', url: '/api/courses/hi-starter' });
    expect(second.headers['etag']).toBe(first.headers['etag']);
    expect(second.json()).toEqual(COURSE);

    const missing = await app.inject({ method: 'GET', url: '/api/courses/te-starter' });
    expect(missing.statusCode).toBe(404);
    expect(missing.headers['cache-control']).toBe(NO_STORE_CACHE_CONTROL);

    writeFileSync(
      join(dir, 'te-starter.json'),
      JSON.stringify({ ...COURSE, id: 'te-starter', locale: 'te' }),
    );
    const recovered = await app.inject({ method: 'GET', url: '/api/courses/te-starter' });
    expect(recovered.statusCode).toBe(200);
    expect(recovered.json().id).toBe('te-starter');
  });

  it('rejects invalid ids and keeps errors no-store and uncompressed', async () => {
    const invalid = await app.inject({
      method: 'GET',
      url: '/api/courses/BAD_ID',
      headers: { 'accept-encoding': 'gzip' },
    });
    expect(invalid.statusCode).toBe(400);
    expect(invalid.headers['cache-control']).toBe(NO_STORE_CACHE_CONTROL);
    expect(invalid.headers['content-encoding']).toBeUndefined();

    const missing = await app.inject({
      method: 'GET',
      url: '/api/courses/no-such-course',
      headers: { 'accept-encoding': 'gzip' },
    });
    expect(missing.statusCode).toBe(404);
    expect(missing.headers['cache-control']).toBe(NO_STORE_CACHE_CONTROL);
  });
});
