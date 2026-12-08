import type React from 'react';
// ============================================================================
// Movimiento compartido para TODOS los reels (Pau, Mau Fuentes, Yamamoto, the formulab).
// Sale de los "5 criterios para que tus videos no parezcan editados con IA"
// (referencia que mandó Pau, nov 2026):
//   1. Nada de sobreanimar: SOLO estas animaciones → slideLeft, slideUp, fadeIn
//      (más su salida). Sin rebotes, sin giros, sin escalas exageradas.
//   2. Ease in + ease out en todo: el movimiento arranca y frena suave (curva de velocidad).
//   3. Motion blur siempre: desenfoque proporcional a la velocidad mientras algo se mueve.
//   4. Zonas seguras de la plataforma: nada donde está la interfaz (ZONA_SEGURA).
//   5. Identidad: fuentes, colores y reglas de cada marca (en su skill).
// ============================================================================
import {Easing, interpolate} from 'remotion';

const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);

// Curva "ease in-out" (arranca y frena suave). Es la única curva que se usa.
export const EASE = Easing.bezier(0.42, 0, 0.58, 1);
export const DURACION = 0.45;
// Pau (dic 2026): las apariciones se sienten lentas → "pop" = aparición rápida (0.2 s, recorrido corto),
// sigue siendo slide/fade con EASE y motion blur, SIN rebote ni escala que se pase. Úsalo como default en textos y tarjetas.
export const POP = {dur: 0.2, distancia: 28}; // s que tarda una entrada o salida

type Opc = {dur?: number; distancia?: number; salida?: number; blur?: number};

// progreso 0→1 con ease in-out; velocidad = cuánto cambia por cuadro (para el motion blur)
const curva = (frame: number, t0: number, dur: number) => {
  const p = (f: number) => EASE(interpolate(f, [fr(t0), fr(t0) + fr(dur)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return {p: p(frame), v: Math.abs(p(frame + 1) - p(frame))};
};

// estilo de entrada (y salida opcional) para una de las 3 animaciones permitidas
const mover = (frame: number, t0: number, eje: 'x' | 'y' | null, o: Opc = {}): React.CSSProperties => {
  const dur = o.dur ?? DURACION, dist = o.distancia ?? 90, blurMax = o.blur ?? 14;
  const ent = curva(frame, t0, dur);
  let p = ent.p, v = ent.v;
  if (o.salida !== undefined && frame >= fr(o.salida - dur)) {
    const sal = curva(frame, o.salida - dur, dur);
    p = 1 - sal.p; v = sal.v;
  }
  const d = (1 - p) * dist;
  // motion blur: proporcional a la velocidad (en reposo = 0)
  const blur = eje ? Math.min(blurMax, v * dist * 1.6) : 0;
  const transform = eje === 'x' ? `translateX(${d}px)` : eje === 'y' ? `translateY(${d}px)` : undefined;
  return {opacity: p, transform, filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined};
};

export const slideLeft = (frame: number, t0: number, o?: Opc) => mover(frame, t0, 'x', o); // entra desde la derecha hacia la izquierda
export const slideUp = (frame: number, t0: number, o?: Opc) => mover(frame, t0, 'y', o); // entra desde abajo hacia arriba
export const fadeIn = (frame: number, t0: number, o?: Opc) => mover(frame, t0, null, o);

// Zonas seguras (px en 1080×1920). Nada de texto ni gráficos importantes fuera de la caja.
export const ZONA_SEGURA = {
  instagram: {arriba: 220, abajo: 420, izquierda: 60, derecha: 150}, // Reels: barra superior, caption/usuario abajo, botones a la derecha
  tiktok: {arriba: 160, abajo: 480, izquierda: 60, derecha: 170},
  youtube: {arriba: 200, abajo: 400, izquierda: 60, derecha: 170}, // Shorts
} as const;
export type Plataforma = keyof typeof ZONA_SEGURA;

// caja útil (para posicionar) y verificación rápida en desarrollo
export const cajaSegura = (pl: Plataforma = 'instagram') => {
  const z = ZONA_SEGURA[pl];
  return {x0: z.izquierda, y0: z.arriba, x1: 1080 - z.derecha, y1: 1920 - z.abajo};
};
export const dentroDeZona = (x: number, y: number, w: number, h: number, pl: Plataforma = 'instagram') => {
  const c = cajaSegura(pl);
  return x >= c.x0 && y >= c.y0 && x + w <= c.x1 && y + h <= c.y1;
};
