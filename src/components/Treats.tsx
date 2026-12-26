// Things of every colour that can be found in a house, and the hand that shows them (title screen).

import type { ReactNode } from 'react';
import type { ColorId } from '../game/colors';
import { darker } from '../world/paint';

const THINGS: Record<ColorId, ReactNode> = {
  rojo: (
    <>
      <path d="M50 30C36 18 12 26 12 54C12 78 30 94 42 92C47 91 53 91 58 92C70 94 88 78 88 54C88 26 64 18 50 30Z" fill="#f04a42" />
      <path d="M50 30C49 20 52 12 58 7" fill="none" />
      <path d="M56 18C64 6 78 8 84 12C78 24 66 26 56 18Z" fill="#62c957" />
    </>
  ),
  azul: (
    <>
      <path d="M72 38H84C98 40 98 70 78 70H72" fill="none" strokeWidth="13" />
      <path d="M72 38H84C98 40 98 70 78 70H72" fill="none" stroke="#3f8ef0" strokeWidth="5" />
      <path d="M12 20H76V74C76 86 68 92 58 92H30C20 92 12 86 12 74Z" fill="#3f8ef0" />
      <path d="M12 44H76V58H12Z" fill="#a8dcff" />
    </>
  ),
  amarillo: (
    <>
      <path d="M8 62C20 66 28 62 34 56C26 50 22 42 22 34C22 18 34 8 48 8C62 8 72 18 72 32C72 40 69 46 65 51C82 52 94 58 94 72C94 86 78 94 54 94C26 94 8 84 8 62Z" fill="#ffd93b" />
      <path d="M22 30C10 28 4 34 6 40C12 46 20 44 26 42Z" fill="#ff9330" />
      <circle cx="42" cy="28" r="5" fill="var(--ink)" stroke="none" />
      <path d="M52 68C62 62 76 64 80 70C74 80 60 82 52 68Z" fill="#ffb92e" />
    </>
  ),
  verde: (
    <>
      <path d="M14 84C2 48 28 10 88 10C94 66 60 100 22 80" fill="#5cc655" />
      <path d="M8 94C26 70 46 48 70 28M36 62L34 40M36 62L58 64M52 46L52 30M52 46L70 48" fill="none" />
    </>
  ),
  naranja: (
    <>
      <path d="M66 30C62 12 70 4 78 4C78 12 78 16 76 20C84 12 94 14 96 20C94 30 84 36 72 36Z" fill="#62c957" />
      <path d="M52 28C62 22 78 36 72 48C62 70 34 92 10 94C10 72 30 40 52 28Z" fill="#ff9330" />
      <path d="M44 42L54 50M34 58L46 64M28 76L36 80" fill="none" />
    </>
  ),
  rosa: (
    <>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="50" cy="26" rx="19" ry="21" transform={`rotate(${a} 50 51)`} fill="#ff8ec8" />
      ))}
      <circle cx="50" cy="51" r="14" fill="#ffd93b" />
    </>
  ),
  morado: (
    <>
      <path d="M32 6H72V52C72 60 66 64 58 68L36 90C26 98 8 90 10 76C11 68 18 64 24 58C30 52 32 46 32 38Z" fill="#9a5fe0" />
      <path d="M30 6H74V22H30Z" fill="#c9a2f7" />
      <path d="M12 72C22 72 30 80 32 92" fill="none" />
    </>
  ),
};

const HANDS = ['#f3c5a2', '#8d5a3c', '#d79a6c']; // children of every colour

/** How each thing rests on the palm, and where it shines (in its own 100×100). */
const HELD: Record<ColorId, [rest: string, shine: string]> = {
  rojo: ['translate(58 32) scale(1.06)', 'M22 48C23 40 26 36 31 34'],
  azul: ['translate(60 32) scale(1.05)', 'M22 29V38'],
  amarillo: ['translate(166 31) scale(-1.06 1.06)', 'M54 17C59 19 62 23 63 28'], // looks at the chameleon
  verde: ['translate(60 38) rotate(16 50 50) scale(1.04)', 'M24 48C28 36 36 28 46 24'],
  naranja: ['translate(62 38) rotate(14 50 50) scale(1.1)', 'M34 50C38 43 43 38 48 35'],
  rosa: ['translate(60 27) scale(1.05)', 'M42 17C45 14 48 13 51 13'],
  morado: ['translate(158 32) rotate(-24 -50 50) scale(-1.03 1.03)', 'M62 31V42'],
};

const FINGERS = ['M106 140L145 111', 'M106 143L157 118'];
const HAND =
  'M36 138C50 137 58 131 60 122C58 112 54 104 56 97C59 87 72 87 75 97C78 109 84 119 96 125C114 131 136 128 156 121C168 118 175 129 166 137C150 152 126 165 100 170C78 174 56 174 36 174Z';

/**
 * An open palm from the side, reaching towards the chameleon. Of all poses this one hides the least and
 * needs no grip that fits the thing: the far fingers lie behind it, thumb and palm in front.
 */
export function HandWith({ color, nr }: { color: ColorId; nr: number }) {
  const skin = HANDS[nr % HANDS.length];
  const shade = darker(skin, 0.13);
  const [rest, shine] = HELD[color];
  return (
    <svg viewBox="0 0 200 200" className="hand" aria-hidden="true">
      <g stroke="var(--ink)" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
        {FINGERS.map((d) => (
          <g key={d} fill="none">
            <path d={d} strokeWidth="27" />
            <path d={d} stroke={shade} strokeWidth="17" />
          </g>
        ))}
        <g transform={rest} strokeWidth="4.7">
          {THINGS[color]}
          <path d={shine} fill="none" stroke="#fff" strokeWidth="6" opacity="0.7" />
        </g>
        <path d={HAND} fill={skin} />
        <path d="M60 122C62 131 68 137 77 140" fill="none" />
        <path d="M63 97C64 95 66 94 68 95" fill="none" stroke="#fff" strokeWidth="4" opacity="0.6" />
        {/* the sleeve */}
        <path d="M-80 156L32 129V183L-80 208Z" fill="#fffdf4" />
        <path d="M30 128C40 124 46 129 47 137L49 172C49 181 45 185 36 185Z" fill="#fffdf4" />
      </g>
    </svg>
  );
}
