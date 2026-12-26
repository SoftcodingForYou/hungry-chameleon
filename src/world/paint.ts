// Mixing colours for the drawings. No React, no DOM.

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** `a` with `share` (0..1) of `b` in it. */
export function mix(a: string, b: string, share: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * share).toString(16).padStart(2, '0')).join('');
}

export const lighter = (hex: string, share: number) => mix(hex, '#ffffff', share);
export const darker = (hex: string, share: number) => mix(hex, '#2a2238', share);

/** The same colour before the chameleon has eaten it: a page of a colouring book, light things stay light. */
export function pale(hex: string): string {
  const [r, g, b] = rgb(hex);
  const light = Math.round(0.3 * r + 0.59 * g + 0.11 * b);
  const grey = '#' + light.toString(16).padStart(2, '0').repeat(3);
  return mix(grey, '#fdf8ea', 0.7);
}
