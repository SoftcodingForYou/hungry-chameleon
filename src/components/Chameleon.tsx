// The chameleon: it looks to the left and sits on a branch. Its measures are in `ART` (world/layout.ts).
// A new skin colour starts at the belly and runs to the nose, the feet and the tail (delays in styles.css).

import { memo, type CSSProperties } from 'react';
import { ART } from '../world/layout';
import { darker, lighter } from '../world/paint';

export type Mood = 'hungry' | 'happy' | 'watching' | 'puzzled' | 'eating' | 'party';

interface Props {
  skin: string;
  spots: string[]; // colours eaten before
  mood: Mood;
  look: { x: number; y: number }; // where the circle is, as a direction (length 1)
  tilt: number; // how far the head tips back for that, in degrees
  style?: CSSProperties;
}

const BODY = 'M122 150C132 96 190 60 250 74C308 88 340 136 334 186C330 232 276 252 214 248C152 246 112 214 122 150Z';
const HEAD = 'M26 150C20 118 40 88 78 76C100 44 134 22 166 18C180 17 184 30 177 42C190 78 194 118 176 152C160 186 122 204 84 199C48 196 28 178 26 150Z';
const TAIL = 'M306 206C352 218 388 184 384 138C380 94 326 86 316 126C310 156 344 168 354 144C358 130 344 124 338 134';
const SPOTS = [
  [232, 112, 15],
  [282, 132, 19],
  [208, 162, 13],
  [296, 184, 13],
  [252, 178, 16],
  [178, 122, 11],
] as const;

/** A turret eye: it turns by itself, or both look at the circle. */
function Eye({ x, y, r, nr }: { x: number; y: number; r: number; nr: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 11} className="skin s-head" stroke="var(--ink)" strokeWidth="6" />
      <circle r={r + 5} className="skin-shade s-head" />
      <circle r={r} fill="#fffef8" stroke="var(--ink)" strokeWidth="5" />
      <g className={`pupil wander${nr}`}>
        <circle r={r * 0.62} fill="var(--ink)" />
        <circle cx={-r * 0.2} cy={-r * 0.24} r={r * 0.22} fill="#fff" />
        <circle cx={r * 0.22} cy={r * 0.2} r={r * 0.11} fill="#fff" />
      </g>
      <g className={`lid lid${nr}`}>
        <circle r={r + 3} className="skin s-head" />
        <path d={`M${-r} 3Q0 ${r * 0.7} ${r} 3`} fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      </g>
    </g>
  );
}

const Leg = ({ d, foot, back = false }: { d: string; foot: [number, number]; back?: boolean }) => (
  <g className={back ? 'leg back' : 'leg'}>
    <path d={d} fill="none" stroke="var(--ink)" strokeWidth="37" />
    <ellipse cx={foot[0]} cy={foot[1]} rx="25" ry="16" className={back ? 'skin-shade s-leg' : 'skin s-leg'} stroke="var(--ink)" strokeWidth="6" />
    <path d={d} fill="none" className={back ? 'line-shade s-leg' : 'line s-leg'} strokeWidth="25" />
    <path d={`M${foot[0] - 5} ${foot[1] + 5}v9`} stroke="var(--ink)" strokeWidth="5" />
  </g>
);

