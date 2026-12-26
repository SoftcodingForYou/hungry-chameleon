// The title shows the whole idea without a word, over and over: a hand holds something up, the chameleon
// takes its colour, and the letters get it too.

import { useEffect, useMemo, useState } from 'react';
import { useInput } from '../system/input';
import { sfx } from '../system/audio';
import { colorDef, type ColorId } from '../game/colors';
import { MOUTHFUL } from '../game/hunger';
import { layoutFor, titleLayoutFor } from '../world/layout';
import { Chameleon } from './Chameleon';
import { HandWith } from './Treats';
import { Jungle } from './Jungle';
import { Splash } from './Splash';
import { Tongue } from './Tongue';
import { A, HUNGRY_SKIN, LAYER, MenuButton } from './ui';

interface Props {
  w: number;
  h: number;
  onStart: () => void;
  onSettings: () => void;
}

const WORDS = ['Camaleón', 'hambriento'];
const ORDER: ColorId[] = ['rojo', 'amarillo', 'azul', 'verde', 'rosa', 'naranja', 'morado'];

// What happens with each thing, and how long each part takes (ms).
const STEPS = [
  ['offer', 1500],
  ['shoot', MOUTHFUL.gulp * 1000],
  ['gulp', (MOUTHFUL.splash - MOUTHFUL.gulp) * 1000],
  ['splash', 1500],
] as const;

export function TitleScreen({ w, h, onStart, onSettings }: Props) {
  const l = useMemo(() => titleLayoutFor(w, h), [w, h]);
  const jungle = useMemo(() => layoutFor(w, h), [w, h]);
  const [tick, setTick] = useState(0);
  const thing = Math.floor(tick / STEPS.length);
  const [step, ms] = STEPS[tick % STEPS.length];
  useEffect(() => {
    const t = setTimeout(() => setTick(tick + 1), ms);
    return () => clearTimeout(t);
  }, [tick, ms]);

  const color = ORDER[thing % ORDER.length];
  const count = (thing % ORDER.length) + (step === 'splash' ? 1 : 0);
  // The first time round the letters start white; afterwards they stay coloured.
  const awake = useMemo(() => (thing >= ORDER.length ? ORDER : ORDER.slice(0, count)), [thing, count]);
  const skin = step === 'splash' ? color : thing ? ORDER[(thing - 1) % ORDER.length] : null;
  const spots = useMemo(() => awake.filter((c) => c !== skin).map((c) => colorDef(c).hex), [awake, skin]);
  const look = useMemo(() => {
    const [dx, dy] = [l.circle.x - l.mouth.x, l.circle.y - l.mouth.y];
    const d = Math.hypot(dx, dy);
    return { x: dx / d, y: dy / d };
  }, [l]);

  const start = () => {
    sfx('ok');
    onStart();
  };
  useInput((e) => {
    if (e.btn === 'a') start();
    else if (e.btn === 'menu') onSettings();
  }, LAYER.screen);

  let letter = 0;
  const c = l.chameleon;
  return (
    <div className="screen title-screen" onClick={start}>
      <Jungle layout={jungle} awake={ORDER} party={false} calm />
      {step === 'splash' && <Splash key={thing} at={{ x: c.x + c.w * 0.55, y: c.y + c.h * 0.6 }} color={colorDef(color).hex} />}
      <h1 style={{ top: l.title }} aria-label={WORDS.join(' ')}>
        {WORDS.map((word) => (
          <span key={word} className="word" aria-hidden="true">
            {[...word].map((ch) => {
              const id = ORDER[letter % ORDER.length];
              const style = { color: awake.includes(id) ? colorDef(id).hex : undefined, animationDelay: `${letter++ * 0.09}s` };
              return (
                <span key={letter} className="letter" style={style}>
                  {ch}
                </span>
              );
            })}
          </span>
        ))}
      </h1>
      <div className="show" style={{ left: l.circle.x - l.circle.r, top: l.circle.y - l.circle.r, width: 2 * l.circle.r, height: 2 * l.circle.r }}>
        <HandWith key={thing} color={color} nr={thing} />
      </div>
      <Chameleon
        skin={skin ? colorDef(skin).hex : HUNGRY_SKIN}
        spots={spots}
        mood={step === 'shoot' ? 'eating' : step === 'offer' ? 'watching' : 'happy'}
        look={look}
        tilt={l.tilt}
        style={{ left: c.x, top: c.y, width: c.w, height: c.h }}
      />
      {(step === 'shoot' || step === 'gulp') && <Tongue key={`t${thing}`} from={l.mouth} to={l.circle} color={colorDef(color).hex} />}
      <MenuButton />
      <button className="glossy go" tabIndex={-1} style={{ top: l.play }}>
        Jugar <A />
      </button>
      <p className="for-adults">Para adultos: la cámara solo mira colores. Ninguna imagen se guarda ni sale de este aparato.</p>
    </div>
  );
}
