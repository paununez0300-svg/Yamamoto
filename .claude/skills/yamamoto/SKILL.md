---
name: yamamoto
description: Estilo de edición de los videos y ads de Yamamoto (restaurante japonés): rojo del logo, negro y blanco; limpio, sencillo y dinámico; letras YAMAMOTO + línea roja con el emblema; serif clásica solo en títulos grandes y Raleway en todo lo demás; botón rojo "RESERVAR · vía WhatsApp". Úsalo siempre que Pau pida un video, ad, reel, storyboard o cambio para Yamamoto, junto con editor-reels para el proceso técnico.
---

# Videos de Yamamoto

Yamamoto es un restaurante japonés y cliente de Pau. **Nunca uses el brand kit de Pau** (rosa, vino, matcha, Fraunces, Caveat) en sus videos. Para el proceso técnico (instalar, transcribir, cortar pausas, render, panel de aprobación, entrega) sigue la skill `editor-reels`. Esta skill define **cómo se ve, se mueve y suena** un video de Yamamoto.

Lo que pidió Pau: **"limpio, sencillo pero dinámico"**. Mismo sistema visual en cada video; los gráficos se diseñan de nuevo según lo que diga cada guion (no copies las escenas del ronqueo si el tema no las pide).

## Ejemplo aprobado

- **Ad "Primer Ronqueo by Yamamoto"** (46.7 s): habla el chef Ricardo Arce. Código: `editor-video/src/yamamoto/Yama01.tsx` (composición `Yama01` en `src/Root.tsx`). Es la base técnica: copia a `src/yamamoto/YamaXX.tsx` y cambia escenas, tiempos y textos.
- Cuadros del video aprobado: `referencias/ronqueo-aprobado.jpg`. Míralo con Read antes de empezar.
- Póster oficial del evento (de aquí salió el estilo de títulos y el botón): `referencias/poster-ronqueo.jpg`.
- Logo original: `referencias/logo-original.png`.

## Logo (archivos listos en `editor-video/public/yamamoto/`)

- `letras-blanco.png`: solo las letras "YAMAMOTO / RESTAURANTE JAPONÉS" en blanco, sin emblema. **Es la versión que se usa en el video.**
- `emblema.png`: el emblema (flor de cerezo roja en círculo rojo), con fondo transparente.
- `logo-blanco.png` / `logo-negro.png`: logo completo (emblema + letras) para fondos oscuros o claros.
- **Regla de Pau: el emblema sale una sola vez por pantalla.** Se arma así: letras YAMAMOTO arriba y, abajo, la línea roja con el emblema al centro (`Divisor`). Nunca pongas el logo completo encima de un divisor con emblema.
- Si cambias el logo, regenera los PNG desde el original con el script de recorte (rojo → `#E11B34`, negro → blanco, blanco → transparente). Las letras empiezan donde termina el emblema (columna vacía después de x≈200).

## Colores (solo estos)

| Token | Hex | Uso |
|---|---|---|
| rojo | `#E11B34` | el rojo exacto del logo: líneas, botón, palabras clave del subtítulo, fecha, cortina de transición |
| negro | `#0B0B0B` | tarjetas de título, resumen y cierre |
| blanco | `#FFFFFF` | texto sobre negro y sobre el video, chips, tarjetas |
| hueso | `#F4F1EC` | fondo de tarjetas claras (p. ej. la del atún) |
| gris | `#8C8C8C` | texto secundario |

## Tipografía

- **Serif clásica: Cormorant Garamond** 500/600 (`@fontsource/cormorant-garamond`), **solo para los títulos grandes**: RONQUEO, el número de tiempos, "6 SAKES", "a nuestra manera". Pau pidió explícitamente **que no todo esté en serif**.
- **Raleway** 500/600/700 (`@fontsource/raleway`), la familia geométrica del logo, para todo lo demás: etiquetas, renglones en mayúsculas espaciadas (`Caps`), datos, fechas, precios, botón, subtítulos, definiciones, chips.
- Mayúsculas espaciadas tipo póster: `letter-spacing` 0.22–0.45em.
- Números en estilo lining (`fontVariantNumeric: 'lining-nums'` en la raíz), porque Cormorant trae números antiguos que bajan de la línea ("7:30").
- **Sin kanjis ni katakana** (Pau los quitó). Lo japonés se transmite con el emblema, el rojo, la composición sobria y los sonidos.

