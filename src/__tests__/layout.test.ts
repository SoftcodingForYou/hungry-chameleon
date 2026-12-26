import { describe, expect, it } from 'vitest';
import { AIM, ART, layoutFor, type Box } from '../world/layout';

const STAGES = [[768, 576], [576, 768], [576, 900], [576, 1000], [576, 1250]] as const;
const apart = (a: Box, b: Box) => a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

describe('layout', () => {
  for (const [w, h] of STAGES) {
    const l = layoutFor(w, h);
    const lens: Box = { x: l.lens.x - l.lens.r, y: l.lens.y - l.lens.r, w: 2 * l.lens.r, h: 2 * l.lens.r };
    // the chameleon without the air above its crest and the leaves below its branch
    const body: Box = { ...l.chameleon, y: l.chameleon.y + 18 * l.scale, h: (ART.branch - 18) * l.scale };

    it(`keeps everything on the ${w}×${h} stage`, () => {
      for (const b of [lens, l.wish, l.chameleon, l.fruits, l.skip]) {
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.y).toBeGreaterThanOrEqual(0);
        expect(b.x + b.w).toBeLessThanOrEqual(w);
        expect(b.y + b.h).toBeLessThanOrEqual(h);
      }
    });

    it(`lets nothing overlap on ${w}×${h}`, () => {
      const parts = { lens, wish: l.wish, body, fruits: l.fruits, skip: l.skip };
      const list = Object.entries(parts);
      list.forEach(([a, boxA], i) => list.slice(i + 1).forEach(([b, boxB]) => expect(apart(boxA, boxB), `${a} / ${b}`).toBe(true)));
      // the round buttons in the two top corners
      for (const x of [42, w - 42]) expect(Math.hypot(l.lens.x - x, l.lens.y - 42)).toBeGreaterThan(l.lens.r + 30);
      expect(apart(l.wish, { x: w - 72, y: 12, w: 60, h: 60 })).toBe(true);
    });

    it(`sends the tongue into the part that counts on ${w}×${h}`, () => {
      expect(Math.hypot(l.target.x - l.lens.x, l.target.y - l.lens.y)).toBeLessThan(l.lens.r * AIM);
      expect(l.target.x).toBeLessThan(l.mouth.x); // never across its own face
    });
  }
});
