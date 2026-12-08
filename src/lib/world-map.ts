// Dotted world map, generated at build time (no map code ships to the browser).
// Inspired by Aceternity UI's World Map: https://21st.dev/@manuarora700/components/world-map
import DottedMap from 'dotted-map';

// Infineon green, sampled from the MyAvailability app's own buttons and headings.
export const INFINEON_GREEN = '#289070';
// Lighter tint of the same hue, for the arcs (needs more contrast than the faint dots).
export const ARC_GREEN = '#5ED1A8';

const map = new DottedMap({ height: 60, grid: 'diagonal' });

/** The dot layer as a standalone SVG (served as /world-dots.svg). */
export const dotsSvg = () =>
  map.getSVG({ radius: 0.24, color: INFINEON_GREEN, shape: 'circle', backgroundColor: 'transparent' });

/** Map size in SVG units, read from the generated SVG so the arc layer lines up exactly. */
export function mapSize() {
  const m = dotsSvg().match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  return m ? { w: Number(m[1]), h: Number(m[2]) } : { w: 120, h: 60 };
}

/** A point on the map, in the same units as the dot layer. */
export function pin(lat: number, lng: number) {
  const p = map.getPin({ lat, lng }) as { x: number; y: number } | undefined;
  return p ?? { x: 0, y: 0 };
}
