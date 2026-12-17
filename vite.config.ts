import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pkg from './package.json' with { type: 'json' };
import { defineConfig, type Plugin } from 'vite';

const TIMELINE_JSON_PATH = path.resolve('src/lib/events/data/timeline.json');

function localTimelineAdminPlugin(): Plugin {
  return {
    name: 'local-timeline-admin',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__admin/timeline', (req, res) => {
        void (async () => {
          try {
            if (req.method === 'GET') {
              const raw = await readFile(TIMELINE_JSON_PATH, 'utf8');
              res.setHeader('Content-Type', 'application/json');
              res.end(raw);
              return;
            }

            if (req.method === 'PUT') {
              const body = await readRequestBody(req);
              const parsed = JSON.parse(body) as unknown;
              assertTimelineShape(parsed);
              await writeFile(TIMELINE_JSON_PATH, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
              return;
            }

            res.statusCode = 405;
            res.end('Method not allowed');
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Invalid request';
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: false, error: message }));
          }
        })();
      });
    },
  };
}

function readRequestBody(req: import('node:http').IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk: Buffer) => {
      data += chunk.toString('utf8');
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function assertTimelineShape(value: unknown): void {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Timeline data must be an object');
  }
  const record = value as Record<string, unknown>;
  if (!Array.isArray(record.pointEvents) || !Array.isArray(record.eras)) {
    throw new Error('Timeline data must contain pointEvents and eras arrays');
  }
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  envPrefix: ['VITE_', 'PUBLIC_'],
  plugins: [
    localTimelineAdminPlugin(),
    sveltekit({
      compilerOptions: {
        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
      },
      adapter: adapter({ fallback: '404.html' }),
      paths: {
        // BASE_PATH='' can be set explicitly for custom domains/user pages.
        base: (process.env.BASE_PATH ?? (process.env.CI ? '/history-of' : '')) as '' | `/${string}`,
      },
      prerender: {
        handleUnseenRoutes: 'ignore',
      },
    }),
  ],
});