## Video

- **A color, nunca en blanco y negro** (Pau lo rechazó). Ajuste suave: `saturate(0.85) contrast(1.06)`.
- Degradado negro arriba y abajo (`.55` → 0 → `.6`) para que el texto se lea sobre el video.
- Acercamientos suaves por frase (zoom de 1.0 a 1.16, entrada con easing de 6 cuadros) y empuje lento constante (`1 + cuadro × 0.0005`).
- El audio va en una capa aparte (`<Audio>` del video base) y el video va `muted`, para que la voz siga sonando sobre las tarjetas a pantalla completa.
- **Revisa huecos en el audio original:** el video del ronqueo traía ~0.45 s de silencio digital (−80 dB) a media frase y Pau lo oyó como "se corta el audio". Mide el RMS por cada 25 ms al final de cada frase y corta esos huecos con `corte_base.py`, sin cambiar el `--pad` (cambiarlo mueve todos los tiempos).

## Narrativa: piensa como director de cine (regla de Pau para TODOS los videos de TODAS las marcas)

Todo guion, video, carrusel o caption se cuenta como una película, no como una lista. Pau rechazó lo literal: nunca anuncies la estructura ("te cuento un chisme", "lo mejor viene al final", "quédate hasta el final", "y ahora sí").
1. **Arranca en medio de la historia** (in medias res): una escena concreta con tensión desde el cuadro 0. Si no hay personaje real, el protagonista es quien ve ("llevas dos años pagándole a una agencia…"). Nunca inventes casos reales.
2. **Sube la tensión con conectores**, no con secciones: "y eso que…", "pero…", "así que…", "y ahí…", "hasta que…", "porque…". Cada escena complica la anterior.
3. **El tema se revela tarde**, como el título de una película, cuando ya se entendió por qué importa ("por eso las agencias de marketing se están muriendo").
4. **El valor llega en el clímax** (el sistema, la tabla, los pasos) y **cierra con un eco del inicio** (si empezó en "dejas de pagar y todo se apaga", termina en "cada video sigue trabajando aunque dejes de pagar").
5. **CTA** corto, después del clímax.
6. En pantalla, sin etiquetas que expliquen la estructura ("EL PROBLEMA", "POR QUÉ SE MUEREN"): la imagen cuenta la escena.

**Plantilla del formato (probada en el reel 05 de the formulab, que Pau aprobó: "¡qué diferencia!"):**

| Momento | Qué pasa | Ejemplo (reel 05) |
|---|---|---|
| 1 · escena fría | en medio de la acción, con tensión desde el cuadro 0 | "llevas 2 años pagándole a una agencia" + cobros que se apilan |
| 2 · el golpe | la consecuencia que duele | "y el mes que dejas de pagar…" → 0 mensajes |
| 3 · y eso que… | contexto que contradice el golpe | "al principio todo se veía bien" |
| 4 · pero… | la complicación | el chat: impresiones, no clientes |
| 5 · así que… | la decisión y su efecto | "dejas de pagar… y todo se apaga 📉" |
| 6 · y ahí… | la revelación incómoda | "nadie conoció a la persona detrás del logo" |
| 7 · porque… | la verdad de fondo | "la gente le compra a personas" |
| 8 · el título | el tema, tarde, como película | "por eso las agencias se están muriendo 🪦" |
| 9 · clímax con valor | lo que se guarda: pasos, tabla, sistema | agencia ❌ vs orgánico ✅ + sistema en 4 pasos |
| 10 · eco | cierra la herida del inicio | "y cada video sigue trabajando aunque dejes de pagar" |
| 11 · CTA | una sola acción | "guárdalo 📌 y comenta ORGÁNICO" |

Aplica igual para un restaurante (Yamamoto, Magnolia: la escena fría es una mesa, un platillo, una noche), un experto (Mau Fuentes: un cliente, un error, un número) o un teaser (la escena fría es el misterio y el "título" es la revelación). El guion de voz en off sigue los mismos conectores.

## Criterios de animación: que no parezca editado con IA (obligatorio en TODOS los videos)

