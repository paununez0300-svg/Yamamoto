# Yamamoto · estilo de videos

Todo lo necesario para editar videos y ads de Yamamoto (restaurante japonés) con el estilo aprobado por Pau.

- `.claude/skills/yamamoto/SKILL.md`: la guía completa (colores, logo, tipografías, subtítulos, estructura de un ad, transiciones, sonidos, datos del evento y lo que se rechazó). Claude la carga sola cuando este repo está en la sesión.
- `.claude/skills/yamamoto/referencias/`: cuadros del ad aprobado, el póster oficial del ronqueo y el logo original.
- `logo/`: el logo listo para video (letras en blanco, emblema y logo completo en blanco y negro, con fondo transparente). Va en `editor-video/public/yamamoto/` del repo PauTheCreative.
- `codigo/Yama01.tsx`: composición de Remotion del ad del Primer Ronqueo (base técnica para los siguientes) y sus tiempos por palabra. Va en `editor-video/src/yamamoto/` de PauTheCreative, que tiene el editor (Remotion + FFmpeg + whisper.cpp).
- `sfx/`: los sonidos que usa (taiko, corte, whoosh, pop, tecla, ding), sintetizados con ffmpeg y sin derechos de autor.

Regla principal: limpio, sencillo pero dinámico. Mismo sistema visual en todos los videos, con gráficos nuevos según lo que diga cada guion.

## Criterios de animación (obligatorios desde nov 2026)

1. Solo `slideLeft`, `slideUp`, `fadeIn` (sin rebotes, giros, temblores ni cosas que se mecen).
2. Ease in + ease out en todo.
3. Motion blur mientras algo se mueve.
4. Zonas seguras de la plataforma (Instagram Reels: x 60–930, y 220–1500).
5. Identidad de la marca: fuentes, colores y lo que nunca se hace.

Código listo en `codigo/movimiento.ts` (va en `editor-video/src/movimiento.ts` del repo PauTheCreative). Los videos ya aprobados no se tocaron; aplica a los nuevos.

## Catálogo de 10 efectos (para que no se vea plano)

`efectos.tsx`: rompe el marco, la cámara atraviesa una palabra, letras de cristal 3D, órbita, interfaces flotantes, muro de titulares, celular con vida, gráfico que crece, garabatos vivos y zoom digital. Uno por sección (5–8 en un reel de 30 s), detrás de la persona y con los criterios de animación. Detalle en la skill.

## Catálogo 2: efectos de journal + emojis

`efectos.tsx` (11–20): sticker que aparece, polaroid, letra a mano, resaltador, notas del celular, chat, moodboard, portada de revista, planner, fotos desplegadas e índice. Emojis en textos en pantalla, uno por frase. Detalle en la skill.
