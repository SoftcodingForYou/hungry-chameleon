// The game screen: the live camera in a circle, the chameleon and the colour it wants.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInput } from '../system/input';
import { sfx, sfxFill } from '../system/audio';
import { CameraError, closeCamera, openCamera, readColors, type CameraProblem as Problem, type Facing } from '../system/camera';
import { loadValue, saveValue } from '../game/save';
import { COLORS, colorDef, measure, type ColorId, type Shares } from '../game/colors';
import { Hunger, MOUTHFUL, menuOfTheDay } from '../game/hunger';
import { layoutFor } from '../world/layout';
import { CameraProblem } from './CameraProblem';
import { Chameleon, type Mood } from './Chameleon';
import { Jungle } from './Jungle';
import { Confetti, Splash } from './Splash';
import { Tongue } from './Tongue';
import { Lens } from './Lens';
import { A, HUNGRY_SKIN, LAYER, MenuButton } from './ui';

interface Props {
  demo: URLSearchParams | null; // no camera: colours to press instead (`&camara=1` uses the real one)
  paused: boolean;
  w: number; // the stage
  h: number;
  onSettings: () => void;
  onExit: () => void;
}

const LOOK_EVERY = 0.1; // seconds between two looks at the colours
const RUMBLE_EVERY = 12; // seconds between two rumbles of its tummy while nothing is shown
const ALL = COLORS.map((c) => c.id);