export const Chameleon = memo(function Chameleon({ skin, spots, mood, look, tilt, style }: Props) {
  // The eyes tip back with the head.
  const a = (-tilt * Math.PI) / 180;
  const turned = { x: look.x * Math.cos(a) - look.y * Math.sin(a), y: look.x * Math.sin(a) + look.y * Math.cos(a) };
  const vars = {
    ...style,
    '--skin': skin,
    '--skin-shade': darker(skin, 0.24),
    '--skin-light': lighter(skin, 0.52),
    '--tilt': `${tilt}deg`,
    '--look-x': `${turned.x * 9}px`,
    '--look-y': `${turned.y * 9}px`,
  } as CSSProperties;
  return (
    <svg className={`chameleon ${mood}`} viewBox={`0 0 ${ART.w} ${ART.h}`} style={vars} aria-hidden="true">
      <defs>
        <linearGradient id="cham-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.62" stopColor="#2a2238" stopOpacity="0" />
          <stop offset="1" stopColor="#2a2238" stopOpacity="0.34" />
        </linearGradient>
        <linearGradient id="cham-bark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9824e" />
          <stop offset="1" stopColor="#6f4529" />
        </linearGradient>
        <clipPath id="cham-body">
          <path d={BODY} />
        </clipPath>
        <clipPath id="cham-mouth">
          <path d="M32 152C46 164 84 170 116 156C112 190 88 198 66 194C44 190 32 174 32 152Z" />
        </clipPath>
      </defs>
      <g strokeLinejoin="round" strokeLinecap="round">
        <g className="breathe">
          <Leg back d="M154 218L142 250" foot={[136, 258]} />
          <Leg back d="M306 214L318 248" foot={[322, 258]} />
        </g>
        <path d="M-20 274C80 262 160 282 240 272S360 264 420 276" fill="none" stroke="var(--ink)" strokeWidth="32" />
        <path d="M-20 274C80 262 160 282 240 272S360 264 420 276" fill="none" stroke="#8a5a36" strokeWidth="21" />
        <path d="M-20 268C80 256 160 276 240 266S360 258 420 270" fill="none" stroke="#c79560" strokeWidth="5" opacity="0.8" />

        <g className="tail">
          <path d={TAIL} fill="none" stroke="var(--ink)" strokeWidth="35" />
          <path d={TAIL} fill="none" className="line s-tail" strokeWidth="23" />
          <path d="M320 203C350 204 374 178 372 140C370 112 338 104 326 126" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="6" />
        </g>

        <g className="breathe">
          <path
            d="M178 88L180 62L200 74L208 50L228 66L242 44L258 68L278 52L286 80L308 74L308 102L328 104L322 130"
            className="skin-shade s-tail"
            stroke="var(--ink)"
            strokeWidth="6"
          />
          <path d={BODY} className="skin s-body" stroke="var(--ink)" strokeWidth="6" />
          <g clipPath="url(#cham-body)">
            <ellipse cx="216" cy="240" rx="92" ry="44" className="skin-light s-body belly" />
            {SPOTS.map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} className="spot" fill={spots[i] ?? 'var(--skin-shade)'} fillOpacity={spots[i] ? 1 : 0.4} stroke="var(--ink)" strokeWidth={spots[i] ? 3 : 0} />
            ))}
            <path d={BODY} fill="url(#cham-shade)" />
            <path d="M176 92C214 74 270 78 300 116" fill="none" stroke="#fff" strokeWidth="11" opacity="0.55" />
          </g>
          <Leg d="M186 222L184 250" foot={[178, 260]} />
          <Leg d="M272 222L274 250" foot={[270, 260]} />
        </g>

        <g className="head">
          <Eye x={48} y={86} r={17} nr={2} />
          <path d={HEAD} className="skin s-head" stroke="var(--ink)" strokeWidth="6" />
          <path d={HEAD} fill="url(#cham-shade)" />
          <path d="M146 40C154 34 164 32 170 32C164 50 170 66 172 84" fill="none" stroke="#fff" strokeWidth="7" opacity="0.5" />
          <path d="M34 170C46 188 76 196 104 190C84 202 44 196 34 170Z" className="skin-light s-head" opacity="0.7" />
          <ellipse cx="136" cy="152" rx="17" ry="11" fill="#ff7d92" opacity="0.6" />
          <circle cx="34" cy="126" r="3.5" fill="var(--ink)" />
          <path className="mouth smile" d="M32 152C48 170 88 176 120 156" fill="none" stroke="var(--ink)" strokeWidth="6" />
          <path className="mouth sad" d="M34 164C52 154 84 154 108 168" fill="none" stroke="var(--ink)" strokeWidth="6" />
          <g className="mouth open">
            <path d="M32 152C46 164 84 170 116 156C112 190 88 198 66 194C44 190 32 174 32 152Z" fill="#5a1b33" stroke="var(--ink)" strokeWidth="6" />
            <g clipPath="url(#cham-mouth)">
              <ellipse cx="66" cy="192" rx="28" ry="16" fill="#ff6f91" />
            </g>
          </g>
          <Eye x={98} y={106} r={27} nr={1} />
          <path className="brow" d="M72 60C84 48 104 46 118 54" fill="none" stroke="var(--ink)" strokeWidth="7" />
        </g>
      </g>
    </svg>
  );
});
