// Skills scroll morph: logo tiles start as a slowly turning ring, then sweep into a curved row as
// the section scrolls. Idea from "Scroll Morph Hero" by prashantsom75 on 21st.dev
// (https://21st.dev/@prashantsom75/components/scroll-morph-hero), rebuilt with GSAP for this site.
// Reduced motion or no JS: the tiles stay a plain wrapped row (the CSS default).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function startSkillMorph(root: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.live) return;
  gsap.registerPlugin(ScrollTrigger);

  const stage = root.querySelector<HTMLElement>('.morph-stage')!;
  const tiles = [...root.querySelectorAll<HTMLElement>('.mt')];
  const n = tiles.length;
  root.dataset.live = '1';

  let target = 0, p = 0, spin = 0;
  ScrollTrigger.create({
    trigger: root, start: 'top top', end: 'bottom bottom',
    onUpdate: (st) => { target = st.progress; },
  });

  const render = (_t: number, dt: number) => {
    p += (target - p) * Math.min(1, dt / 120); // smooth catch-up to the scroll position
    spin += (dt / 1000) * 0.12 * (1 - p);      // the ring turns gently until it lines up
    root.style.setProperty('--p', p.toFixed(3));

    const w = stage.clientWidth, h = stage.clientHeight;
    const narrow = w < 640;
    const s = narrow ? 36 : Math.max(40, Math.min(60, w * 0.05)); // phones: smaller tiles so the ring never overlaps
    root.style.setProperty('--s', `${s}px`);
    const R = Math.min(w * 0.42, h * 0.34);

    // Row layout: one curved row, or three on narrow screens.
    const rows = narrow ? 3 : 1;
    const perRow = Math.ceil(n / rows);
    const gap = Math.min(s * 1.22, (w * 0.94) / perRow);
    const half = (gap * (perRow - 1)) / 2;
    const curve = h * 0.04;

    tiles.forEach((el, i) => {
      // Ring position (tangent to the circle).
      const a = (i / n) * Math.PI * 2 + spin - Math.PI / 2;
      const rx = Math.cos(a) * R, ry = Math.sin(a) * R, rr = a + Math.PI / 2;
      // Row position (a gentle smile: edges dip, tiles tilt with the curve).
      const row = Math.floor(i / perRow), col = i % perRow;
      const cols = Math.min(perRow, n - row * perRow);
      const xn = cols > 1 ? (col - (cols - 1) / 2) / ((perRow - 1) / 2) : 0;
      const ax = xn * half, ay = h * 0.12 + row * s * 1.3 + curve * xn * xn;
      const ar = Math.atan((2 * curve * xn) / Math.max(half, 1));
      // Staggered: tiles leave the ring one after another.
      const k = ease(Math.min(1, Math.max(0, p * 1.5 - (i / n) * 0.5)));
      // Unwind the ring angle so tiles land upright instead of spinning a full turn.
      const r0 = ((rr + Math.PI) % (Math.PI * 2)) - Math.PI;
      el.style.transform = `translate(-50%, -50%) translate(${rx + (ax - rx) * k}px, ${ry + (ay - ry) * k}px) rotate(${r0 + (ar - r0) * k}rad)`;
    });
  };
  gsap.ticker.add(render);
}
