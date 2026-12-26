// The camera, for looking at colours only.
//
// Privacy: pictures never leave this file. The live view goes straight from the camera to the
// <video> on screen. `readColors` shrinks the middle of the current picture to 32×32 pixels, copies
// the numbers and wipes them from the canvas; `game/colors.ts` counts the colours and forgets them.
// Nothing is saved, recorded or sent, and the microphone is never asked for. Keep it this way.

export type Facing = 'user' | 'environment'; // the camera on the screen side, or on the back
export type CameraProblem = 'denied' | 'missing' | 'busy' | 'insecure';

const SIZE = 32;
let stream: MediaStream | null = null;
let gen = 0; // each opening of the camera (a late one is dropped)
let ctx: CanvasRenderingContext2D | null = null;

export class CameraError extends Error {
  constructor(readonly problem: CameraProblem) {
    super(problem);
  }
}

/** What went wrong, for the grown-up who has to fix it. */
export function problemFor(errorName: string): CameraProblem {
  if (errorName === 'NotAllowedError' || errorName === 'SecurityError') return 'denied';
  if (errorName === 'NotFoundError' || errorName === 'OverconstrainedError') return 'missing';
  return 'busy'; // NotReadableError, AbortError: another app has it
}

/** Open the camera and show it in `video`. Returns false if it was closed again meanwhile. */
export async function openCamera(video: HTMLVideoElement, facing: Facing): Promise<boolean> {
  closeCamera();
  const my = gen;
  // Browsers hide the camera from pages that aren't https (or localhost).
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('insecure');
  let s: MediaStream;
  try {
    s = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: facing }, width: { ideal: 640 }, height: { ideal: 480 } },
    });
  } catch (err) {
    if (my !== gen) return false;
    throw new CameraError(problemFor((err as Error).name));
  }
  if (my !== gen) {
    s.getTracks().forEach((t) => t.stop());
    return false;
  }
  stream = s;
  video.srcObject = s;
  await video.play().catch(() => {}); // interrupted when it closes right away
  return my === gen;
}

/** Switch the camera off (its light goes out). */
export function closeCamera() {
  gen++;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}

/** The middle of the current picture as 32×32 RGBA pixels, or null while there is none. */
export function readColors(video: HTMLVideoElement): Uint8ClampedArray | null {
  const { videoWidth: w, videoHeight: h } = video;
  if (!stream || !w || !h || video.readyState < 2) return null;
  if (!ctx) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = SIZE;
    ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
  }
  const side = Math.min(w, h) * 0.45; // what's inside the target circle
  ctx.drawImage(video, (w - side) / 2, (h - side) / 2, side, side, 0, 0, SIZE, SIZE);
  const pixels = ctx.getImageData(0, 0, SIZE, SIZE).data;
  ctx.clearRect(0, 0, SIZE, SIZE);
  return pixels;
}
