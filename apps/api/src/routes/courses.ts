import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(here, '../../../../content/dist');

/** Shared course content is safe for browsers/proxies to cache briefly. */
export const COURSE_CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=86400';

interface CachedCourseFile {
  body: string;
  etag: string;
}

export interface CourseRoutesOptions {
  /** Overrides the built content directory (tests). */
  contentDir?: string;
}

function createCourseFileLoader(contentDir: string) {
  // Course JSON is immutable for the lifetime of a deploy. Keep one validated
  // serialized copy per file so repeat requests avoid disk I/O and JSON parsing.
  const fileCache = new Map<string, Promise<CachedCourseFile>>();

  return function loadCourseFile(fileName: string): Promise<CachedCourseFile> {
    const cached = fileCache.get(fileName);
    if (cached) return cached;
    const pending = readFile(path.join(contentDir, fileName), 'utf8').then((raw) => {
      // Parse once so a corrupt bundle fails loudly instead of being cached.
      // Re-serialize compactly: the build writes pretty JSON for review, but
      // the wire response should not carry indentation whitespace.
      const body = JSON.stringify(JSON.parse(raw));
      // Weak tag: the same hash addresses br/gzip/identity representations.
      const etag = `W/"${createHash('sha1').update(body).digest('base64url')}"`;
      return { body, etag };
    });
    fileCache.set(fileName, pending);
    pending.catch(() => {
      if (fileCache.get(fileName) === pending) fileCache.delete(fileName);
    });
    return pending;
  };
}

function opaqueTag(tag: string): string {
  return tag.startsWith('W/') ? tag.slice(2) : tag;
}

function matchesIfNoneMatch(header: string | string[] | undefined, etag: string): boolean {
  if (!header) return false;
  const value = Array.isArray(header) ? header.join(',') : header;
  const expected = opaqueTag(etag);
  return value.split(',').some((candidate) => {
    const tag = candidate.trim();
    return tag === '*' || opaqueTag(tag) === expected;
  });
}

function sendCourse(
  request: FastifyRequest,
  reply: FastifyReply,
  cached: CachedCourseFile,
) {
  reply.header('Cache-Control', COURSE_CACHE_CONTROL);
  reply.header('ETag', cached.etag);
  reply.header('Vary', 'Accept-Encoding');
  if (matchesIfNoneMatch(request.headers['if-none-match'], cached.etag)) {
    return reply.code(304).send();
  }
  return reply.type('application/json; charset=utf-8').send(cached.body);
}

export async function courseRoutes(
  app: FastifyInstance,
  options: CourseRoutesOptions = {},
) {
  const loadCourseFile = createCourseFileLoader(options.contentDir ?? CONTENT_DIR);

  app.get('/api/courses', async (request, reply) => {
    try {
      const manifest = await loadCourseFile('manifest.json');
      return sendCourse(request, reply, manifest);
    } catch {
      return reply.status(500).send({ error: 'Course manifest could not be loaded.' });
    }
  });

  app.get('/api/courses/:id', async (request, reply) => {
    const id = (request.params as { id: string }).id;
    if (!/^[a-z0-9-]+$/.test(id)) {
      return reply.status(400).send({ error: 'Invalid course id.' });
    }
    try {
      const course = await loadCourseFile(`${id}.json`);
      return sendCourse(request, reply, course);
    } catch {
      return reply.status(404).send({ error: 'Course not found.' });
    }
  });
}
