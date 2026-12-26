// The jungle: a page of a colouring book that gets its colours back, one with every colour eaten.
// The landscape is one still picture that reaches past the stage, so wide and tall windows have no bare
// edges. Whatever moves is a small picture of its own: moving those costs phones next to nothing.

import { memo, type CSSProperties, type ReactNode } from 'react';
import type { ColorId } from '../game/colors';
import type { Layout } from '../world/layout';
import { pale } from '../world/paint';

const BLEED = 640; // how far the picture reaches past the stage

/** Paint with a colour that is only there once the chameleon has eaten it. */
type Paint = (id: ColorId, hex: string) => string;

const INK = 'var(--ink)';

// ------------------------------------------------------------- animals, flowers and fruit (100×100 each)

const THINGS: Record<string, { wakes: ColorId; move: string; draw: (c: Paint) => ReactNode }> = {
  parrot: {
    wakes: 'rojo',
    move: 'bob',
    draw: (c) => (
      <>
        <path d="M4 82H96" stroke={INK} strokeWidth="11" />
        <path d="M4 82H96" stroke={c('verde', '#9a6a3e')} strokeWidth="5" />
        <path d="M58 70L74 98L58 94L52 74Z" fill={c('azul', '#2f7fe6')} />
        <path d="M22 40C22 18 38 8 53 10C72 12 78 32 74 52C72 72 58 82 44 78C28 74 22 58 22 40Z" fill={c('rojo', '#f04a42')} />
        <path d="M46 44C58 38 72 44 74 56C72 70 62 76 52 72C44 66 42 52 46 44Z" fill={c('amarillo', '#ffd22e')} />
        <path d="M50 60C58 56 68 58 72 62C68 72 60 76 52 72Z" fill={c('azul', '#2f7fe6')} />
        <path d="M24 30C10 30 8 44 16 50C20 46 26 46 30 44Z" fill={c('naranja', '#ffb04a')} />
        <circle cx="38" cy="30" r="10" fill="#fffef8" />
        <circle cx="36" cy="31" r="4.5" fill={INK} stroke="none" />
        <path d="M54 17C62 20 67 27 68 34" fill="none" stroke="#fff" opacity="0.6" />
      </>
    ),
  },
  toucan: {
    wakes: 'naranja',
    move: 'nod',
    draw: (c) => (
      <>
        <path d="M30 78L18 96L34 94L42 82Z" fill="#3a3450" />
        <path d="M24 56C22 30 34 12 52 12C66 12 72 24 70 40C70 66 60 84 42 84C30 84 24 72 24 56Z" fill="#453d5e" />
        <path d="M52 34C66 32 72 40 68 54C62 60 50 56 48 46Z" fill="#fffef8" />
        <path d="M66 20C82 12 100 24 97 48C90 40 80 40 66 40Z" fill={c('naranja', '#ff9330')} />
        <path d="M70 33C80 32 90 34 96 42" fill="none" />
        <path d="M74 21C82 19 89 23 92 29" fill="none" stroke="#fff" opacity="0.7" />
        <circle cx="58" cy="25" r="8" fill="#fffef8" />
        <circle cx="60" cy="25" r="4" fill={INK} stroke="none" />
        <path d="M40 84V94M52 82V93" stroke={INK} strokeWidth="6" />
        <path d="M30 40C30 28 36 20 43 18" fill="none" stroke="#fff" opacity="0.35" />
      </>
    ),
  },
  frog: {
    wakes: 'verde',
    move: 'hop',
    draw: (c) => (
      <>
        <ellipse cx="22" cy="80" rx="18" ry="11" fill={c('verde', '#3f9e48')} />
        <ellipse cx="78" cy="80" rx="18" ry="11" fill={c('verde', '#3f9e48')} />
        <path d="M12 62C12 40 28 32 50 32S88 40 88 62C88 82 72 90 50 90S12 82 12 62Z" fill={c('verde', '#62c957')} />
        <ellipse cx="50" cy="76" rx="24" ry="11" fill={c('verde', '#d5f2a8')} stroke="none" />
        <circle cx="30" cy="30" r="15" fill={c('verde', '#62c957')} />
        <circle cx="70" cy="30" r="15" fill={c('verde', '#62c957')} />
        <circle cx="30" cy="29" r="9" fill="#fffef8" />
        <circle cx="70" cy="29" r="9" fill="#fffef8" />
        <circle cx="32" cy="30" r="4.5" fill={INK} stroke="none" />
        <circle cx="68" cy="30" r="4.5" fill={INK} stroke="none" />
        <path d="M32 56C42 66 58 66 68 56" fill="none" />
        <circle cx="22" cy="56" r="5" fill={c('rosa', '#ff8fa6')} stroke="none" />
        <circle cx="78" cy="56" r="5" fill={c('rosa', '#ff8fa6')} stroke="none" />
      </>
    ),
  },
  butterfly: {
    wakes: 'azul',
    move: 'flutter',
    draw: (c) => (
      <>
        <g className="wing">
          <path d="M48 48C38 14 6 12 8 38C9 52 26 56 48 52Z" fill={c('azul', '#3f93f5')} />
          <path d="M48 54C28 52 16 66 22 78C30 90 46 76 48 60Z" fill={c('azul', '#8fd0ff')} />
          <circle cx="22" cy="34" r="6" fill="#fffef8" stroke="none" />
        </g>
        <g className="wing right">
          <path d="M52 48C62 14 94 12 92 38C91 52 74 56 52 52Z" fill={c('azul', '#3f93f5')} />
          <path d="M52 54C72 52 84 66 78 78C70 90 54 76 52 60Z" fill={c('azul', '#8fd0ff')} />
          <circle cx="78" cy="34" r="6" fill="#fffef8" stroke="none" />
        </g>
        <path d="M50 38V76" stroke={INK} strokeWidth="9" />
        <path d="M49 38C46 26 40 22 35 22M51 38C54 26 60 22 65 22" fill="none" strokeWidth="3" />
      </>
    ),
  },
  mushrooms: {
    wakes: 'rojo',
    move: 'squash',
    draw: (c) => (
      <>
        <path d="M64 66H82L84 94H62Z" fill="#fff3dc" />
        <path d="M50 70C50 54 60 46 73 46S96 54 96 70C84 76 62 76 50 70Z" fill={c('rojo', '#f04a42')} />
        <path d="M24 50H46L50 94H20Z" fill="#fff3dc" />
        <path d="M4 54C4 26 18 10 35 10S66 26 66 54C50 62 20 62 4 54Z" fill={c('rojo', '#f04a42')} />
        <circle cx="24" cy="32" r="7" fill="#fffef8" stroke="none" />
        <circle cx="46" cy="28" r="5.5" fill="#fffef8" stroke="none" />
        <circle cx="42" cy="47" r="6" fill="#fffef8" stroke="none" />
        <circle cx="78" cy="59" r="5" fill="#fffef8" stroke="none" />
        <circle cx="29" cy="70" r="3" fill={INK} stroke="none" />
        <circle cx="42" cy="70" r="3" fill={INK} stroke="none" />
        <path d="M31 78C34 81 37 81 40 78" fill="none" strokeWidth="3" />
      </>
    ),
  },
  bananas: {
    wakes: 'amarillo',
    move: 'swing',
    draw: (c) => (
      <>
        <path d="M50 0V22" stroke={INK} strokeWidth="12" />
        <path d="M50 0V22" stroke={c('verde', '#7aa84a')} strokeWidth="5" />
        <path d="M42 20C20 26 6 48 12 72C20 78 26 74 28 70C28 52 38 38 50 30Z" fill={c('amarillo', '#f7bd1c')} />
        <path d="M58 20C80 26 94 48 88 72C80 78 74 74 72 70C72 52 62 38 50 30Z" fill={c('amarillo', '#f7bd1c')} />
        <path d="M40 22C30 42 28 68 38 88C46 94 52 88 52 84C48 64 52 42 58 24Z" fill={c('amarillo', '#ffdc3e')} />
        <path d="M60 22C70 42 74 64 66 84C60 90 54 88 53 82C56 62 54 42 50 24Z" fill={c('amarillo', '#ffd22e')} />
        <path d="M42 34C36 50 36 64 40 76" fill="none" stroke="#fff" opacity="0.75" />
      </>
    ),
  },
  flowers: {
    wakes: 'rosa',
    move: 'sway',
    draw: (c) => (
      <>
        <path d="M34 98C36 78 34 62 32 46M70 98C68 84 70 74 74 66" fill="none" stroke={INK} strokeWidth="9" />
        <path d="M34 98C36 78 34 62 32 46M70 98C68 84 70 74 74 66" fill="none" stroke={c('verde', '#55b04e')} strokeWidth="4" />
        <path d="M36 88C48 72 60 78 62 84C54 94 44 94 36 88Z" fill={c('verde', '#62c957')} />
        {[
          [32, 34, 1, '#ff8ec8'],
          [76, 60, 0.68, '#ffb3da'],
        ].map(([x, y, s, hex]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cy="-17" rx="12" ry="14" transform={`rotate(${a})`} fill={c('rosa', hex as string)} />
            ))}
            <circle r="9" fill={c('amarillo', '#ffd22e')} />
          </g>
        ))}
      </>
    ),
  },
  berries: {
    wakes: 'morado',
    move: 'sway',
    draw: (c) => (
      <>
        <path d="M50 24C34 4 14 8 6 22C20 34 36 34 50 26C64 36 82 34 94 20C82 4 62 6 50 24Z" fill={c('verde', '#4fae4c')} />
        {[
          [30, 44], [50, 40], [70, 44], [39, 60], [61, 60], [50, 78],
        ].map(([x, y]) => (
          <g key={`${x}${y}`}>
            <circle cx={x} cy={y} r="13" fill={c('morado', '#9a5fe0')} />
            <circle cx={x - 4} cy={y - 5} r="3.5" fill="#fff" opacity="0.75" stroke="none" />
          </g>
        ))}
      </>
    ),
  },
  oranges: {
    wakes: 'naranja',
    move: 'swing',
    draw: (c) => (
      <>
        <path d="M50 0C48 14 40 24 32 36M50 0C52 20 62 34 68 48" fill="none" stroke={INK} strokeWidth="7" />
        <path d="M48 10C64 0 84 6 92 20C76 30 58 26 48 10Z" fill={c('verde', '#62c957')} />
        <circle cx="30" cy="56" r="22" fill={c('naranja', '#ff9330')} />
        <circle cx="70" cy="70" r="22" fill={c('naranja', '#ffa23e')} />
        <ellipse cx="23" cy="47" rx="7" ry="5" fill="#fff" opacity="0.7" stroke="none" />
        <ellipse cx="63" cy="61" rx="7" ry="5" fill="#fff" opacity="0.7" stroke="none" />
      </>
    ),
  },
};

