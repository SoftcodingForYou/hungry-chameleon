# Camaleón hambriento

Un juego en castellano para peques de unos 5 años: el camaleón tiene hambre de un color. Corre por la casa,
busca algo de ese color y enséñaselo a la cámara.

[![La pantalla de inicio: una mano ofrece una hoja y el camaleón la mira](docs/screenshots/titulo.jpg)](https://softcodingforyou.github.io/hungry-chameleon/)

**[▶ Jugar ahora](https://softcodingforyou.github.io/hungry-chameleon/)**: gratis, en el navegador del ordenador, la tableta o el teléfono. Sin instalar nada.

| La lengua atrapa el color | La selva despierta |
|---|---|
| ![La lengua sale hacia el círculo de la cámara](docs/screenshots/lengua.jpg) | ![Fiesta con confeti en la selva a todo color](docs/screenshots/fiesta.jpg) |

> **Estado:** el juego está completo. Falta probarlo con objetos de verdad en teléfonos de verdad.

## 🔒 Privacidad

**Ninguna imagen sale del aparato.** El juego solo cuenta colores en un cuadradito de 32×32 píxeles y lo olvida
al momento. No guarda fotos, no graba, no usa el micrófono y no tiene contador de visitas. La página publicada
lleva una regla (`connect-src 'none'`) con la que el propio navegador le prohíbe abrir conexiones. Una vez
cargado, el juego también funciona sin internet.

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
