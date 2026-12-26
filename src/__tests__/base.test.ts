import { describe, expect, it } from 'vitest';
import { KEYS, buttonForKey, keyLabel } from '../system/keys';
import { fitStage } from '../system/stage';
import { BASS, LEAD } from '../system/tune';
import { mix, pale } from '../world/paint';
import { DEFAULT_SETTINGS, loadSettings, loadValue, saveSettings, saveValue, type Settings } from '../game/save';

describe('keys', () => {
  it('gives every button its own key', () => {
    expect(new Set(Object.values(KEYS)).size).toBe(Object.keys(KEYS).length);
    expect(buttonForKey('Q')).toBe('menu');
    expect(buttonForKey('z')).toBeNull();
    expect(keyLabel(' ')).toBe('Espacio');
  });
});

describe('stage', () => {
  it('always fits into the window', () => {
    for (const [w, h] of [[390, 844], [844, 390], [768, 1024], [1920, 1080], [320, 568]]) {
      const s = fitStage(w, h);
      expect(s.w * s.scale).toBeLessThanOrEqual(w + 1);
      expect(s.h * s.scale).toBeLessThanOrEqual(h + 1);
    }
  });
});

describe('music', () => {
  it('has a melody and a bass of the same length', () => {
    const eighths = (notes: { length: number }[]) => notes.reduce((sum, n) => sum + n.length, 0);
    expect(eighths(LEAD)).toBe(128);
    expect(eighths(BASS)).toBe(128);
    for (const n of [...LEAD, ...BASS]) if (n.freq !== null) expect(n.freq).toBeGreaterThan(60);
  });
});

describe('painting', () => {
  it('mixes, and takes the colour out of things', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(pale('#e8413c').slice(i, i + 2), 16));
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThan(16);
  });
});

describe('settings', () => {
  it('start with the defaults and are remembered', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    saveSettings({ sound: false, music: false, upper: true });
    expect(loadSettings()).toEqual({ sound: false, music: false, upper: true });
    saveValue('ajustes.v1', 'roto');
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
    expect(loadValue('nada')).toBeNull();
  });
  it('from before there was music still load', () => {
    saveValue('ajustes.v1', { sound: false, upper: true } as Settings);
    expect(loadSettings()).toEqual({ sound: false, music: true, upper: true });
  });
});
