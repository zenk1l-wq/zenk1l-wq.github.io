/* DeepDrill 3D drilling rig (React Three Fiber island).
   Ported from the step 3 prototype (portfolio/mockups/deepdrill.html).
   Palettes: 'space' (Aurora, main site) and 'desert' (dusk desert, used on the DeepDrill page).
   Drag to turn it. Reduced motion: still frame, no sway, no particles moving.
   Scroll dive: inside a tall .dive-track wrapper the stage sticks while the bit drills to target depth.
   Layer story: while the bit drills, a caption tells one chapter of the project per rock layer. */
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';

// Colour palettes. Only colours differ; geometry and motion are the same in every palette.
const PALETTES = {
  // Aurora (main site): lavender steel, mint bit, cool strata.
  space: {
    bg: '#05070D', steel: '#DCD3FF', accent: '#8EF0CF', accentHue: 0.44,
    deck: '#262C3A', leg: '#1C212C', dust: '#C4D7F2',
    cabin: '#3A4254', mast: '#7E78A3', pipe: '#CFD6E0', floor: '#12151C', surface: '#1A1F2A',
    skyLight: '#B8C4FF', groundLight: '#0A0D14', sun: '#FFF2CC',
    strata: ['#2F2B38', '#4B4262', '#232A3A', '#5C5876', '#1D4A45'],
  },
  // Desert at dusk (DeepDrill page): weathered sand-coloured steel, amber bit, sand and rock strata.
  desert: {
    bg: '#24140C', steel: '#E8B98A', accent: '#F2A65A', accentHue: 0.08,
    deck: '#4A3424', leg: '#2E1F15', dust: '#F2CEA0',
    cabin: '#5A4030', mast: '#A88A6C', pipe: '#D9CBB8', floor: '#1C120C', surface: '#C49A64',
    skyLight: '#FFD9A8', groundLight: '#3A2414', sun: '#FFC98A',
    strata: ['#B98B55', '#9A5E33', '#4E3A2E', '#B7A385', '#2B1D16'],
  },
} as const;
export type RigTheme = keyof typeof PALETTES;
type Palette = (typeof PALETTES)[RigTheme];
const PaletteCtx = createContext<Palette>(PALETTES.space);
const usePalette = () => useContext(PaletteCtx);

// Formation names (top to bottom).
export const FORM = ['TOPSOIL', 'SANDSTONE', 'SHALE', 'LIMESTONE', 'RESERVOIR'];
const LAYER = 1.1, R = 4.2, OPEN = Math.PI * 1.5, CAM_YAW = 0.65;
const H = 4.4, BASE = 0.9, TOP = 0.18;
const BORE_TOP = 0.52 + H;
const TD = -FORM.length * LAYER + 0.4; // target depth (bottom of bore)

/** One story chapter per rock layer (top to bottom), passed in from the page (built from the content files). */
export type Chapter = {
  kicker: string;
  title: string;
  body: string;
  href?: string;
  linkLabel?: string;
};

type Readout = { depth: RefObject<HTMLElement | null>; form: RefObject<HTMLElement | null> };
type Env = { reduced: boolean; low: boolean; small: boolean };

function Mat({ color, ...rest }: { color: string } & Partial<THREE.MeshStandardMaterialParameters>) {
  return <meshStandardMaterial color={color} roughness={0.75} metalness={0.2} flatShading {...rest} />;
}

