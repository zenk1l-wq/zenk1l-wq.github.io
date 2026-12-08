/* Soft UI sounds (feature 14). Off by default; the choice is saved in localStorage and kept across pages.
   Sounds are synthesised with Web Audio (no audio files to download).
   Other scripts can call playSound('open') or dispatch a 'ui-sound' event with detail 'open' | 'tick'. */
type SoundName = 'tick' | 'open' | 'close';
const KEY = 'sound';
let ctx: AudioContext | null = null;

export const soundOn = () => {
  try { return localStorage.getItem(KEY) === 'on'; } catch { return false; }
};

function tone(freq: number, start: number, dur: number, gain: number) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(start); o.stop(start + dur + 0.02);
}

export function playSound(name: SoundName) {
  if (!soundOn()) return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const t = ctx.currentTime;
  if (name === 'tick') tone(1350, t, 0.05, 0.035);
  if (name === 'open') { tone(660, t, 0.12, 0.04); tone(990, t + 0.07, 0.16, 0.035); }
  if (name === 'close') { tone(880, t, 0.1, 0.03); tone(587, t + 0.06, 0.14, 0.03); }
}

export function startSound(toggle: HTMLButtonElement | null) {
  const sync = () => {
    const on = soundOn();
    toggle?.setAttribute('aria-pressed', String(on));
    toggle?.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
    toggle?.classList.toggle('on', on);
  };
  sync();
  toggle?.addEventListener('click', () => {
    try { localStorage.setItem(KEY, soundOn() ? 'off' : 'on'); } catch { /* storage blocked */ }
    sync();
    playSound('tick');
  });
  // Tick on links and buttons (except the toggle itself, which ticks above).
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest('a, button');
    if (el && el !== toggle && !el.hasAttribute('data-no-sound')) playSound('tick');
  }, { capture: true });
  addEventListener('ui-sound', (e) => playSound((e as CustomEvent<SoundName>).detail));
}