Pau los adoptó de una referencia (reel "5 criterios que le debes dar a Claude para que tus videos no parezcan editados con IA", nov 2026). Mandan sobre cualquier animación anterior de esta skill.

1. **No sobreanimar: solo tres animaciones.** `slideLeft`, `slideUp` y `fadeIn` (y su salida). Nada de rebotes (`spring` con rebote), giros, temblores, escalas que se pasan ni elementos que se mecen. Si una animación no es una de las tres, no va.
2. **Ease in + ease out en todo.** Todo arranca y frena suave con la misma curva (`EASE` = bezier 0.42, 0, 0.58, 1), ~0.45 s por entrada o salida. Nunca movimiento lineal ni cortes de golpe en gráficos.
3. **Motion blur siempre.** Mientras algo se mueve lleva desenfoque proporcional a su velocidad; en reposo, cero. Ya viene en `slideLeft`/`slideUp` de `editor-video/src/movimiento.ts`.
4. **Zonas seguras de la plataforma.** Pregunta o confirma para qué red es el video. Nada de texto ni gráficos en la interfaz: Instagram Reels deja libre `x 60–930, y 220–1500` (sin la barra de arriba, los botones de la derecha ni el caption de abajo); TikTok y Shorts en `ZONA_SEGURA`. Revisa cada gráfico con `dentroDeZona()` antes del render.
5. **Identidad.** Usa solo las fuentes, colores y reglas de la marca (su skill) y respeta su lista de "lo que nunca debe hacer".

**En código:** `import {slideLeft, slideUp, fadeIn, EASE, ZONA_SEGURA, dentroDeZona} from '../movimiento';` → `style={slideUp(frame, t0, {salida: hasta})}`. El texto que se escribe letra por letra (con tecla) sigue permitido, porque no es animación de movimiento; cada palabra que aparece puede entrar con `fadeIn`.

**Velocidad (Pau, dic 2026):** las apariciones de 0.45 s se sienten lentas. En textos, tarjetas, burbujas y pendientes usa `POP` (`{dur: 0.2, distancia: 28}` de `movimiento.ts`): rápido como un pop pero sin rebote. Los dibujos (garabato, resaltador, palomita) van en 0.25–0.3 s.

## Catálogo de 10 efectos para que el video no se vea plano (obligatorio pensarlo en TODOS los videos)

Referencia de Pau (reel DfDOvols8DU, nov 2026). Código listo en `editor-video/src/efectos.tsx` (copia en `codigo/` de cada repo de marca). Cada reel nuevo usa **un efecto por sección del guion** (en un reel de 30 s salen 5–8), cada uno donde ilustre lo que se dice y nunca dos a la vez y siempre con los colores/fuentes de la marca:

| # | Efecto | Componente | Cuándo usarlo |
|---|---|---|---|
| 1 | **Rompe el marco**: el video se encoge en una tarjeta y la persona se sale por arriba | `rompeMarco()` + `MarcoTarjeta` | presentar un sistema, un "antes/después", una idea clave |
| 2 | **La cámara atraviesa una palabra** gigante | `Atraviesa` | transición entre secciones (no más de 1 por video) |
| 3 | **Letras de cristal 3D** detrás de la persona | `LetrasCristal` | palabra del CTA, nombre de la serie, número grande |
| 4 | **Órbita**: elementos que giran alrededor y pasan por detrás | `Orbita` (dos capas: `atras` antes de la persona, `frente` después) | listas cortas (3–5 piezas de un sistema) |
| 5 | **Interfaces flotantes** a un lado | `InterfazFlotante` | métricas, notificaciones, resultados |
| 6 | **Muro de titulares** detrás | `MuroTitulares` | reglas, misión, puntos que se acumulan |
| 7 | **Celular con vida** (perfil + feed que se mueve) | `CelularVivo` | hablar de una cuenta, un perfil, una app |
| 8 | **Gráfico que crece** | `GraficoCrece` | números y crecimiento. Solo datos reales; lo que no se sabe va como "?" |
| 9 | **Garabatos vivos** que se dibujan solos | `Garabato` | subrayar, encerrar, tachar o señalar algo que se dice |
| 10 | **Zoom digital** con esquinas de cámara y "×1.3" | `zoomDigital()` + `MarcoCamara` | remate o frase corta ("eso es todo") |

