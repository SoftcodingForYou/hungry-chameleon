// How the stage fits into the window: 768×576 lying down (as in Vozimón), 576 wide standing up and
// as tall as the phone allows. No React, no DOM.

export interface Stage {
  w: number;
  h: number;
  scale: number;
}

const LONG = 768;
const SHORT = 576;
const TALLEST = 1250;

export function fitStage(winW: number, winH: number): Stage {
  const portrait = winH > winW;
  const w = portrait ? SHORT : LONG;
  const h = portrait ? Math.min(TALLEST, Math.max(LONG, Math.floor((SHORT * winH) / winW))) : SHORT;
  return { w, h, scale: Math.min(winW / w, winH / h) };
}
