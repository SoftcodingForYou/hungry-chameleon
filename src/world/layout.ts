// Where everything is on the stage, lying down and standing up. The tongue has to find its way from the
// mouth into the circle, so these places are worked out here and not in CSS. No React, no DOM.

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Point {
  x: number;
  y: number;
}

export interface Layout {
  portrait: boolean;
  w: number;
  h: number;
  lens: { x: number; y: number; r: number }; // the round camera view, ring included
  wish: Box;
  chameleon: Box;
  scale: number; // of the chameleon's drawing
  tilt: number; // of its head while it looks at the circle and eats
  mouth: Point;
  target: Point; // where the tongue hits
  fruits: Box;
  skip: Box;
}

/** The chameleon's drawing (components/Chameleon.tsx): it looks to the left and sits on a branch. */
export const ART = { w: 400, h: 300, mouth: { x: 36, y: 156 }, neck: { x: 170, y: 170 }, branch: 270 } as const;

/** How far it tips its head back to look at the circle, in degrees: a lot when that is above it. */
const tiltFor = (portrait: boolean) => (portrait ? 34 : 5);

/** Where the mouth is on the stage while the head is tipped back (it turns around the neck). */
function mouthAt(x: number, y: number, scale: number, tilt: number): Point {
  const [sin, cos] = [Math.sin((tilt * Math.PI) / 180), Math.cos((tilt * Math.PI) / 180)];
  const [dx, dy] = [ART.mouth.x - ART.neck.x, ART.mouth.y - ART.neck.y];
  return { x: x + (ART.neck.x + dx * cos - dy * sin) * scale, y: y + (ART.neck.y + dx * sin + dy * cos) * scale };
}

/** The part of the round view that counts, as a share of its radius (`readColors` looks at about this much). */
export const AIM = 0.43;

export function layoutFor(w: number, h: number): Layout {
  const portrait = h > w;
  if (!portrait) return place({ portrait, w, h, lens: { x: 192, y: 240, r: 166 }, wish: { x: 396, y: 84, w: 292, h: 92 }, x: 402, y: 190, scale: 0.87, skipY: 502 });
  const k = Math.min(1, Math.max(0, (h - 768) / (1250 - 768))); // 0 on a tablet, 1 on a long phone
  const r = 160 + 52 * k;
  const lens = { x: w / 2, y: 18 + 62 * k + r, r };
  const wishY = lens.y + r + 6 + 24 * k;
  const scale = 0.8 + 0.12 * k;
  return place({
    portrait,
    w,
    h,
    lens,
    wish: { x: w - 10 - 288, y: wishY, w: 288, h: 86 },
    x: w - 8 - ART.w * scale,
    y: wishY + 78 + 40 * k,
    scale,
    skipY: h - 70 - 50 * k,
  });
}

interface Places extends Omit<Layout, 'chameleon' | 'tilt' | 'mouth' | 'target' | 'fruits' | 'skip'> {
  x: number;
  y: number;
  skipY: number;
}

function place({ x, y, skipY, ...rest }: Places): Layout {
  const { lens, scale, portrait, w } = rest;
  const tilt = tiltFor(portrait);
  const mouth = mouthAt(x, y, scale, tilt);
  const width = ART.w * scale;
  const branch = y + ART.branch * scale;
  return {
    ...rest,
    chameleon: { x, y, w: width, h: ART.h * scale },
    tilt,
    mouth,
    // Standing up, the circle is above: lean a little to the left, past its own eye.
    target: portrait ? { x: mouth.x - 24, y: lens.y + 26 } : { x: lens.x, y: lens.y },
    fruits: { x: x + (width - 312) / 2, y: branch + 8, w: 312, h: 46 },
    skip: { x: portrait ? w / 2 - 150 : x + width / 2 - 150, y: skipY, w: 300, h: 64 },
  };
}

/** The title screen: a hand shows something in a small circle, the chameleon takes its colour. */
export interface TitleLayout {
  portrait: boolean;
  title: number; // top edges
  play: number;
  circle: { x: number; y: number; r: number };
  chameleon: Box;
  tilt: number;
  mouth: Point;
}

export function titleLayoutFor(w: number, h: number): TitleLayout {
  const portrait = h > w;
  const k = portrait ? Math.min(1, Math.max(0, (h - 768) / (1250 - 768))) : 0;
  const scale = portrait ? 0.84 + 0.1 * k : 0.82;
  const x = w - ART.w * scale - (portrait ? 6 : 22);
  const y = portrait ? 392 + 210 * k : 182;
  return {
    portrait,
    title: portrait ? 78 + 60 * k : 8,
    play: portrait ? h - 134 - 98 * k : 438,
    circle: portrait ? { x: 142, y: 372 + 110 * k, r: 100 + 14 * k } : { x: 206, y: 312, r: 104 },
    chameleon: { x, y, w: ART.w * scale, h: ART.h * scale },
    tilt: tiltFor(portrait),
    mouth: mouthAt(x, y, scale, tiltFor(portrait)),
  };
}
