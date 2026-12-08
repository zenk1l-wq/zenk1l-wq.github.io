// BedBoard page backdrop: a clean white-blue 3D ward.
// A light-blue perspective grid floor drifts toward the viewer (idea from the "3D Tron Grid Background"
// by thegridcn on 21st.dev, https://21st.dev/@thegridcn/components/grid, rebuilt in plain three.js),
// with soft 3D medical crosses floating and turning above it. The camera follows the pointer a little.
// Reduced motion: one still frame. No WebGL: the CSS gradient behind the canvas stays on its own.
import * as THREE from 'three';

const HORIZON = 0xeaf3fc; // matches the CSS gradient where the floor meets the sky

export function startWard(canvas: HTMLCanvasElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch {
    return; // no WebGL: keep the CSS backdrop
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(HORIZON, 14, 62);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  const base = new THREE.Vector3(0, 3.4, 10);
  camera.position.copy(base);
  const target = new THREE.Vector3(0, 1.6, -20);

  // Floor grid: 2-unit cells, scrolled by up to one cell so the drift loops without a jump.
  const CELL = 2;
  const grid = new THREE.GridHelper(200, 100, 0x5aaef0, 0x9ccbf3);
  const gm = grid.material as THREE.Material;
  gm.transparent = true;
  gm.opacity = 0.6;
  scene.add(grid);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xbcd9f5, 1.7));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(6, 12, 8);
  scene.add(sun);

  // Medical cross: a plus shape, extruded with soft bevels.
  const a = 0.19, b = 0.58;
  const shape = new THREE.Shape();
  const pts: [number, number][] = [[-a, b], [a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a]];
  shape.moveTo(...pts[0]);
  pts.slice(1).forEach((p) => shape.lineTo(...p));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4 });
  geo.center();

  const tints = [0x7cc3ff, 0xffffff, 0x9df2c8, 0xb7dcff];
  const mats = tints.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.28, metalness: 0.08, transparent: true, opacity: 0.85 }));

  // Crosses sit in the side margins (outside the ~1080px content column on desktop) at several depths,
  // so they frame the text instead of sitting behind it. side: -1 left, 1 right; edge: 0 = screen centre, 1 = screen edge.
  const spots: [number, number, number, number, number][] = [
    [-1, 0.86, 4.4, -6, 1.1], [1, 0.84, 3.6, -8, 1.2], [-1, 0.9, 6.4, -16, 1.1], [1, 0.88, 7.0, -18, 1.0],
    [-1, 0.8, 2.6, -24, 1.4], [1, 0.82, 5.0, -26, 1.4], [1, 0.95, 9.0, -34, 1.3], [-1, 0.94, 8.2, -36, 1.5],
  ];
  // Half the visible width at a given depth (camera at z = 10, 55° fov, 16:10 screen).
  const halfW = (z: number) => Math.tan((55 / 2) * (Math.PI / 180)) * (10 - z) * 1.6;
  const crosses = spots.map(([side, edge, y, z, s], i) => {
    const m = new THREE.Mesh(geo, mats[i % mats.length]);
    m.position.set(side * edge * halfW(z), y, z);
    m.scale.setScalar(s);
    m.rotation.set(0.25 * (i % 3), i * 0.7, 0.1 * i);
    m.userData = { y, phase: i * 1.3, spin: 0.18 + (i % 4) * 0.06 };
    scene.add(m);
    return m;
  });

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Narrow screens: pull back a little so the crosses stay in view at the sides.
    camera.fov = w < 700 ? 68 : 55;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  }, { passive: true });

  const draw = (t: number) => {
    grid.position.z = ((t * 0.9) % CELL);
    crosses.forEach((m) => {
      const u = m.userData as { y: number; phase: number; spin: number };
      m.rotation.y += u.spin * 0.016;
      m.position.y = u.y + Math.sin(t * 0.7 + u.phase) * 0.35;
    });
    camera.position.x += (base.x + pointer.x * 1.6 - camera.position.x) * 0.04;
    camera.position.y += (base.y - pointer.y * 0.8 - camera.position.y) * 0.04;
    camera.lookAt(target);
    renderer.render(scene, camera);
  };

  if (still) {
    draw(0);
    return;
  }
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => draw(clock.getElapsedTime()));
  document.addEventListener('visibilitychange', () => {
    renderer.setAnimationLoop(document.hidden ? null : () => draw(clock.getElapsedTime()));
  });
}
