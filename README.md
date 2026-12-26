# Camaleón hambriento

Un juego en castellano para peques de unos 5 años: el camaleón tiene hambre de un color. Corre por la casa,
busca algo de ese color y enséñaselo a la cámara.

[![La pantalla de inicio: una mano ofrece una hoja y el camaleón la mira](docs/screenshots/titulo.jpg)](https://softcodingforyou.github.io/hungry-chameleon/)

**[▶ Jugar ahora](https://softcodingforyou.github.io/hungry-chameleon/)**: gratis, en el navegador del ordenador, la tableta o el teléfono. Sin instalar nada.

> 🔒 **Para adultos: el juego no hace, no guarda y no envía ninguna foto ni ningún vídeo. Absolutamente ninguno, a ningún sitio.**
> La cámara funciona como un espejo: la imagen solo se ve en directo en la pantalla y no sale del aparato.

| La lengua atrapa el color | La selva despierta |
|---|---|
| ![La lengua sale hacia el círculo de la cámara](docs/screenshots/lengua.jpg) | ![Fiesta con confeti en la selva a todo color](docs/screenshots/fiesta.jpg) |

> **Estado:** el juego está completo. Falta probarlo con objetos de verdad en teléfonos de verdad.

## 🔒 Privacidad

**No se captura, no se guarda y no se envía absolutamente ninguna imagen.** Ni fotos, ni vídeos, ni trozos de ellos.

- **Qué hace la cámara:** muestra la imagen en directo, como un espejo. Para saber si hay algo rojo, el juego lee
  unas diez veces por segundo los colores del centro, reducidos a un cuadradito de 32×32 puntos, los cuenta y
  los olvida al momento.
- **Nada sale del aparato:** la página publicada lleva una regla (`connect-src 'none'`) con la que el propio navegador le
  prohíbe abrir conexiones. Una vez cargado, el juego también funciona sin internet.
- **La cámara se apaga** al salir del juego o al cambiar de aplicación. El micrófono no se usa nunca.
- **Sin contador de visitas**, sin publicidad y sin programas de otros. En el navegador solo se guardan los ajustes
  (sonido, música, mayúsculas y qué cámara se usa).

Cualquiera puede comprobarlo: solo [`src/system/camera.ts`](src/system/camera.ts) toca la cámara, y las pruebas
automáticas fallan si aparece en el código algo que grabe o envíe datos.

## 🎮 Cómo jugar

Apoya el teléfono o la tableta en la mesa y pulsa *Jugar*. Pon la cosa delante, dentro del círculo de puntos,
durante un segundo: el camaleón se come el color y la selva lo recupera. La primera ronda tiene 3 colores,
la segunda 5 y las demás 7. **Otro color** (Espacio) sirve si no hay nada de ese color. **⟲** cambia de cámara y **Q** abre el menú
(sonido, música y mayúsculas).

## 🛠️ Para desarrollar

Hace falta Node.js con npm.

```bash
npm install
npm run dev         # servidor de desarrollo: abre la dirección que muestra
npm run dev:movil   # lo mismo con https en la red de casa, para probar en un teléfono
npm run build       # versión para publicar, en dist/
npm run preview     # ver esa versión
npm test            # pruebas de las reglas y de la privacidad
npm run typecheck   # comprobación de TypeScript
```

Con `npm run dev:movil`, abre en el teléfono la dirección «Network» y acepta el aviso del certificado: lo crea tu
propio ordenador, y sin https los navegadores no dan permiso para la cámara ni el micrófono.

Sin cámara: `http://localhost:5173/?demo=play` muestra colores para pulsar. No guarda nada.

## 📁 Estructura

La misma que la de Vozimón: `src/game` y `src/world` (reglas y medidas), `src/system` (teclas, sonido, aparatos),
`src/components` (pantallas) y `src/__tests__`. En `CLAUDE.md` están los requisitos, lo que falta y las preguntas abiertas.

## 📄 Licencia

[MIT](LICENSE) © 2026 softcoding.for(you)
