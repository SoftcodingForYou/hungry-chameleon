// Which colour is it? Simple rules on hue, saturation and brightness: no AI model, no picture kept.
// The limits are generous (cheap cameras, evening light) but leave skin, wood and walls alone.
// No React, no DOM.

export type ColorId = 'rojo' | 'naranja' | 'amarillo' | 'verde' | 'azul' | 'morado' | 'rosa';

export interface ColorDef {
  id: ColorId;
  name: string;
  hex: string; // how the game paints it
}

export const COLORS: ColorDef[] = [
  { id: 'rojo', name: 'rojo', hex: '#e8413c' },
  { id: 'azul', name: 'azul', hex: '#2f7fe6' },
  { id: 'amarillo', name: 'amarillo', hex: '#ffd22e' },
  { id: 'verde', name: 'verde', hex: '#3fae4f' },
  { id: 'naranja', name: 'naranja', hex: '#ff8a26' },
  { id: 'rosa', name: 'rosa', hex: '#f58ac4' },
  { id: 'morado', name: 'morado', hex: '#8a55cf' },
];

export const colorDef = (id: ColorId) => COLORS.find((c) => c.id === id)!;

/** Hue 0..360, saturation and brightness 0..1. */
export function toHsv(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d + 6) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return [h * 60, max ? d / max : 0, max / 255];
}

/** The colour of one pixel, or null for greys, browns, skin and anything in between. */
export function colorOf(r: number, g: number, b: number): ColorId | null {
  const [h, s, v] = toHsv(r, g, b);
  if (v < 0.18) return null;
  if (h >= 345 || h < 12) {
    if (s > 0.58 && v > 0.25) return 'rojo';
    return s > 0.22 && v > 0.75 && (h >= 345 || h < 5) ? 'rosa' : null; // pale red
  }
  if (h < 40) return s > 0.72 && v > 0.6 ? 'naranja' : null; // skin and wood live here
  if (h < 68) return s > 0.45 && v > 0.5 ? 'amarillo' : null;
  if (h < 172) return s > 0.28 ? 'verde' : null;
  if (h < 185) return null;
  if (h < 256) return s > 0.35 ? 'azul' : null;
  if (h < 306) return s > 0.25 ? 'morado' : null;
  return s > 0.25 && v > 0.5 ? 'rosa' : null;
}

export type Shares = Partial<Record<ColorId, number>>;

/** How much of the picture (0..1) has each colour. `pixels` is RGBA. */
export function measure(pixels: ArrayLike<number>): Shares {
  const shares: Shares = {};
  const n = pixels.length / 4;
  for (let i = 0; i < pixels.length; i += 4) {
    const c = colorOf(pixels[i], pixels[i + 1], pixels[i + 2]);
    if (c) shares[c] = (shares[c] ?? 0) + 1 / n;
  }
  return shares;
}
