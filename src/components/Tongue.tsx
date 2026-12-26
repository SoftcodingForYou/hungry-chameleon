// The tongue: out of the mouth, into the circle and back with a blob of colour (a drawn one: nothing the
// camera sees is ever shown again). It runs once when it appears; its times are those of `MOUTHFUL`.

import type { CSSProperties } from 'react';
import type { Point } from '../world/layout';

export function Tongue({ from, to, color }: { from: Point; to: Point; color: string }) {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(dx, dy);
  const style = {
    left: from.x,
    top: from.y,
    transform: `rotate(${Math.atan2(dy, dx)}rad)`,
    '--reach': `${length}px`,
    '--catch': color,
  } as CSSProperties;
  return (
    <div className="tongue" style={style} aria-hidden="true">
      {/* slides out from behind the mouth: Safari draws things badly that are stretched from nothing */}
      <div className="tongue-way" style={{ width: length }}>
        <div className="tongue-body" />
      </div>
      <div className="tongue-tip">
        <svg viewBox="-50 -50 100 100">
          <path
            className="catch"
            d="M6-38C20-46 30-32 28-24C42-26 48-10 38-2C48 10 36 24 26 22C26 38 8 42 0 32C-12 40-26 30-22 18C-36 16-38-2-26-8C-32-24-14-36-4-28C-2-34 2-37 6-38Z"
            stroke="var(--ink)"
            strokeWidth="5"
          />
          <ellipse className="catch" cx="8" cy="-16" rx="9" ry="5" style={{ fill: '#fff', opacity: 0.7 }} />
          <circle cx="-4" r="20" fill="#ff6f91" stroke="var(--ink)" strokeWidth="5" className="tip" />
          <circle cx="-9" cy="-7" r="5" fill="#fff" opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}
