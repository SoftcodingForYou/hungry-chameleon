import { describe, expect, it } from 'vitest';
import { COLORS, colorOf, measure, toHsv, type ColorId } from '../game/colors';

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];

describe('colours', () => {
  it('knows the colours the game paints', () => {
    for (const c of COLORS) expect(colorOf(...hex(c.hex)), c.id).toBe(c.id);
  });

  // Rough camera values, in good and in poor light.
  const THINGS: [string, ColorId, [number, number, number]][] = [
    ['tomato', 'rojo', [196, 48, 38]],
    ['red brick, evening', 'rojo', [110, 28, 24]],
    ['strawberry', 'rojo', [214, 40, 58]],
    ['orange', 'naranja', [236, 134, 32]],
    ['carrot', 'naranja', [224, 108, 40]],
    ['banana', 'amarillo', [226, 196, 72]],
    ['lemon', 'amarillo', [240, 218, 60]],
    ['leaf', 'verde', [72, 122, 50]],
    ['green block, evening', 'verde', [30, 84, 44]],
    ['jeans', 'azul', [62, 86, 130]],
    ['blue cup', 'azul', [30, 98, 190]],
    ['aubergine', 'morado', [92, 48, 110]],
    ['pink piglet', 'rosa', [240, 164, 178]],
    ['magenta felt pen', 'rosa', [222, 60, 150]],
  ];
  for (const [what, id, rgb] of THINGS) it(`${what} is ${id}`, () => expect(colorOf(...rgb)).toBe(id));

  // The child is in the picture too: nobody gets eaten.
  const NOT_COLOURS: [string, [number, number, number]][] = [
    ['fair skin', [234, 192, 170]],
    ['tan skin', [198, 146, 112]],
    ['brown skin', [141, 85, 56]],
    ['dark skin', [82, 50, 36]],
    ['skin in warm lamp light', [222, 146, 92]],
    ['wooden table', [150, 104, 62]],
    ['white wall', [228, 224, 214]],
    ['wall in lamp light', [226, 204, 160]],
    ['black jumper', [24, 22, 30]],
    ['grey sofa', [120, 122, 126]],
  ];
  for (const [what, rgb] of NOT_COLOURS) it(`${what} is no colour`, () => expect(colorOf(...rgb)).toBeNull());

  it('measures how much of the picture each colour has', () => {
    const pixels = [200, 40, 40, 255, 200, 40, 40, 255, 30, 90, 200, 255, 128, 128, 128, 255];
    expect(measure(pixels)).toEqual({ rojo: 0.5, azul: 0.25 });
  });

  it('converts to hue, saturation and brightness', () => {
    expect(toHsv(255, 0, 0)).toEqual([0, 1, 1]);
    expect(toHsv(0, 0, 255)).toEqual([240, 1, 1]);
    expect(toHsv(0, 0, 0)).toEqual([0, 0, 0]);
  });
});
