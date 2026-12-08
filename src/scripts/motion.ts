/* Site motion (step 7): scroll reveals, trajectory line drawing on scroll, chapter rail.
   Reduced motion: nothing hides or moves; the timeline is shown fully drawn. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function startMotion() {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  root.classList.add('motion-ready');

  // Reveals.
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }),
    { threshold: 0.15, rootMargin: '0px 0px -5% 0px' },
  );
  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  gsap.registerPlugin(ScrollTrigger);

  // Trajectory: the accent line draws as the section scrolls past.
  const traj = document.getElementById('traj');
  if (traj) {
    traj.querySelectorAll<HTMLElement>('.stop').forEach((stop) => {
      // Light the node when the stop reaches the reading line (70% down the screen).
      ScrollTrigger.create({
        trigger: stop, start: 'top 70%',
        onEnter: () => stop.classList.add('lit'),
        onLeaveBack: () => stop.classList.remove('lit'),
      });
      // Fill the segment down to the next stop while this one scrolls past.
      const fill = stop.querySelector('.fill');
      if (fill) {
        gsap.fromTo(fill, { scaleY: 0 }, {
          scaleY: 1, ease: 'none',
          scrollTrigger: { trigger: stop, start: 'top 70%', end: 'bottom 70%', scrub: 0.4 },
        });
      }
    });
  }

  // Chapter rail: highlight the chapter in view and fill its bar.
  const rail = document.querySelector<HTMLElement>('.rail');
  if (rail) {
    rail.querySelectorAll<HTMLAnchorElement>('a[data-target]').forEach((link) => {
      const target = document.getElementById(link.dataset.target!);
      if (!target) return;
      const bar = link.querySelector<HTMLElement>('.fill');
      ScrollTrigger.create({
        trigger: target,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => link.classList.toggle('active', self.isActive),
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleY(${self.progress.toFixed(3)})`; },
      });
    });
    ScrollTrigger.create({
      trigger: '#about',
      start: 'top 80%',
      endTrigger: 'html',
      end: 'bottom bottom',
      onToggle: (self) => rail.classList.toggle('shown', self.isActive),
    });
  }
}