type Place = [thing: keyof typeof THINGS, x: number, y: number, size: number];

/** Where they are (middle of the picture): in the gaps between circle, wish, chameleon and button. */
function places(l: Layout): Place[] {
  if (!l.portrait)
    return [
      ['oranges', 118, 34, 72],
      ['bananas', 300, 34, 84],
      ['parrot', 388, 40, 82],
      ['toucan', 36, 420, 92],
      ['butterfly', 366, 396, 66],
      ['flowers', 122, 474, 92],
      ['frog', 218, 500, 92],
      ['mushrooms', 338, 512, 92],
      ['berries', 40, 528, 78],
      ['berries', 748, 520, 60],
    ];
  const below = l.lens.y + l.lens.r;
  const room = l.h - below;
  const tall = Math.min(1, room / 700);
  const size = (n: number) => n * (0.75 + 0.3 * tall);
  return [
    ['toucan', 52, below + room * 0.09, size(98)],
    ['butterfly', 160, below + room * 0.13, size(76)],
    ['parrot', 126, below + room * 0.33, size(100)],
    ['berries', 32, below + room * 0.48, size(74)],
    ['flowers', 186, below + room * 0.6, size(96)],
    ['mushrooms', 84, below + room * 0.71, size(100)],
    ['frog', 66, l.h - 52 * (0.8 + tall * 0.4), size(104)],
    ['oranges', 524, l.h - 60 * (0.7 + tall * 0.7), size(80)],
    ...(l.lens.y - l.lens.r > 50 ? ([['bananas', 160, 38, 92], ['oranges', 420, 30, 76]] as Place[]) : []),
  ];
}

