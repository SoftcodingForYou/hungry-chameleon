# Camaleón hambriento

A colour hunt in Spanish for children of about 5, by the makers of Vozimón. Rules, art, sounds, music and screens
are done; the colours still have to be tried with real things on real phones (see "Not tested yet").

## Product requirements (from the client)

- The chameleon is hungry for a colour, e.g. red: the child runs to find something red and shows it to the
  camera of a phone or tablet.
- Only simple colour detection (no AI model). **Images never leave the device: no data may leave the web
  client, so that no visual data of children is ever collected.**
- Everything in Spanish (castellano).

## Camera rules

- Only `system/camera.ts` may open the camera or read pixels (`src/__tests__/camera.test.ts` checks it). It
  shrinks the middle of the picture to 32×32, hands out the colour numbers and wipes them.
- No picture is ever kept, not even to show it later ("your red thing") or as a texture. The live view is a
  plain `<video>`.
- The camera is off whenever the game screen isn't showing (leaving, switching apps). The microphone is never asked for.
- Phones only give the camera to https pages: `npm run dev:movil`, or the published page. The client's Mac
  mini has no camera of its own: use `?demo=play`, which shows colours to press instead.

## Decided with the client

- A style of its own: a glossy cartoon jungle in vectors, with Vozimón's ink outlines (not pixel art).
- Rounds of 3, then 5, then 7 colours. The round isn't saved: every visit starts with a short one.
- The jungle starts pale, like a page of a colouring book. Every colour eaten wakes its own things
  (`wakes` in `Jungle.tsx`); at the party everything is awake, also after a short round.
- Quiet original music, with a switch of its own (Ajustes → Música).

## How it works

- `game/colors.ts`: hue, saturation and brightness limits per pixel, seven colours. The limits leave skin (in several
  tones), wood, walls and lamp light alone, since the child is in the picture too; the tests list everyday
  things. When a real object isn't recognised, add its colour to the tests first, then move the limit.
- `game/hunger.ts`: red first, then blue, yellow and green, then orange, pink and purple (shuffled within each
  group). The colour has to fill 35 % of the dashed circle for one second. A wrong colour held for a while is
  named ("Eso es azul"). "Otro color" puts a colour off when there is nothing like it around; the last one
  can't be put off, so the button is hidden then.
- `MOUTHFUL` (`hunger.ts`) has the times of a mouthful: tongue out, stick, gulp, splash. The rules give an event for each
  (sounds) and the animations in `styles.css` use the same numbers: change both together.
- `world/layout.ts` places everything on the stage, because the tongue has to go from the mouth to the circle. Held
  upright, the circle is above, so the chameleon tips its head back (`tilt`) and the mouth is worked out from that.
- What the tongue brings back is a drawn blob of colour, never something from the camera.
- All art is inline SVG moved by CSS (`transform` and `opacity`). No canvas: only `camera.ts` may draw to one. The
  landscape is one still picture; whatever moves is a small picture of its own, which keeps phones fast.
- The stage is fitted with CSS `zoom`, not a scale transform: with a transform everything went blurry in the
  client's browser while the tongue moved.
- The front camera is the default, so a phone or tablet can stand on the table and the child brings things to
  it; ⟲ switches to the back camera (remembered).
- The stage is 768×576 lying down, and 576 wide and as tall as the phone allows standing up. The jungle reaches past it.
- With "reduce motion" switched on in the system, only the tongue and the changes of colour move.

## Not tested yet

Colours were tried with a simulated camera only. Try real things on a real iPhone and Android phone, by day and in the
evening, before tuning anything else: phone cameras change the white balance by themselves.

## Next steps

1. Try it with real objects (above) and tune `colorOf`.
2. Listen to music and effects on a phone's speaker, also while the camera is on (`system/audio.ts`, `system/tune.ts`).
3. Ask the client: may the last colour of a round be skipped too, if there is nothing like it at home?

## Privacy (hard rule)

No data may leave the web client. The client asked for this so that nothing of the children who play is
ever collected; it holds for pictures, sound, names and usage alike.

- `csp.ts` is put into the built page by `vite.config.ts`: `connect-src 'none'` and only the page's own
  files, so the browser itself refuses fetch, XHR, WebSocket, beacons and outside images. Don't loosen it.
  The development server runs without it (live reload needs a connection): try things that matter with
  `npm run build && npm run preview`.
- Unlike Vozimón there is **no visit counter** (GoatCounter) and no other outside script, font or service.
  Don't copy it over.
- No `SpeechRecognition` (Chrome and Safari may send the voice to Google or Apple), no `MediaRecorder`,
  no canvas-to-file. `src/__tests__/privacy.test.ts` fails when any of these appear in the code.
- `localStorage` is only touched by `game/save.ts`: settings and small numbers, never anything about a person.

## Conventions (the same as Vozimón's)

`../vozimon` is the client's finished game and the reference for style and structure; its `CLAUDE.md` is
worth reading. Read it, copy from it, but don't change it from here.

- All player-facing text is Spanish, short and encouraging; a word or two for the children, who are
  only learning to read. Texts for grown-ups start with "Para adultos:" or sit in a dialog.
- **No voice-over.** The client removed text-to-speech from Vozimón because it didn't sound human. Explain
  with pictures and movement instead.
- Players are about 5 years old and may play with a grown-up: nobody can lose, no countdowns, big targets,
  every mistake is harmless.
- Controls: arrows, A (Space), B (X), Q = menu, one key per button (`system/keys.ts`); touch and gamepads
  work too. Never hard-code key names in hints: use `<A />`, `<Bb />`, `<Qq />`, `<LeftRight />`.
- Every screen listens with `useInput(handler, LAYER.x)`; the highest layer wins.
- Nothing may hide behind scrolling. Check new screens in capitals too (Ajustes → Mayúsculas).
- Code, comments and identifiers are English; rules live in files without React or DOM, with tests.
- All names, characters, art and sounds are original.
- iOS Safari can wipe canvases when memory runs short: don't keep big long-lived ones.

## Commands

- `npm install` · `npm run dev` · `npm run build` · `npm run preview` · `npm test` · `npm run typecheck`
- `npm run dev:movil` serves https on the home network, to try the game on a phone or tablet: open the
  "Network" address it prints and accept the warning about the self-made certificate.
- `.github/workflows/deploy.yml` tests, builds and publishes to GitHub Pages on every push to `main`:
  https://softcodingforyou.github.io/hungry-chameleon/ (Settings → Pages → Source is set to GitHub Actions).

## Architecture (src/)

- `system/` – `camera.ts` (see above), `keys.ts`, `input.ts`, `audio.ts` (effects and the music player), `tune.ts` (the
  melody), `stage.ts`.
- `game/` – `colors.ts` (which colour is it?), `hunger.ts` (`Hunger.step(dt, shares)` returns events), `save.ts`
  (settings and which camera, `camara.v1`).
- `world/` – `layout.ts` (where everything is), `paint.ts` (mixing colours, `pale`).
- `components/` – TitleScreen (shows the idea on a loop; its things and hands are in Treats), Play (loop and camera),
  Lens (the round view and its ring), Chameleon (moods), Tongue, Splash (and Confetti), Jungle, CameraProblem (what a
  grown-up has to fix), SettingsPanel, shared `ui.tsx`.
- Test URLs (nothing is saved): `?demo=play` (colours to press, no camera), `&ronda=3` (start with that round),
  `&camara=1` (the real camera).
- `public/favicon.svg` is the icon; the PNG icons are made from it. `docs/screenshots` has the README's pictures.
