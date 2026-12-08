# Contexto para editar videos

- Pau escribe en español: contéstale en español, cercano y claro.
- Proceso técnico de reels: skill `editor-reels` (repo PauTheCreative, `editor-video/`). Estilo por marca: skills `the-formula-lab`, `mau-fuentes`, `yamamoto`. Nunca mezcles identidades ni uses el brand kit personal de Pau en videos de clientes.
- **Criterios de animación (obligatorios en todo video):**
  1. Solo `slideLeft`, `slideUp` y `fadeIn` (y su salida): nada de rebotes, giros, temblores ni cosas que se mecen.
  1b. Apariciones rápidas tipo pop: usa `POP` de `movimiento.ts` (0.2 s, recorrido corto) en textos y tarjetas; Pau siente lentas las de 0.45 s.
  2. Ease in + ease out en todo (curva `EASE` de `src/movimiento.ts`).
  3. Motion blur mientras algo se mueve.
  4. Confirma la plataforma y respeta sus zonas seguras (`ZONA_SEGURA`, `dentroDeZona()`): Instagram Reels deja libre x 60–930, y 220–1500.
  5. Identidad de la marca: solo sus fuentes y colores, y su lista de lo que nunca se hace.
- **Efectos (catálogo de 10, `src/efectos.tsx`):** rompe el marco, la cámara atraviesa una palabra, letras de cristal 3D, órbita, interfaces flotantes, muro de titulares, celular con vida, gráfico que crece, garabatos vivos y zoom digital. Usa uno por sección (5–8 en un reel de 30 s) y solo si ilustra lo que se dice; detrás de la persona, con los criterios de animación y los colores de la marca.
- **Catálogo 2 (efectos 11–20, mismo archivo):** sticker que aparece, polaroid, letra a mano, resaltador, notas del celular, chat, moodboard, portada de revista, planner, fotos desplegadas e índice del video. **Usa emojis** en textos en pantalla (uno por frase, al final, que diga algo; no en subtítulos).
- **Narrativa (regla de Pau para TODOS los videos de TODAS las marcas: the formulab, Mau Fuentes, Yamamoto, Magnolia y cualquier cliente nuevo; con o sin cara, ads, teasers, reels): piensa como director de cine.** Nada de anunciar la estructura ("te cuento un chisme", "lo mejor al final", "quédate"): empieza en medio de la historia, construye tensión con conectores (y eso que…, pero…, así que…, y ahí…, hasta que…), revela el tema tarde como el título de una película y entrega el valor en el clímax, cerrando con un eco del inicio.
- Siempre: panel de aprobación antes de exportar; stickers detrás de la persona; subtítulos palabra por palabra y sencillos; cortes no más rápidos que uno cada ~2 s.
