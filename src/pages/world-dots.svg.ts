// Static dotted world map for the MyAvailability backdrop (built once, cached by the browser).
import type { APIRoute } from 'astro';
import { dotsSvg } from '../lib/world-map';

export const GET: APIRoute = () =>
  new Response(dotsSvg(), { headers: { 'Content-Type': 'image/svg+xml' } });