function Strata() {
  const P = usePalette();
  return (
    <group rotation-y={CAM_YAW - Math.PI * 1.75}>
      {/* top cap, cut the same way so you can see into the bore */}
      <mesh position-y={0.01}>
        <cylinderGeometry args={[R, R, 0.02, 9, 1, false, 0, OPEN]} />
        <Mat color={P.surface} />
      </mesh>
      {P.strata.map((c, i) => {
        const y = -i * LAYER - LAYER / 2;
        // cut faces: lighter, nudged toward lavender so the layers read clearly
        const face = new THREE.Color(c).lerp(new THREE.Color(P.steel), 0.22).getStyle();
        return (
          <group key={i}>
            <mesh position-y={y}>
              <cylinderGeometry args={[R, R, LAYER, 9, 1, true, 0, OPEN]} />
              <Mat color={c} side={THREE.DoubleSide} />
            </mesh>
            {[0, OPEN].map((a) => (
              <mesh key={a} position={[(Math.sin(a) * R) / 2, y, (Math.cos(a) * R) / 2]} rotation-y={a + Math.PI / 2}>
                <planeGeometry args={[R, LAYER]} />
                <Mat color={face} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

function Derrick() {
  const P = usePalette();
  const beams = useMemo(() => {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const pt = (cx: number, cz: number, y: number) => {
      const s = BASE + (TOP - BASE) * (y / H);
      return new THREE.Vector3(cx * s, 0.52 + y, cz * s);
    };
    const list: { pos: THREE.Vector3; quat: THREE.Quaternion; len: number }[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    const beam = (a: THREE.Vector3, b: THREE.Vector3) => {
      const d = new THREE.Vector3().subVectors(b, a);
      list.push({
        pos: a.clone().addScaledVector(d, 0.5),
        quat: new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()),
        len: d.length(),
      });
    };
    corners.forEach(([x, z]) => beam(pt(x, z, 0), pt(x, z, H)));
    for (let k = 0; k < 6; k++) {
      const y0 = (k * H) / 6, y1 = ((k + 1) * H) / 6;
      corners.forEach(([x, z], i) => {
        const [x2, z2] = corners[(i + 1) % 4];
        beam(pt(x, z, y1), pt(x2, z2, y1));
        beam(pt(x, z, y0), pt(x2, z2, y1));
      });
    }
    return list;
  }, []);

  return (
    <group>
      <mesh position-y={0.4}>
        <boxGeometry args={[3.2, 0.25, 2.6]} />
        <Mat color={P.deck} />
      </mesh>
      {[[-1.4, -1.1], [1.4, -1.1], [-1.4, 1.1], [1.4, 1.1]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.2, z]}>
          <boxGeometry args={[0.18, 0.4, 0.18]} />
          <Mat color={P.leg} />
        </mesh>
      ))}
      {beams.map((b, i) => (
        <mesh key={i} position={b.pos} quaternion={b.quat}>
          <cylinderGeometry args={[0.035, 0.035, b.len, 5]} />
          <Mat color={P.steel} metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
      <mesh position-y={0.52 + H + 0.1}>
        <boxGeometry args={[0.5, 0.2, 0.5]} />
        <Mat color={P.steel} metalness={0.55} roughness={0.35} />
      </mesh>
      {/* cabin + beacon mast */}
      <mesh position={[2.3, 0.45, 1.5]}>
        <boxGeometry args={[1.1, 0.8, 0.9]} />
        <Mat color={P.cabin} />
      </mesh>
      <mesh position={[2.3, 0.55, 1.96]}>
        <planeGeometry args={[0.8, 0.3]} />
        <meshBasicMaterial color={P.accent} />
      </mesh>
      <mesh position={[-2.5, 1.1, -1.3]}>
        <cylinderGeometry args={[0.03, 0.05, 2.2, 6]} />
        <Mat color={P.mast} />
      </mesh>
    </group>
  );
}

function Dust({ count }: { count: number }) {
  const P = usePalette();
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 22;
      a[i * 3 + 1] = Math.random() * 12 - 6;
      a[i * 3 + 2] = (Math.random() - 0.5) * 22;
    }
    return a;
  }, [count]);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={P.dust} size={0.03} transparent opacity={0.5} />
    </points>
  );
}

/** Drill string, bit, cuttings, beacon pulse, camera and readouts. */
const STICKY_TOP = 88; // must match .stage-rig { top } on the page
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Scroll progress through the tall .dive-track wrapper (0 at top, 1 at end). */
function diveProgress(track: HTMLElement | null) {
  if (!track) return 0;
  const r = track.getBoundingClientRect();
  const stage = (track.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0;
  const run = r.height - stage;
  return run > 0 ? clamp01((STICKY_TOP - r.top) / run) : 0;
}

function Rig({ env, readout, pointer, drag, track, onLayer }: {
  track: RefObject<HTMLElement | null>;
  onLayer: (i: number) => void;
  env: Env;
  readout: Readout;
  pointer: RefObject<{ x: number; y: number }>;
  drag: RefObject<{ yaw: number; pitch: number; active: boolean }>;
}) {
  const P = usePalette();
  const { camera, size } = useThree();
  const pipe = useRef<THREE.Mesh>(null);
  const bit = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.PointLight>(null);
  const beacon = useRef<THREE.MeshBasicMaterial>(null);
  const cuttingsGeo = useRef<THREE.BufferGeometry>(null);

  const NC = env.low ? 120 : 260;
  const { cp, cv } = useMemo(() => {
    const cp = new Float32Array(NC * 3), cv = new Float32Array(NC);
    for (let i = 0; i < NC; i++) { cp[i * 3 + 1] = -99; cv[i] = 0.6 + Math.random() * 0.8; }
    return { cp, cv };
  }, [NC]);

  const layer = useRef(-2);
  const cam = useRef({ yaw: CAM_YAW, pitch: 0.28, dist: 0, first: true, target: new THREE.Vector3() });

  useEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.fov = env.small ? 50 : 38;
    // Shift the picture away from the story caption: right of the side panel on desktop,
    // up from the bottom caption on phones (a screen-space offset, so the 3D framing is unchanged).
    const w = size.width, h = size.height;
    if (env.reduced) c.clearViewOffset();
    else if (env.small) c.setViewOffset(w, h, 0, Math.round(h * 0.13), w, h);
    else c.setViewOffset(w, h, -Math.round(Math.min(190, w * 0.17)), 0, w, h);
    c.updateProjectionMatrix();
  }, [camera, env.small, env.reduced, size.width, size.height]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05), t = state.clock.elapsedTime;
    const still = env.reduced;

    // Scroll dive (step 7): scrolling the page pushes the bit down to target depth.
    // The bit moves linearly with scroll so every layer (story chapter) gets a fair share of the scroll;
    // the camera uses an eased value so its swing in and out stays soft.
    const lin = still ? 0 : clamp01((diveProgress(track.current) - 0.05) / 0.85);
    const dive = smooth(lin);

    // Bit idles up and down near the surface, then follows the dive.
    const idle = still ? 0.3 : (Math.sin(t * 0.4) * 0.5 + 0.5) * 0.6;
    const bitY = THREE.MathUtils.lerp(-0.4 - idle, TD, lin);
    bit.current?.position.set(0, bitY, 0);
    glow.current?.position.set(0, bitY, 0);
    if (pipe.current) {
      pipe.current.scale.y = BORE_TOP - bitY;
      pipe.current.position.y = (BORE_TOP + bitY) / 2;
      if (!still) pipe.current.rotation.y += dt * (2 + dive * 6);
    }

    // Cuttings rise up the annulus (the thing DeepDrill watches).
    for (let i = 0; i < NC; i++) {
      let y = cp[i * 3 + 1];
      if (y < bitY - 0.1 || y > 0.3) {
        y = bitY + Math.random() * (still ? 1 : 0.2);
        const a = Math.random() * 6.28, r = 0.14 + Math.random() * 0.12;
        cp[i * 3] = Math.cos(a) * r; cp[i * 3 + 2] = Math.sin(a) * r;
      }
      cp[i * 3 + 1] = y + cv[i] * dt * (still ? 0 : 1.2 + dive * 2);
    }
    if (cuttingsGeo.current) cuttingsGeo.current.attributes.position.needsUpdate = true;

    if (beacon.current) beacon.current.color.setHSL(P.accentHue, 0.7, 0.55 + (still ? 0 : Math.sin(t * 3) * 0.15));

    // Camera: gentle sway around the cut-away side + pointer parallax; drag moves the base yaw/pitch.
    const d = drag.current!, p = pointer.current!;
    const sway = still ? 0 : Math.sin(t * 0.15) * 0.45 * (1 - dive);
    const home = env.small ? { d: 17, x: 0, y: -0.4 } : { d: 20, x: 0, y: -0.5 };
    const k = cam.current.first ? 1 : 0.07;
    cam.current.first = false;
    const s = cam.current;
    // During the dive the camera swings to face the cut-away and follows the bit down.
    const lerp = THREE.MathUtils.lerp;
    const yawGoal = lerp(d.yaw + sway + (still ? 0 : p.x * 0.25), CAM_YAW, dive);
    const pitchGoal = lerp(d.pitch - (still ? 0 : p.y * 0.12), 0.05, dive);
    const distGoal = lerp(home.d, env.small ? 9 : 8, dive);
    s.yaw += (yawGoal - s.yaw) * k;
    s.pitch += (pitchGoal - s.pitch) * k;
    s.dist += (distGoal - s.dist) * k;
    s.target.lerp(new THREE.Vector3(lerp(home.x, 0, dive), lerp(home.y, bitY + 0.4, dive), 0), k);
    camera.position.set(
      s.target.x + s.dist * Math.cos(s.pitch) * Math.sin(s.yaw),
      s.target.y + s.dist * Math.sin(s.pitch),
      s.target.z + s.dist * Math.cos(s.pitch) * Math.cos(s.yaw),
    );
    camera.lookAt(s.target);

    // Readouts + story: the layer the bit is in picks the formation name and the chapter.
    const depthM = Math.max(0, Math.round((bitY / TD) * 3400));
    if (readout.depth.current) readout.depth.current.textContent = String(depthM).padStart(4, '0');
    const li = bitY > -0.05 ? -1 : Math.min(FORM.length - 1, Math.floor(-bitY / LAYER));
    if (readout.form.current) readout.form.current.textContent = li < 0 ? 'SURFACE' : FORM[li];
    if (li !== layer.current) { layer.current = li; onLayer(li); }
  });

  return (
    <>
      <mesh ref={pipe}>
        <cylinderGeometry args={[0.06, 0.06, 1, 8]} />
        <Mat color={P.pipe} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh ref={bit} rotation-x={Math.PI}>
        <coneGeometry args={[0.2, 0.45, 10]} />
        <Mat color={P.accent} emissive={P.accent} emissiveIntensity={0.6} />
      </mesh>
      <pointLight ref={glow} color={P.accent} intensity={8} distance={3.5} />
      <points>
        <bufferGeometry ref={cuttingsGeo}>
          <bufferAttribute attach="attributes-position" args={[cp, 3]} />
        </bufferGeometry>
        <pointsMaterial color={P.accent} size={0.05} transparent opacity={0.85} />
      </points>
      <mesh position={[-2.5, 2.25, -1.3]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshBasicMaterial ref={beacon} color={P.accent} />
      </mesh>
    </>
  );
}

export default function DeepDrillRig({ theme = 'space', story = [] }: { theme?: RigTheme; story?: Chapter[] }) {
  const P = PALETTES[theme];
  const [layer, setLayer] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  const depth = useRef<HTMLElement>(null);
  const form = useRef<HTMLElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef({ yaw: CAM_YAW, pitch: 0.28, active: false });
  const dragStart = useRef({ x: 0, y: 0, yaw: 0, pitch: 0 });
  const [inView, setInView] = useState(true);
  const track = useRef<HTMLElement | null>(null);
  useEffect(() => { track.current = wrap.current?.closest('.dive-track') ?? null; }, []);
  // Device info is read in the browser only (the island is also rendered at build time).
  const [env, setEnv] = useState<Env | null>(null);
  useEffect(() => {
    const small = window.innerWidth < 760;
    setEnv({
      reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      small,
      low: small || (navigator.hardwareConcurrency || 8) <= 4,
    });
  }, []);

  // Stop rendering when the stage is off-screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onPointerMove = (e: React.PointerEvent) => {
    const r = wrap.current!.getBoundingClientRect();
    pointer.current.x = (e.clientX - r.left) / r.width - 0.5;
    pointer.current.y = (e.clientY - r.top) / r.height - 0.5;
    if (drag.current.active) {
      drag.current.yaw = dragStart.current.yaw - (e.clientX - dragStart.current.x) * 0.006;
      drag.current.pitch = Math.min(0.9, Math.max(0.02, dragStart.current.pitch + (e.clientY - dragStart.current.y) * 0.004));
    }
  };

  return (
    <div
      ref={wrap}
      className="rig"
      onPointerMove={onPointerMove}
      onPointerLeave={() => { pointer.current.x = 0; pointer.current.y = 0; }}
      onPointerDown={(e) => {
        drag.current.active = true;
        dragStart.current = { x: e.clientX, y: e.clientY, yaw: drag.current.yaw, pitch: drag.current.pitch };
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
      }}
      onPointerUp={() => { drag.current.active = false; }}
      onPointerCancel={() => { drag.current.active = false; }}
    >
      {env && <Canvas
        dpr={[1, env.low ? 1.5 : 2]}
        gl={{ antialias: !env.low }}
        camera={{ fov: 38, near: 0.1, far: 100, position: [0, 4, 18] }}
        frameloop={env.reduced ? 'demand' : inView ? 'always' : 'never'}
        aria-label="3D drilling rig cut away to show the rock layers. Drag to turn it."
        role="img"
      >
        <PaletteCtx.Provider value={P}>
        <color attach="background" args={[P.bg]} />
        <fog attach="fog" args={[P.bg, 16, 38]} />
        <hemisphereLight args={[P.skyLight, P.groundLight, 1.25]} />
        <directionalLight color={P.sun} intensity={2} position={[6, 10, 4]} />
        <pointLight color={P.accent} intensity={8} distance={20} position={[-5, 2, -4]} />
        <Strata />
        <mesh rotation-x={Math.PI / 2} position-y={-FORM.length * LAYER}>
          <circleGeometry args={[R, 9]} />
          <Mat color={P.floor} side={THREE.DoubleSide} />
        </mesh>
        <Derrick />
        <Dust count={env.low ? 220 : 500} />
        <Rig env={env} readout={{ depth, form }} pointer={pointer} drag={drag} track={track} onLayer={setLayer} />
        </PaletteCtx.Provider>
      </Canvas>}
      {/* Layer story. Off under reduced motion (no dive); the same content is in the page body below. */}
      {env && !env.reduced && story.length > 0 && (
        <div className="story" onPointerDown={(e) => e.stopPropagation()}>
          <ol className="ticks" aria-hidden="true">
            {story.map((_, i) => <li key={i} className={i <= Math.max(0, layer) ? 'done' : ''} />)}
          </ol>
          {story.map((c, i) => {
            const on = i === Math.max(0, layer);
            return (
              <section key={i} className={`chapter${on ? ' on' : ''}`} aria-hidden={!on} inert={!on}>
                <span className="label">
                  <b>{String(i + 1).padStart(2, '0')}</b> / {String(story.length).padStart(2, '0')} · {c.kicker}
                </span>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
                {c.href && <a className="go" href={c.href}>{c.linkLabel ?? 'Open'} →</a>}
              </section>
            );
          })}
        </div>
      )}
      <div className="readout label" aria-hidden="true">
        <span>Well <b>FD-01</b></span>
        <span>Depth <b ref={depth}>0000</b> m</span>
        <span>Formation <b ref={form}>SURFACE</b></span>
      </div>
      <span className="label hint" aria-hidden="true">{env && !env.reduced ? 'Scroll to drill · drag to turn' : 'Drag to turn'}</span>
    </div>
  );
}
