/* Constellation behind the contact section: drifting points link to each other and to the pointer.
   Ported from the approved mock-up (portfolio/mockups/space-theme.html).
   Reduced motion: points stay still; redraw only when the pointer moves. Pauses off-screen. */
export function startConstellation(wrap: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lineRGB = '220,211,255'; // --head
  type Pt = { x: number; y: number; vx: number; vy: number };
  let pts: Pt[] = [];
  let CW = 0, CH = 0, mx = -999, my = -999, raf = 0, running = false;

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    CW = wrap.clientWidth; CH = wrap.clientHeight;
    canvas.width = CW * d; canvas.height = CH * d;
    ctx!.setTransform(d, 0, 0, d, 0, 0);
    pts = Array.from({ length: Math.round((CW * CH) / 14000) }, () => ({
      x: Math.random() * CW, y: Math.random() * CH, vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
    }));
  }

  function draw() {
    ctx!.clearRect(0, 0, CW, CH);
    if (!reduced) for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > CW) p.vx *= -1;
      if (p.y < 0 || p.y > CH) p.vy *= -1;
    }
    ctx!.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) {
          ctx!.strokeStyle = `rgba(${lineRGB},${(0.16 * (1 - d / 120)).toFixed(3)})`;
          ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(b.x, b.y); ctx!.stroke();
        }
      }
      const dm = Math.hypot(a.x - mx, a.y - my);
      if (dm < 170) {
        ctx!.strokeStyle = `rgba(${lineRGB},${(0.5 * (1 - dm / 170)).toFixed(3)})`;
        ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(mx, my); ctx!.stroke();
      }
      ctx!.fillStyle = `rgba(${lineRGB},.75)`;
      ctx!.fillRect(a.x - 1, a.y - 1, 2, 2);
    }
  }

  function loop() {
    draw();
    raf = requestAnimationFrame(loop);
  }
  function setRunning(on: boolean) {
    if (reduced || on === running) return;
    running = on;
    cancelAnimationFrame(raf);
    if (on) raf = requestAnimationFrame(loop);
  }

  size();
  draw();
  new ResizeObserver(() => { size(); draw(); }).observe(wrap);
  wrap.addEventListener('pointermove', (e) => {
    const r = wrap.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top;
    if (reduced) draw();
  });
  wrap.addEventListener('pointerleave', () => { mx = my = -999; if (reduced) draw(); });
  let inView = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; setRunning(inView && !document.hidden); }).observe(wrap);
  document.addEventListener('visibilitychange', () => setRunning(inView && !document.hidden));
}
