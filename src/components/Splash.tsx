// Paint that splashes over the jungle when a colour has been swallowed, and the confetti of the party.

import type { CSSProperties } from 'react';
import type { Point } from '../world/layout';
import { COLORS } from '../game/colors';

const BLOB =
  'M50 4C58 4 60 16 68 15C78 13 86 20 82 29C80 36 96 38 97 49C98 60 82 58 83 66C85 77 80 86 70 82C62 79 60 97 50 96C40 95 42 82 33 84C22 87 13 80 17 70C20 62 4 62 4 51C4 40 19 42 18 33C16 22 22 13 32 17C41 20 42 4 50 4Z';

/** Spread out evenly, but not in a pattern anybody sees: the golden ratio. */
const spread = (i: number, step = 0.618) => (i * step) % 1;

export function Splash({ at, color }: { at: Point; color: string }) {
  return (
    <div className="splash" style={{ left: at.x, top: at.y, color }} aria-hidden="true">
      <svg className="wave" viewBox="0 0 100 100">
        <path d={BLOB} fill="currentColor" />
      </svg>
      {Array.from({ length: 16 }, (_, i) => {
        const angle = i * 2.4;
        const far = 190 + 260 * spread(i);
        const size = 14 + 26 * spread(i, 0.37);
        const style = { width: size, height: size, '--dx': `${Math.cos(angle) * far}px`, '--dy': `${Math.sin(angle) * far}px` } as CSSProperties;
        return <i key={i} className="drop" style={style} />;
      })}
    </div>
  );
}

export function Confetti({ w, h }: { w: number; h: number }) {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 44 }, (_, i) => {
        const style = {
          left: spread(i) * (w + 80) - 40,
          background: COLORS[i % COLORS.length].hex,
          borderRadius: i % 3 ? 3 : '50%',
          animationDuration: `${3.4 + 2.6 * spread(i, 0.29)}s`,
          animationDelay: `${-6 * spread(i, 0.77)}s`,
          '--fall': `${h + 60}px`,
        } as CSSProperties;
        return <i key={i} style={style} />;
      })}
    </div>
  );
}