Cómo se combinan con los criterios de animación: las entradas y salidas siguen siendo solo slideLeft / slideUp / fadeIn con `EASE` y motion blur; los movimientos propios del efecto (órbita, scroll del celular, barras, trazos, zoom) también van con `EASE`, lentos y sin rebotes. Todo lo que no sea subtítulo va **detrás de la persona** (capa recortada con `persona.py`) salvo la mitad frontal de la órbita, y dentro de `ZONA_SEGURA`. Los subtítulos siguen palabra por palabra y limpios encima de todo. Antes de exportar, el panel de aprobación lista qué efecto va en cada sección.

## Catálogo 2: 10 efectos "de journal" + emojis

Referencia de Pau (reel DgiSOp3JCCJ, dic 2026). Mismo archivo `src/efectos.tsx`, componentes 11–20. Se combinan con el catálogo 1 bajo la misma regla: **un efecto por sección**, solo si ilustra lo que se dice, con los criterios de animación (nada rebota ni gira: las inclinaciones son fijas) y los colores/fuentes de la marca.

| # | Efecto | Componente | Cuándo usarlo |
|---|---|---|---|
| 11 | **Sticker que aparece** cuando lo nombras | `StickerAparece` (imagen o emoji) | objetos o ideas concretas; detrás de la persona |
| 12 | **Polaroid**: el video dentro de un marco polaroid con pie a mano | `rompeMarco()` + `Polaroid` | un momento personal, un "antes", un recuerdo |
| 13 | **Letra a mano** que se escribe sola | `LetraMano` | una frase íntima o de journal (en la fuente "a mano" de la marca) |
| 14 | **Resaltador** detrás de la palabra mientras se dice | `Resaltador` | la palabra clave de una frase o de un subtítulo |
| 15 | **Notas del celular** que se teclean | `NotaIphone` | ideas, listas rápidas, "apúntalo" |
| 16 | **Chat** de WhatsApp/iMessage que va llegando | `Chat` | conversaciones con clientes, objeciones, preguntas frecuentes |
| 17 | **Moodboard** tipo Pinterest | `Moodboard` | inspiración, estética, referencias |
| 18 | **Portada de revista** detrás de la persona | `PortadaRevista` | presentaciones, "edición especial", resultados |
| 19 | **Planner** con pendientes que se palomean | `Planner` | pasos, procesos, rutinas, la semana de contenido |
| 20 | **Fotos desplegadas** detrás | `FotosDetras` | trabajos, clientes, resultados (solo fotos reales y con permiso) |
| + | **Índice** del video arriba con el punto actual resaltado | `Indice` | listas de varios puntos: ayuda a quedarse y a guardar |

**Emojis (pedido de Pau):** úsalos en textos en pantalla, chats, notas y planners. Máximo uno por frase, al final, y que diga algo (📉 caída, 💸 dinero, ✅/❌ comparar, 📌 guárdalo). Se renderizan con Noto Color Emoji (`EMOJI` en `efectos.tsx`, ponlo al final de la pila de fuentes). En subtítulos palabra por palabra, no.

## Estructura y ritmo (ad de evento)

1. **Apertura (0–4 s)** sobre el chef: letras YAMAMOTO + `Divisor` con emblema + dato clave en `Caps` (p. ej. "3 DE DICIEMBRE · 7:30 PM").
2. **Tarjeta de título en negro** cuando se dice el nombre del evento, al estilo póster: renglón chico ("PRIMER"), título en serif grande ("RONQUEO"), "BY YAMAMOTO", divisor, subtítulo, nombres ("CHEF YUSUKE KOGURE × CHEF RICARDO ARCE") y la fecha en rojo. El título se revela de izquierda a derecha (`clipPath`).
3. **Escenas sobre el chef** con UN gráfico por idea, siempre arriba de la cabeza (y ≈ 230–700):
   - definición tipo diccionario (tarjeta blanca con borde rojo a la izquierda);
   - etiqueta roja + frase en serif con línea roja que se dibuja;
   - número grande en serif + palabra en Caps + puntos que se pintan de rojo uno por uno (tiempos del menú);
   - título en serif + divisor + chips blancos con punto rojo (sakes mexicanos/japoneses);
   - lista de renglones blancos con ícono SVG rojo (noche, música, sorpresas).
