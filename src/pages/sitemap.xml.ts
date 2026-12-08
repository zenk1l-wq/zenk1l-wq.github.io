// Minimal sitemap, built at build time from the project collection.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL('https://zenk1l-wq.github.io')).href.replace(/\/$/, '');
  const projects = await getCollection('projects', ({ data }) => !data.draft);
  const paths = ['/', '/resume/', ...projects.map((p) => `/projects/${p.id}/`)];
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    paths.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