// ------------------------------------------------------------- the landscape

const LEAF = 'M0 0C26-16 58-20 96 0C58 22 26 18 0 0Z';

/** A fan of big leaves; `turn` is where its middle points to, in degrees. */
function Fan({ x, y, size, turn, c, dark = false, n = 7, className = '' }: { x: number; y: number; size: number; turn: number; c: Paint; dark?: boolean; n?: number; className?: string }) {
  const shades = dark ? ['#1f6b4f', '#267a55', '#2f8a5a'] : ['#3fae5a', '#57c264', '#76d271'];
  return (
    <svg className={`fan ${className}`} style={{ left: x - size, top: y - size, width: size * 2, height: size * 2 }} viewBox="-100 -100 200 200" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        // from the outside in, so the middle leaf lies on top
        const side = i % 2 ? 1 : -1;
        const out = Math.ceil((n - 1 - i) / 2);
        return (
          <g key={i} transform={`rotate(${turn + side * out * (150 / n)}) scale(${1 - out * 0.05})`}>
            <path d={LEAF} fill={c('verde', shades[i % 3])} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M4 0H84M24-1L36-10M42-1L54-10M60-1L70-8M24 1L36 10M42 1L54 11M60 1L70 8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.38" />
          </g>
        );
      })}
    </svg>
  );
}