export function Play({ demo, paused, w, h: height, onSettings, onExit }: Props) {
  const fake = demo !== null && !demo.has('camara');
  const video = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<Facing>(() => (loadValue('camara.v1') === 'environment' ? 'environment' : 'user'));
  const [problem, setProblem] = useState<Problem | null>(null);
  const [shown, setShown] = useState<ColorId | null>(null); // demo: the colour "in front of the camera"
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const round = useRef(Math.max(1, Number(demo?.get('ronda')) || 1)); // not saved: every visit starts with a short one
  const [first] = useState(() => new Hunger(menuOfTheDay(round.current)));
  const hunger = useRef(first);
  const [, redraw] = useState(0);

  const open = useCallback(async () => {
    if (fake || !video.current) return;
    setProblem(null);
    try {
      await openCamera(video.current, facing);
    } catch (err) {
      setProblem(err instanceof CameraError ? err.problem : 'busy');
    }
  }, [fake, facing]);

  // The camera is only on while this screen is visible.
  useEffect(() => {
    void open();
    const visibility = () => (document.hidden ? closeCamera() : void open());
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      closeCamera();
    };
  }, [open]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let since = 0;
    let quiet = 0;
    const frame = (now: number) => {
      since += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (since >= LOOK_EVERY && !pausedRef.current) {
        let shares: Shares | null = null;
        if (fake) shares = shownRef.current ? { [shownRef.current]: 1 } : {};
        else {
          const pixels = video.current && readColors(video.current);
          if (pixels) shares = measure(pixels);
        }
        const h = hunger.current;
        const before = Math.floor(h.bite * 5);
        for (const e of h.step(since, shares)) {
          if (e === 'bite') sfx('tongue');
          else if (e === 'full') sfx('party');
          else if (e === 'other') sfx('oops');
          else if (e === 'splash') sfx('splash', h.eaten.length - 1);
          else sfx(e);
        }
        const filled = Math.floor(h.bite * 5);
        if (filled > before) sfxFill(filled - 1);
        quiet = h.wanted && !h.eating && !h.bite && !h.other ? quiet + since : 0;
        if (quiet >= RUMBLE_EVERY) {
          sfx('rumble');
          quiet = 0;
        }
        since = 0;
        redraw((n) => n + 1);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [fake]);

  const h = hunger.current;
  const l = useMemo(() => layoutFor(w, height), [w, height]);
  const wanted = h.wanted ? colorDef(h.wanted) : null;
  const eating = h.eating;
  const painted = h.painted;
  const last = painted[painted.length - 1];
  const party = !wanted;

  const paintedKey = painted.join();
  const spots = useMemo(() => paintedKey.split(',').slice(0, -1).map((c) => colorDef(c as ColorId).hex), [paintedKey]);
  // The party is for the whole jungle, also after a short round.
  const awake = useMemo(() => (party ? ALL : painted), [party, paintedKey]);
  const look = useMemo(() => {
    const [dx, dy] = [l.lens.x - l.mouth.x, l.lens.y - l.mouth.y];
    const d = Math.hypot(dx, dy);
    return { x: dx / d, y: dy / d };
  }, [l]);
  const seat = useMemo(() => ({ left: l.chameleon.x, top: l.chameleon.y, width: l.chameleon.w, height: l.chameleon.h }), [l]);
  const belly = { x: l.chameleon.x + l.chameleon.w * 0.55, y: l.chameleon.y + l.chameleon.h * 0.6 };

  let mood: Mood = painted.length ? 'happy' : 'hungry';
  if (party) mood = 'party';
  else if (h.mouthful !== null) mood = h.mouthful < MOUTHFUL.gulp ? 'eating' : 'happy';
  else if (h.other) mood = 'puzzled';
  else if (h.bite > 0) mood = 'watching';

  const skip = () => {
    if (party) hunger.current = new Hunger(menuOfTheDay(++round.current)); // hungry again
    else if (h.canSkip) h.skip();
    else return;
    sfx('whoosh');
    redraw((n) => n + 1);
  };

  const flip = () => {
    const next: Facing = facing === 'user' ? 'environment' : 'user';
    setFacing(next);
    if (!demo) saveValue('camara.v1', next);
  };

  useInput((e) => {
    if (e.btn === 'menu') onSettings();
    else if (e.btn === 'a') skip();
  }, LAYER.game);

  return (
    <div className={'screen play' + (paused ? ' paused' : '')}>
      <Jungle layout={l} awake={awake} party={party} />
      {h.mouthful !== null && h.mouthful >= MOUTHFUL.splash && last && <Splash key={h.eaten.length} at={belly} color={colorDef(last).hex} />}

      <Lens at={l.lens} color={wanted?.hex} fill={eating ? 0 : h.bite} leaves={awake.includes('verde')}>
        <video ref={video} className={facing === 'user' ? 'mirror' : ''} playsInline muted />
        {fake && <div className="painted" style={{ background: shown ? colorDef(shown).hex : undefined }} />}
      </Lens>
      {h.other && (
        <p className="other" style={{ left: l.lens.x, top: l.lens.y + l.lens.r * 0.6 }}>
          <span className="blob" style={{ background: colorDef(h.other).hex }} />
          Eso es {colorDef(h.other).name}
        </p>
      )}

      {/* few words, for beginning readers; the colour itself says what's wanted */}
      <div className="wish" key={`${wanted?.id}${eating}`} style={{ left: l.wish.x, top: l.wish.y, width: l.wish.w, height: l.wish.h }} aria-live="polite">
        {wanted && !eating && (
          <>
            <span className="blob" style={{ background: wanted.hex }} />
            <b>{wanted.name}</b>
          </>
        )}
        {eating && <b>¡Ñam!</b>}
        {party && <b>¡Qué rico!</b>}
      </div>

      <Chameleon skin={last ? colorDef(last).hex : HUNGRY_SKIN} spots={spots} mood={mood} look={look} tilt={l.tilt} style={seat} />
      <div className="fruits" style={{ left: l.fruits.x, top: l.fruits.y, width: l.fruits.w, height: l.fruits.h }}>
        {Array.from({ length: h.size }, (_, i) => (
          <span key={i} className={painted[i] ? 'ripe' : ''} style={{ backgroundColor: painted[i] && colorDef(painted[i]).hex }} />
        ))}
      </div>
      {eating && wanted && <Tongue key={h.eaten.length} from={l.mouth} to={l.target} color={wanted.hex} />}
      {party && <Confetti w={w} h={height} />}

      <div className="skip-place" style={{ left: l.skip.x, top: l.skip.y, width: l.skip.w, height: l.skip.h }}>
        {(party || h.canSkip) && (
          <button className={'glossy' + (party ? ' go' : ' quiet')} tabIndex={-1} onClick={skip}>
            {party ? 'Otra vez' : 'Otro color'} <A />
          </button>
        )}
      </div>

      {!fake && (
        <button className="flip" tabIndex={-1} aria-label="Cambiar de cámara" onClick={flip}>
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <path d="M39 20A16 16 0 0 0 11 15M9 28A16 16 0 0 0 37 33" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
            <path d="M10 5V16H21M38 43V32H27" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      {fake && (
        <div className="paints">
          {COLORS.map((c) => (
            <button key={c.id} tabIndex={-1} aria-label={c.name} style={{ background: c.hex }} onClick={() => setShown(shown === c.id ? null : c.id)} />
          ))}
        </div>
      )}
      <MenuButton />
      {problem && <CameraProblem problem={problem} onRetry={() => void open()} onExit={onExit} />}
    </div>
  );
}
