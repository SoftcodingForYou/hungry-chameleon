// The rules: the chameleon is hungry for one colour after another. Show it that colour for about a
// second and it eats it. There is no clock and no losing. No React, no DOM.

import { COLORS, type ColorId, type Shares } from './colors';

export const ENOUGH = 0.35; // how much of the circle has to have the colour
const HOLD = 1; // seconds it has to stay there
/** A mouthful, in seconds from the moment the tongue shoots out (the animations use the same times). */
export const MOUTHFUL = { stick: 0.3, gulp: 0.85, splash: 1.2, end: 3 } as const;
const OTHER_HOLD = 1.5; // a different colour is held this long: say which one it is

/** bite: the tongue shoots out; stick: it hits; gulp: it's back in the mouth; splash: the colour spreads. */
export type HungerEvent = 'bite' | 'stick' | 'gulp' | 'splash' | 'next' | 'other' | 'full';

/** How many basic (blue, yellow, green) and harder colours follow red. The first round is short. */
const ROUNDS = [
  [2, 0],
  [3, 1],
  [3, 3],
] as const;

/** Red first (the easiest to find), then other basic colours, then the harder ones. Rounds count from 1. */
export function menuOfTheDay(round = 1, random: () => number = Math.random): ColorId[] {
  const shuffle = (list: ColorId[]) =>
    list
      .map((c) => [random(), c] as const)
      .sort((a, b) => a[0] - b[0])
      .map(([, c]) => c);
  const ids = COLORS.map((c) => c.id);
  const [basic, hard] = ROUNDS[Math.min(round, ROUNDS.length) - 1];
  return [ids[0], ...shuffle(ids.slice(1, 4)).slice(0, basic), ...shuffle(ids.slice(4)).slice(0, hard)];
}

export class Hunger {
  eaten: ColorId[] = [];
  bite = 0; // 0..1, fills while the right colour is shown
  mouthful: number | null = null; // seconds since the tongue shot out, while it's eating
  other: ColorId | null = null; // the wrong colour being shown, if one is held for a while
  private otherFor = 0;
  private otherNow: ColorId | null = null;

  /** How many colours this round has. */
  readonly size: number;
  private queue: ColorId[];

  constructor(menu: ColorId[] = menuOfTheDay()) {
    this.queue = [...menu];
    this.size = menu.length;
  }

  get eating(): boolean {
    return this.mouthful !== null;
  }

  /** The colours that have reached the skin and the jungle (the one in the mouth hasn't yet). */
  get painted(): ColorId[] {
    return this.mouthful !== null && this.mouthful < MOUTHFUL.splash ? this.eaten.slice(0, -1) : this.eaten;
  }

  /** The colour it wants now (null: it's full). */
  get wanted(): ColorId | null {
    return this.queue[0] ?? null;
  }

  step(dt: number, shares: Shares | null): HungerEvent[] {
    const wanted = this.wanted;
    if (!wanted) return [];
    if (this.mouthful !== null) {
      const before = this.mouthful;
      const now = before + dt;
      const events: HungerEvent[] = (['stick', 'gulp', 'splash'] as const).filter((e) => before < MOUTHFUL[e] && now >= MOUTHFUL[e]);
      this.mouthful = now;
      if (now < MOUTHFUL.end) return events;
      this.mouthful = null;
      this.queue.shift();
      return [...events, this.wanted ? 'next' : 'full'];
    }

    const right = (shares?.[wanted] ?? 0) >= ENOUGH;
    this.bite = Math.min(1, Math.max(0, this.bite + (right ? dt / HOLD : -dt)));
    if (this.bite >= 1 - 1e-9) {
      this.eaten.push(wanted);
      this.bite = 0;
      this.other = this.otherNow = null;
      this.mouthful = 0;
      return ['bite'];
    }

    const shown = right ? null : ((Object.keys(shares ?? {}) as ColorId[]).find((c) => shares![c]! >= ENOUGH) ?? null);
    this.otherFor = shown && shown === this.otherNow ? this.otherFor + dt : 0;
    this.otherNow = shown;
    const before = this.other;
    this.other = this.otherFor >= OTHER_HOLD ? shown : null;
    return this.other && !before ? ['other'] : [];
  }

  get canSkip(): boolean {
    return !this.eating && this.queue.length > 1;
  }

  /** Nothing of this colour around: ask for it again at the end. The last colour can't be put off. */
  skip() {
    if (!this.canSkip) return;
    this.queue.push(this.queue.shift()!);
    this.bite = 0;
    this.other = this.otherNow = null;
  }
}