4. **Tarjeta clara** para explicar algo visual (silueta de atún con líneas rojas de corte que caen una por una).
5. **Resumen en negro** estilo póster: título, divisor, chefs en rojo, "CENA MARIDAJE DE 7 TIEMPOS", "6 SAKES · MÚSICA EN VIVO", precio grande y "*SERVICIO INCLUIDO".
6. **Invitación** sobre el chef con el botón y **cierre en negro**: letras YAMAMOTO, divisor, "RONQUEO · 3 DE DICIEMBRE · 7:30 PM" y el botón.

- **Botón `Reservar`:** píldora roja con contorno rojo separado (como en el póster), "RESERVAR" en Raleway 700 espaciado y debajo "VÍA WHATSAPP". En la invitación late suave (escala ±3 %).
- **Transición:** cortina roja que corre de izquierda a derecha en 7 cuadros (tipo puerta shoji) cada vez que cambia el tipo de escena (video ↔ tarjeta).
- Todo entra con suavidad: opacidad y desplazamiento de 30 px con easing cúbico en 0.35 s. El emblema también entra con `fadeIn`/`slideUp` con ease (sin rebote, por los criterios de animación). Nada de temblores, flashes ni efectos chillones: es elegante.

## Subtítulos

- Raleway 700, 66 px, blancos con sombra suave, a la altura del pecho (`paddingTop: 1440`).
- Por frase corta (hasta ~16 letras, cortando en la puntuación); las palabras aparecen una por una al decirlas (opacidad y 18 px hacia arriba).
- Palabras clave (ronqueo, Yamamoto, atún, sakes, siete, noche…) en rojo sobre una cajita blanca. Sobre la tarjeta clara van en negro, con la clave en rojo.
- Se ocultan solo en el cierre.

## Sonidos (`editor-video/public/sfx/`, pocos y discretos)

| Momento | Sonido |
|---|---|
| tarjeta de título, número grande, resumen, cierre | `taiko` 0.5–0.75 (tambor japonés grave) |
| título que se revela, líneas de corte, línea roja | `corte` 0.3–0.45 (cuchillo) |
| cambio de escena | `whoosh` 0.25–0.35 |
| algo entra (etiqueta, renglón, chip) | `pop` 0.3 |
| puntos que se pintan, datos del resumen | `tecla` 0.3–0.35 |
| fecha, botón de reservar | `ding` 0.25–0.3 |

`taiko` y `corte` se generan en `scripts/sonidos.sh`. Ojo: ese script regenera **todos** los sonidos y los de ruido cambian cada vez. Si solo necesitas uno nuevo, restaura los demás con `git checkout` para no alterar los aprobados de otros clientes.

## Datos del evento (ronqueo, diciembre 2026)

Primer Ronqueo by Yamamoto · Chef Yusuke Kogure × Chef Ricardo Arce · 3 de diciembre, 7:30 pm · cena maridaje de 7 tiempos · **6 sakes** (el póster dice 4, pero Pau confirmó 6) · música en vivo · $2,400 MXN, servicio incluido (antes era $2,800; Pau lo cambió) · reservar vía WhatsApp. No inventes datos (fecha, precio, cupo): si el chef no los dice y no hay póster, pregúntale a Pau.

## Proceso y aprobación

1. Corte base y transcripción como en `editor-reels`. Corrige los nombres y términos ("del atún", "sakes", "cena maridaje").
2. Revisa cuadros fijos de cada escena antes del render (nada tapa la cara del chef y el texto se lee).
3. Haz un render de vista previa y publica el panel de aprobación (colección nueva por versión). **No exportes el final hasta que Pau apruebe o lo pida.** Lee sus notas con `ArtifactData`.
4. Exporta a `pendientes/` (git las ignora) y mándalo con SendUserFile. Agrega una portada, un caption con los datos del evento y, si es ad de Meta, la recomendación del botón "Enviar mensaje de WhatsApp".

## Lo que Pau rechazó (no repetir)

- Kanjis o texto en japonés.
- Video en blanco y negro.
- Todo en serif.
- El emblema dos veces en la misma pantalla (logo completo + divisor con emblema).