/** A tree far away: a trunk and a bunch of round crowns. */
const Tree = ({ x, y, s, crown, shine, bark }: { x: number; y: number; s: number; crown: string; shine: string; bark: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 0C-6-50-8-90-20-130H20C8-90 8-50 14 0Z" fill={bark} />
    <path d="M-78-122C-96-160-62-190-42-180C-34-214 32-216 42-182C70-192 98-158 76-124C62-98 24-104 0-108C-26-100-62-98-78-122Z" fill={crown} />
    <path d="M-54-150C-50-166-38-170-30-166M-8-188C4-194 18-192 24-184" fill="none" stroke={shine} strokeWidth="9" strokeLinecap="round" />
  </g>
);

function Landscape({ l, c, sky }: { l: Layout; c: Paint; sky: boolean }) {
  const { w, h } = l;
  const [left, top] = [-BLEED, -BLEED];
  const [W, H] = [w + 2 * BLEED, h + 2 * BLEED];
  const far = l.portrait ? h * 0.46 : h * 0.56;
  const sun = l.portrait ? { x: w * 0.5, y: 10 } : { x: 560, y: 36 };
  const right = w + BLEED;
  const trees: [number, number, number][] = [
    [-520, 40, 1.7], [-360, 30, 1.3], [-190, 46, 1.8], [-40, 36, 1.4], [120, 26, 1.1], [270, 34, 1.3], [400, 28, 1.2], [545, 36, 1.5], [700, 30, 1.3], [850, 44, 1.8], [1010, 34, 1.4], [1180, 40, 1.7], [1330, 30, 1.4],
  ];
  return (
    <svg className="landscape" style={{ left, top, width: W, height: H }} viewBox={`${left} ${top} ${W} ${H}`} aria-hidden="true">
      <defs>
        {[
          ['sky-on', '#37aaf0', '#a5e6f7', '#fff6cf'],
          ['sky-off', '#dfe3dc', '#eff0e6', '#fdf9ec'],
        ].map(([id, a, b, d]) => (
          <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2={far + 30}>
            <stop offset="0" stopColor={a} />
            <stop offset="0.6" stopColor={b} />
            <stop offset="1" stopColor={d} />
          </linearGradient>
        ))}
        <radialGradient id="glow">
          <stop offset="0" stopColor="#fffbe0" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#fff3b0" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff3b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="deep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#123c44" stopOpacity="0" />
          <stop offset="1" stopColor="#123c44" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect x={left} y={top} width={W} height={H} fill="url(#sky-off)" />
      <rect x={left} y={top} width={W} height={H} fill="url(#sky-on)" className="fade" opacity={sky ? 1 : 0} />

      <circle cx={sun.x} cy={sun.y} r="330" fill="url(#glow)" />
      <circle cx={sun.x} cy={sun.y} r="52" fill={c('amarillo', '#ffd93b')} stroke={c('amarillo', '#fff1a0')} strokeWidth="9" />
      {[-0.95, -0.5, -0.05, 0.4, 0.85].map((a) => (
        <path key={a} d="M-16 0L16 0L90 900L-90 900Z" transform={`translate(${sun.x} ${sun.y}) rotate(${a * 57})`} fill="#fffbe0" opacity="0.16" />
      ))}

      <path d={`M${left} ${far - 70}C-420 ${far - 170} -260 ${far - 60} -60 ${far - 110}S260 ${far - 150} 420 ${far - 80}S760 ${far - 170} 920 ${far - 90}S1240 ${far - 150} ${right} ${far - 80}V${h}H${left}Z`} fill={c('verde', '#a9e3c0')} />
      {trees.map(([x, dy, s], i) => (
        <Tree key={x} x={x} y={far + dy} s={s} crown={c('verde', i % 2 ? '#63c586' : '#52b87c')} shine={c('verde', '#9be3a4')} bark={c('verde', '#7e9a72')} />
      ))}
      <path d={`M${left} ${far + 10}C-300 ${far - 36} -120 ${far + 40} 120 ${far + 6}S520 ${far + 30} 700 ${far - 4}S1100 ${far + 30} ${right} ${far}V${h + BLEED}H${left}Z`} fill={c('verde', '#79d06b')} />
      {/* the stream */}
      <path
        d={`M${w * 0.62} ${far + 12}C${w * 0.5} ${far + 60} ${w * 0.72} ${far + 90} ${w * 0.42} ${far + 130}S${w * 0.3} ${h - 40} ${w * 0.16} ${h + BLEED}H${w * 0.74}C${w * 0.62} ${h - 30} ${w * 0.74} ${far + 170} ${w * 0.78} ${far + 110}S${w * 0.6} ${far + 50} ${w * 0.68} ${far + 12}Z`}
        fill={c('azul', '#46b4f2')}
        stroke={c('verde', '#4fa656')}
        strokeWidth="6"
      />
      <path d={`M${w * 0.56} ${far + 116}h46M${w * 0.44} ${far + 158}h64M${w * 0.4} ${h - 60}h52M${w * 0.5} ${h - 24}h70`} stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
      <path d={`M${left} ${far + 70}C-300 ${far + 40} -80 ${far + 70} ${w * 0.18} ${far + 120}S${w * 0.24} ${h - 40} ${w * 0.1} ${h + BLEED}H${left}Z`} fill={c('verde', '#55b858')} />
      <path d={`M${right} ${far + 60}C${w + 200} ${far + 40} ${w * 0.96} ${far + 90} ${w * 0.84} ${far + 130}S${w * 0.7} ${h - 50} ${w * 0.8} ${h + BLEED}H${right}Z`} fill={c('verde', '#55b858')} />
      {[40, 120, 60, -90, -200, w - 60, w + 110, w + 230].map((x, i) => (
        <path key={i} d={`M${x} ${far + 130 + ((i * 53) % 110)}l-7-18M${x + 6} ${far + 130 + ((i * 53) % 110)}v-24M${x + 12} ${far + 130 + ((i * 53) % 110)}l7-18`} stroke={c('verde', '#2f8f4a')} strokeWidth="5" strokeLinecap="round" />
      ))}
      <rect x={left} y={h - 170} width={W} height={BLEED + 170} fill="url(#deep)" />
    </svg>
  );
}

// ------------------------------------------------------------- all together

interface Props {
  layout: Layout;
  awake: ColorId[]; // the colours that are back
  party: boolean;
  calm?: boolean; // title screen: only the landscape and the leaves
}

export const Jungle = memo(
  function Jungle({ layout: l, awake, party, calm = false }: Props) {
    const c: Paint = (id, hex) => (awake.includes(id) ? hex : pale(hex));
    const { w, h } = l;
    return (
      <div className={'jungle' + (party ? ' party' : '')} aria-hidden="true">
        <Landscape l={l} c={c} sky={awake.includes('azul')} />
        {!calm &&
          places(l).map(([name, x, y, size], i) => {
            const t = THINGS[name];
            const on = awake.includes(t.wakes);
            const style = { left: x - size / 2, top: y - size / 2, width: size, height: size, animationDelay: `${-0.7 * i}s` } as CSSProperties;
            return (
              <div key={i} className={`thing ${t.move}`} style={style}>
                <svg viewBox="-3 -3 106 106" className={on ? 'awake' : ''}>
                  <g stroke={INK} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
                    {t.draw(c)}
                  </g>
                </svg>
              </div>
            );
          })}
        <Fan c={c} dark x={-30} y={-26} size={150} turn={52} />
        <Fan c={c} dark x={w + 34} y={-34} size={160} turn={130} className="late" />
        <Fan c={c} x={-34} y={h + 24} size={104} turn={-48} n={6} className="late" />
        <Fan c={c} x={w + 30} y={h + 26} size={124} turn={-130} />
        {[-190, -420].map((x) => (
          <Fan key={x} c={c} dark x={x} y={h + 20} size={210} turn={-80} />
        ))}
        {[190, 420].map((x) => (
          <Fan key={x} c={c} dark x={w + x} y={h + 20} size={210} turn={-100} />
        ))}
        {[-200, w + 200].map((x) => (
          <Fan key={x} c={c} dark x={x} y={-50} size={210} turn={90} className="late" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} className="firefly" style={{ left: ((i * 0.618) % 1) * w, top: h * (0.35 + 0.6 * ((i * 0.377) % 1)), animationDelay: `${-1.3 * i}s`, animationDuration: `${6 + (i % 4)}s` }} />
        ))}
      </div>
    );
  },
  (a, b) => a.layout === b.layout && a.party === b.party && a.calm === b.calm && a.awake.join() === b.awake.join(),
);
