/* Fixed starfield behind the whole page: stars twinkle and drift with scroll parallax.
   Ported from the approved mock-up (portfolio/mockups/space-theme.html).
   Reduced motion: no twinkle, redraw only on scroll/resize. Pauses while the tab is hidden. */
export function startStarfield(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  type Star = { x: number; y: number; z: number; p: number };
  let stars: Star[] = [];
  let W = 0, H = 0, raf = 0;

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx!.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({ length: Math.round((W * H) / 5200) }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: Math.random(), p: Math.random() * 6.28,
    }));
  }

  function draw(t: number) {
    ctx!.clearRect(0, 0, W, H);
    const sy = scrollY;
    for (const s of stars) {
      const y = (((s.y - sy * (0.04 + s.z * 0.16)) % H) + H) % H;
      const a = (0.25 + s.z * 0.6) * (reduced ? 1 : 0.75 + 0.25 * Math.sin(t / 700 + s.p));
      ctx!.fillStyle = `rgba(214,226,246,${a.toFixed(3)})`;
      const r = 0.4 + s.z * 0.9;
      ctx!.fillRect(s.x, y, r, r);
    }
  }

  function loop(t: number) {
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  size();
  addEventListener('resize', () => { size(); if (reduced) draw(0); });
  if (reduced) {
    draw(0);
    addEventListener('scroll', () => draw(0), { passive: true });
  } else {
    raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    });
  }
}
