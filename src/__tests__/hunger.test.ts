import { describe, expect, it } from 'vitest';
import { COLORS } from '../game/colors';
import { Hunger, menuOfTheDay, type HungerEvent } from '../game/hunger';
import { problemFor } from '../system/camera';

const run = (h: Hunger, seconds: number, shares: Parameters<Hunger['step']>[1]) => {
  const events: HungerEvent[] = [];
  for (let t = 0; t < seconds; t += 0.1) events.push(...h.step(0.1, shares));
  return events;
};

describe('the hungry chameleon', () => {
  it('asks for red first and for more colours every round', () => {
    const basic = ['rojo', 'azul', 'amarillo', 'verde'];
    for (let i = 0; i < 20; i++) {
      const menus = [1, 2, 3, 4].map((round) => menuOfTheDay(round));
      expect(menus.map((m) => m.length)).toEqual([3, 5, 7, 7]);
      for (const menu of menus) {
        expect(menu[0]).toBe('rojo');
        expect(new Set(menu).size).toBe(menu.length);
      }
      expect(menus[0].every((c) => basic.includes(c))).toBe(true);
      expect(menus[1].slice(0, 4).sort()).toEqual([...basic].sort());
      expect([...menus[2]].sort()).toEqual(COLORS.map((c) => c.id).sort());
    }
  });

  it('eats the right colour when it is held for a moment', () => {
    const h = new Hunger(['rojo', 'azul']);
    expect(run(h, 0.5, { rojo: 0.6 })).toEqual([]);
    expect(run(h, 0.7, { rojo: 0.6 })).toEqual(['bite']);
    expect(h.eaten).toEqual(['rojo']);
    expect(h.painted).toEqual([]); // still on the tongue
    expect(run(h, 1.2, {})).toEqual(['stick', 'gulp', 'splash']);
    expect(h.painted).toEqual(['rojo']);
    expect(run(h, 2, {})).toEqual(['next']);
    expect(h.eating).toBe(false);
    expect(h.wanted).toBe('azul');
  });

  it('ignores a quick flash and a small patch', () => {
    const h = new Hunger(['rojo']);
    run(h, 0.4, { rojo: 0.9 });
    run(h, 1, {});
    expect(h.bite).toBe(0);
    run(h, 5, { rojo: 0.2 });
    expect(h.eaten).toEqual([]);
  });

  it('says which colour it is when another one is held', () => {
    const h = new Hunger(['rojo']);
    expect(run(h, 3, { azul: 0.8 })).toEqual(['other']);
    expect(h.other).toBe('azul');
    run(h, 0.2, {});
    expect(h.other).toBeNull();
  });

  it('can put a colour off, and gets full in the end', () => {
    const h = new Hunger(['rojo', 'azul']);
    h.skip();
    expect(h.wanted).toBe('azul');
    run(h, 1.2, { azul: 1 });
    run(h, 3.2, {});
    h.skip();
    expect(h.wanted).toBe('rojo');
    run(h, 1.2, { rojo: 1 });
    expect(run(h, 3.2, {}).pop()).toBe('full');
    expect(h.wanted).toBeNull();
  });

  it('explains camera problems', () => {
    expect(problemFor('NotAllowedError')).toBe('denied');
    expect(problemFor('NotFoundError')).toBe('missing');
    expect(problemFor('OverconstrainedError')).toBe('missing');
    expect(problemFor('NotReadableError')).toBe('busy');
  });
});
