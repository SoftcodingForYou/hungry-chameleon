// Sound effects and music made on the spot (Web Audio API), after Vozimón's `system/audio.ts`.
// Recorded or synthetic voices are not used: see "no voice-over" in CLAUDE.md.

import { BASS, EIGHTH, LEAD } from './tune';

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let musicOut: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let soundOn = true;
let unlocked = false; // browsers only allow audio after a user gesture

/** The one audio context of the page (null until the first touch or key). */
export function audioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !unlocked) return null;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.2;
    out.connect(ctx.destination);
    musicOut = ctx.createGain();
    musicOut.gain.value = musicLevel();
    musicOut.connect(out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running' && !document.hidden) void ctx.resume().catch(() => {});
  return ctx;
}

/** Call from a user gesture so browsers allow sound. */
export function unlockAudio() {
  unlocked = true;
  audioContext();
  // Nothing plays on behind another app. The music goes on where it stopped: its clock stands still too.
  document.addEventListener('visibilitychange', () => void (document.hidden ? ctx?.suspend() : ctx?.resume())?.catch(() => {}));
  setInterval(playAhead, 60);
}

export function setSoundEnabled(on: boolean) {
  soundOn = on;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'triangle', vol = 0.6, slideTo?: number) {
  if (!ctx || !out) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.008);
  g.gain.setValueAtTime(vol, start + Math.max(0.01, dur * 0.6));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(out);
  o.start(start);
  o.stop(start + dur + 0.03);
}

function noise(start: number, dur: number, vol: number, freq: number, freqTo?: number, to: AudioNode | null = out) {
  if (!ctx || !noiseBuf || !to) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.setValueAtTime(freq, start);
  if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, start + dur);
  f.Q.value = 1.2;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f).connect(g).connect(to);
  src.start(start);
  src.stop(start + dur + 0.02);
}

export type Sfx = 'move' | 'ok' | 'back' | 'oops' | 'whoosh' | 'tongue' | 'stick' | 'gulp' | 'splash' | 'rumble' | 'next' | 'party';

/** Up a friendly scale, one note per colour and per step of the ring. */
const SCALE = [523, 587, 659, 784, 880, 1047, 1175];

/** The ring fills up: the notes climb with it (step 0..4). */
export function sfxFill(step: number) {
  if (!soundOn || !audioContext()) return;
  marimba(SCALE[Math.min(step, SCALE.length - 1)], ctx!.currentTime + 0.01, 0.35, out!);
}

export function sfx(name: Sfx, note = 0) {
  if (!soundOn) return;
  const c = audioContext();
  if (!c || !out) return;
  const t = c.currentTime + 0.01;
  switch (name) {
    case 'move':
      tone(520, t, 0.05, 'triangle', 0.3);
      break;
    case 'ok':
      tone(660, t, 0.08);
      tone(990, t + 0.07, 0.11);
      break;
    case 'back':
      tone(440, t, 0.12, 'triangle', 0.5, 260);
      break;
    case 'oops': // curious, not wrong
      tone(392, t, 0.12, 'triangle', 0.4, 440);
      tone(330, t + 0.16, 0.2, 'triangle', 0.4, 294);
      break;
    case 'whoosh':
      noise(t, 0.5, 0.8, 400, 2200);
      break;
    case 'tongue':
      tone(220, t, 0.28, 'triangle', 0.7, 1300);
      noise(t, 0.28, 0.5, 700, 3200);
      break;
    case 'stick':
      tone(900, t, 0.07, 'sine', 0.9, 240);
      noise(t, 0.06, 0.8, 1400);
      break;
    case 'gulp':
      tone(420, t, 0.12, 'sine', 1, 130);
      tone(150, t + 0.13, 0.16, 'sine', 1, 300);
      break;
    case 'splash':
      noise(t, 0.45, 1, 2600, 350);
      [0, 2, 4].forEach((up, i) => marimba(SCALE[note % SCALE.length] * 2 ** (up / 5), t + i * 0.08, 0.8, out!));
      break;
    case 'rumble': // the hungry tummy
      [0, 0.16, 0.3, 0.48].forEach((d, i) => tone(i % 2 ? 82 : 98, t + d, 0.16, 'triangle', 0.7, i % 2 ? 110 : 74));
      break;
    case 'next':
      tone(587, t, 0.09, 'sine', 0.6, 784);
      break;
    case 'party':
      [523, 659, 784, 1047, 880, 1047, 1319].forEach((f, i) => marimba(f, t + i * 0.12, 1, out!));
      [523, 659, 784, 1047].forEach((f) => tone(f, t + 0.9, 0.6, 'triangle', 0.3));
      break;
  }
}

// ------------------------------------------------------------- music

let musicOn = true;
let musicSoft = false;

const musicLevel = () => (musicSoft ? 0.24 : 0.5);

export function setMusicEnabled(on: boolean) {
  musicOn = on;
}

/** Softer while playing, so the effects stand out. */
export function setMusicSoft(soft: boolean) {
  musicSoft = soft;
  if (ctx && musicOut) musicOut.gain.setTargetAtTime(musicLevel(), ctx.currentTime, 0.4);
}

/** A wooden bar: a round note that fades quickly, with a short knock on top. */
function marimba(freq: number, start: number, vol: number, to: AudioNode) {
  if (!ctx) return;
  for (const [times, share, dur] of [
    [1, 1, 0.55],
    [4, 0.22, 0.1],
  ]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq * times;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol * share, start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(to);
    o.start(start);
    o.stop(start + dur + 0.03);
  }
}

const voices = [
  { notes: LEAD, vol: 0.9, at: 0, time: 0 },
  { notes: BASS, vol: 0.75, at: 0, time: 0 },
];
let beat = { at: 0, time: 0 };
let playing = false;

/** Called all the time: puts the notes of the next moment into the queue. */
function playAhead() {
  if (!ctx || !musicOut || ctx.state !== 'running') return;
  if (!musicOn) {
    playing = false;
    return;
  }
  const now = ctx.currentTime;
  if (!playing || beat.time < now - 0.5) {
    // from the top: at the start, and when the browser was too busy to keep up
    playing = true;
    for (const v of voices) Object.assign(v, { at: 0, time: now + 0.15 });
    beat = { at: 0, time: now + 0.15 };
  }
  const horizon = now + 0.4;
  for (const v of voices) {
    while (v.time < horizon) {
      const n = v.notes[v.at];
      if (n.freq !== null) marimba(n.freq, v.time, v.vol, musicOut);
      v.time += n.length * EIGHTH;
      v.at = (v.at + 1) % v.notes.length;
    }
  }
  while (beat.time < horizon) {
    noise(beat.time, 0.05, beat.at % 2 ? 0.16 : 0.07, 5200, undefined, musicOut); // shaker
    if (beat.at % 8 === 3 || beat.at % 8 === 6) noise(beat.time, 0.07, 0.5, 900, 700, musicOut); // wood block
    beat = { at: beat.at + 1, time: beat.time + EIGHTH };
  }
}
