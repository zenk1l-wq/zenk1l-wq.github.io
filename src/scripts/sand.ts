/* Drifting sand for the desert backdrop (DeepDrill page): fine grains blow left to right
   with a slow wave. Reduced motion: grains drawn once and stay still. Pauses while the tab is hidden. */
export function startSand(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  type Grain = { x: number; y: number; z: number; p: number };
  let grains: Grain[] = [];
  let W = 0, H = 0, raf = 0, last = 0;

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * d; canvas.height = H * d;
    ctx!.setTransform(d, 0, 0, d, 0, 0);
    grains = Array.from({ length: Math.round((W * H) / 9000) }, () => ({
      x: Math.random() * W, y: Math.random() * H, z: Math.random(), p: Math.random() * 6.28,
    }));
  }

  function draw(t: number, dt: number) {
    ctx!.clearRect(0, 0, W, H);
    for (const g of grains) {
      if (!reduced) {
        g.x += (14 + g.z * 46) * dt;                        // wind, nearer grains faster
        g.y += Math.sin(t / 1300 + g.p) * (4 + g.z * 6) * dt; // slow wave
        if (g.x > W + 4) { g.x = -4; g.y = Math.random() * H; }
      }
      const a = 0.12 + g.z * 0.38;
      ctx!.fillStyle = `rgba(242,206,160,${a.toFixed(3)})`;
      const r = 0.6 + g.z * 1.1;
      ctx!.fillRect(g.x, g.y, r, r);
    }
  }

  function loop(t: number) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t;
    draw(t, dt);
    raf = requestAnimationFrame(loop);
  }

  size();
  addEventListener('resize', () => { size(); if (reduced) draw(0, 0); });
  if (reduced) draw(0, 0);
  else {
    raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', () => {
      cancelAnimationFrame(raf); last = 0;
      if (!document.hidden) raf = requestAnimationFrame(loop);
    });
  }
}
