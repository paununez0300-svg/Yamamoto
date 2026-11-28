# Yamamoto · estilo de videos

Todo lo necesario para editar videos y ads de Yamamoto (restaurante japonés) con el estilo aprobado por Pau.

- `.claude/skills/yamamoto/SKILL.md`: la guía completa (colores, logo, tipografías, subtítulos, estructura de un ad, transiciones, sonidos, datos del evento y lo que se rechazó). Claude la carga sola cuando este repo está en la sesión.
- `.claude/skills/yamamoto/referencias/`: cuadros del ad aprobado, el póster oficial del ronqueo y el logo original.
- `logo/`: el logo listo para video (letras en blanco, emblema y logo completo en blanco y negro, con fondo transparente). Va en `editor-video/public/yamamoto/` del repo PauTheCreative.
- `codigo/Yama01.tsx`: composición de Remotion del ad del Primer Ronqueo (base técnica para los siguientes) y sus tiempos por palabra. Va en `editor-video/src/yamamoto/` de PauTheCreative, que tiene el editor (Remotion + FFmpeg + whisper.cpp).
- `sfx/`: los sonidos que usa (taiko, corte, whoosh, pop, tecla, ding), sintetizados con ffmpeg y sin derechos de autor.

Regla principal: limpio, sencillo pero dinámico. Mismo sistema visual en todos los videos, con gráficos nuevos según lo que diga cada guion.
