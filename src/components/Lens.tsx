// The round camera view in a wreath of leaves. The ring around it fills with the colour that's wanted.

import type { ReactNode } from 'react';
import { pale } from '../world/paint';

const R = 44;
const RING = 2 * Math.PI * R;
const LEAVES = ['#3fae5a', '#57c264', '#2f8a5a'];

interface Props {
  at: { x: number; y: number; r: number };
  color?: string;
  fill: number; // 0..1
  leaves: boolean; // are they green yet?
  children: ReactNode;
}

export function Lens({ at, color, fill, leaves, children }: Props) {
  return (
    <div className={'eye' + (fill > 0 ? ' filling' : '')} style={{ left: at.x - at.r, top: at.y - at.r, width: 2 * at.r, height: 2 * at.r }}>
      <svg viewBox="0 0 100 100" className="wreath" aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => (
          <path
            key={i}
            d="M-2 0C2-7 10-8 17 0C10 7 2 5-2 0Z"
            transform={`rotate(${i * 9} 50 50) translate(50 ${i % 2 ? 6 : 4}) rotate(${i % 2 ? -34 : 16})`}
            fill={leaves ? LEAVES[i % 3] : pale(LEAVES[i % 3])}
            stroke="var(--ink)"
            strokeWidth="1"
          />
        ))}
      </svg>
      <div className="view">{children}</div>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={R} className="frame" />
        <circle cx="50" cy="50" r={R} className="ring" />
        <circle cx="50" cy="50" r={R} className="ring-fill" stroke={color} strokeDasharray={`${fill * RING} ${RING}`} opacity={fill > 0 ? 1 : 0} />
        <path d="M17 35A36 36 0 0 1 35 17" className="gloss" />
        <path d="M40 15.4A36 36 0 0 1 44 14.5" className="gloss" />
        {/* the part of the picture that counts */}
        <circle cx="50" cy="50" r="20" className="aim" />
      </svg>
    </div>
  );
}
