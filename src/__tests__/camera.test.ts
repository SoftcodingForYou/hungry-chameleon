// The promise to parents: no picture leaves `system/camera.ts` except as 32×32 colour numbers.

import { describe, expect, it } from 'vitest';
import camera from '../system/camera.ts?raw';

const sources = import.meta.glob<string>(['../**/*.{ts,tsx}', '!../__tests__/**'], { query: '?raw', import: 'default', eager: true });

describe('camera privacy', () => {
  it('only camera.ts opens the camera or reads pixels', () => {
    const found = Object.entries(sources).filter(([, code]) => /getUserMedia|getImageData|drawImage/.test(code));
    expect(found.map(([file]) => file)).toEqual(['../system/camera.ts']);
  });
  it('never asks for the microphone, and wipes what it read', () => {
    expect(camera).toContain('audio: false');
    expect(camera.indexOf('clearRect')).toBeGreaterThan(camera.indexOf('getImageData('));
  });
});
