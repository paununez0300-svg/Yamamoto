# Contexto para editar videos

- Pau escribe en español: contéstale en español, cercano y claro.
- Proceso técnico de reels: skill `editor-reels` (repo PauTheCreative, `editor-video/`). Estilo por marca: skills `the-formula-lab`, `mau-fuentes`, `yamamoto`. Nunca mezcles identidades ni uses el brand kit personal de Pau en videos de clientes.
- **Criterios de animación (obligatorios en todo video):**
  1. Solo `slideLeft`, `slideUp` y `fadeIn` (y su salida): nada de rebotes, giros, temblores ni cosas que se mecen.
  2. Ease in + ease out en todo (curva `EASE` de `src/movimiento.ts`).
  3. Motion blur mientras algo se mueve.
  4. Confirma la plataforma y respeta sus zonas seguras (`ZONA_SEGURA`, `dentroDeZona()`): Instagram Reels deja libre x 60–930, y 220–1500.
  5. Identidad de la marca: solo sus fuentes y colores, y su lista de lo que nunca se hace.
- Siempre: panel de aprobación antes de exportar; stickers detrás de la persona; subtítulos palabra por palabra y sencillos; cortes no más rápidos que uno cada ~2 s.
