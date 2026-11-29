// ============================================================================
// Catálogo de 10 efectos para que un video no se vea plano (referencia de Pau, nov 2026:
// "Si tus videos se ven planos, pídele a Claude estos 10 efectos").
// Cada efecto es una pieza reutilizable; los colores y letras vienen de la marca (props).
// Reglas (ver CLAUDE.md y skills):
//   - Máximo UN efecto por sección del guion y solo si ilustra lo que se dice.
//   - Las entradas/salidas siguen los criterios: slideLeft / slideUp / fadeIn con EASE y motion blur.
//   - Lo que va "detrás de la persona" se pinta ANTES de la capa recortada (persona.py) y
//     lo que va al frente, después. La órbita se parte en dos (atrás / frente).
//   - Todo dentro de la zona segura de la plataforma (movimiento.ts → ZONA_SEGURA).
//
//  1 RompeMarco      la persona se sale del cuadro (el video se encoge en una tarjeta, ella no)
//  2 Atraviesa       la cámara atraviesa una palabra gigante (transición)
//  3 LetrasCristal   tipografía de cristal 3D detrás de la persona
//  4 Orbita          elementos que giran alrededor de la persona (pasan por detrás)
//  5 InterfazFlotante tarjetas de interfaz flotando a un lado
//  6 MuroTitulares   titulares pegados en la pared, detrás
//  7 CelularVivo     pantalla de celular con perfil y feed que se mueve
//  8 GraficoCrece    barras que crecen con los datos (solo datos reales o "?")
//  9 Garabato        trazos a mano que se dibujan solos alrededor
// 10 ZoomDigital     acercamiento con esquinas de cámara y "×1.3"
// ============================================================================
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, fadeIn, slideLeft, slideUp} from './movimiento';

const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
// progreso con ease (0→1) entre t0 y t0+dur
export const prog = (frame: number, t0: number, dur = 0.45) => EASE(interpolate(frame, [fr(t0), fr(t0) + fr(dur)], [0, 1], cl));

export type Paleta = {fondo: string; tinta: string; acento: string; acento2: string; papel: string; letra: string; mano?: string};

// ---------------------------------------------------------------- 1 · Rompe el marco
// El video se encoge (escala) y se recorta a una tarjeta; la persona se encoge igual pero solo se
// recorta a los lados y abajo, así la cabeza sale por arriba del borde. Los recortes van en
// coordenadas de pantalla: ponlos en un contenedor SIN transformación y la escala en uno interior.
//   <AbsoluteFill style={{clipPath: rm.clipVideo}}><AbsoluteFill style={{transform: `scale(${rm.escala})`, transformOrigin: rm.origen}}> video </AbsoluteFill></AbsoluteFill>
//   ...igual con la persona y rm.clipPersona. <MarcoTarjeta> pinta el fondo (antes del video) y el borde (después).
export type Caja = {x: number; y: number; w: number; h: number};
export const rompeMarco = (frame: number, t0: number, hasta: number, caja: Caja = {x: 140, y: 990, w: 760, h: 500}, escala = 0.8) => {
  const p = prog(frame, t0, 0.6) * (1 - prog(frame, hasta - 0.6, 0.6));
  const r = (1080 - caja.x - caja.w) * p, ab = (1920 - caja.y - caja.h) * p, iz = caja.x * p, ar = caja.y * p;
  return {
    p, caja, escala: 1 - (1 - escala) * p, origen: '50% 45%',
    clipVideo: p > 0.001 ? `inset(${ar}px ${r}px ${ab}px ${iz}px round ${28 * p}px)` : undefined,
    clipPersona: p > 0.001 ? `inset(0px ${r}px ${ab}px ${iz}px)` : undefined,
  };
};
export const MarcoTarjeta: React.FC<{p: number; caja: Caja; color: string; fondo: string; parte: 'fondo' | 'borde'}> = ({p, caja, color, fondo, parte}) => p < 0.01 ? null : parte === 'fondo'
  ? <AbsoluteFill style={{background: fondo}} /> // opaco: el recorte ya hace la transición (si no, se asoma el fondo oscuro)
  : <div style={{position: 'absolute', left: caja.x - 8, top: caja.y - 8, width: caja.w + 16, height: caja.h + 16, borderRadius: 34, border: `8px solid ${color}`, opacity: p}} />;

// ---------------------------------------------------------------- 2 · La cámara atraviesa una palabra
export const Atraviesa: React.FC<{t: number; palabra: string; color: string; font: string; dur?: number}> = ({t, palabra, color, font, dur = 0.7}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(t + dur)) return null;
  const p = prog(frame, t, dur);
  const esc = interpolate(p, [0, 1], [0.6, 14]);
  const blur = Math.min(18, Math.abs(prog(frame + 1, t, dur) - p) * 160);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: interpolate(p, [0, 0.15, 0.8, 1], [0, 1, 1, 0])}}>
      <span style={{fontFamily: font, fontWeight: 800, fontSize: 220, letterSpacing: -8, color, transform: `scale(${esc})`, filter: `blur(${blur}px)`, whiteSpace: 'nowrap'}}>{palabra}</span>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3 · Letras de cristal 3D (detrás)
// relleno: color sólido para que se lea fuerte (por defecto, vidrio translúcido); fondo3d: color de la profundidad
export const LetrasCristal: React.FC<{t: number; hasta: number; texto: string; y: number; font: string; borde: string; brillo: string; tam?: number; relleno?: string; fondo3d?: string}> = ({t, hasta, texto, y, font, borde, brillo, tam = 260, relleno, fondo3d}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const capa = (dx: number, dy: number, op: number, frente = false) => (
    <span style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', transform: `translate(${dx}px, ${dy}px)`, fontFamily: font, fontWeight: 800, fontSize: tam, letterSpacing: -6,
      color: relleno ? (frente ? relleno : fondo3d ?? borde) : 'rgba(255,255,255,0.10)', WebkitTextStroke: `3px ${relleno && !frente ? fondo3d ?? borde : borde}`, opacity: op}}>{texto}</span>
  );
  return (
    <div style={{position: 'absolute', top: y, left: 0, right: 0, height: tam * 1.1, ...slideUp(frame, t, {salida: hasta, distancia: 60})}}>
      {relleno ? <>{capa(16, 16, 1)}{capa(11, 11, 1)}{capa(6, 6, 1)}</> : <>{capa(14, 14, 0.35)}{capa(7, 7, 0.6)}</>}{capa(0, 0, 1, true)}
      <span style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: font, fontWeight: 800, fontSize: tam, letterSpacing: -6, color: 'transparent', WebkitTextStroke: `1.5px ${brillo}`, transform: 'translate(-3px,-3px)'}}>{texto}</span>
    </div>
  );
};

// ---------------------------------------------------------------- 4 · Órbita (se parte en atrás / frente)
export type ItemOrbita = {texto: string; fondo: string; color: string; t?: number}; // t: cuándo aparece (si se nombra al hablar)
export const Orbita: React.FC<{t: number; hasta: number; items: ItemOrbita[]; cx: number; cy: number; rx: number; ry: number; capa: 'atras' | 'frente'; font: string; vueltas?: number}> = ({t, hasta, items, cx, cy, rx, ry, capa, font, vueltas = 0.5}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const avance = EASE(interpolate(frame, [fr(t), fr(hasta)], [0, 1], cl)) * vueltas * 2 * Math.PI;
  const op = fadeIn(frame, t, {salida: hasta}).opacity as number;
  return (
    <>
      {items.map((it, i) => {
        const a = avance + (i / items.length) * 2 * Math.PI;
        const frente = Math.sin(a) > 0;
        if ((capa === 'frente') !== frente) return null;
        const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
        const esc = 0.82 + 0.18 * (Math.sin(a) + 1) / 2;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${esc})`, opacity: op * (frente ? 1 : 0.75) * (it.t !== undefined ? (fadeIn(frame, it.t).opacity as number) : 1), background: it.fondo, color: it.color,
            fontFamily: font, fontWeight: 800, fontSize: 40, letterSpacing: -1, padding: '10px 22px 14px', borderRadius: 40, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,.22)'}}>{it.texto}</div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- 5 · Interfaz flotante
export const InterfazFlotante: React.FC<{t: number; hasta: number; x: number; y: number; w?: number; desde?: 'izq' | 'abajo'; fondo: string; children: React.ReactNode}> = ({t, hasta, x, y, w = 360, desde = 'abajo', fondo, children}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const mov = desde === 'izq' ? slideLeft(frame, t, {salida: hasta, distancia: 70}) : slideUp(frame, t, {salida: hasta, distancia: 70});
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...mov}}>
      <div style={{background: fondo, borderRadius: 26, padding: '20px 24px', boxShadow: '0 16px 40px rgba(0,0,0,.25)'}}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- 6 · Muro de titulares (detrás)
export type Titular = {t: number; texto: string; x: number; y: number; r: number};
export const MuroTitulares: React.FC<{hasta: number; titulares: Titular[]; papel: string; tinta: string; cinta: string; font: string}> = ({hasta, titulares, papel, tinta, cinta, font}) => {
  const frame = useCurrentFrame();
  return (
    <>
      {titulares.map((ti, i) => frame < fr(ti.t) || frame > fr(hasta) ? null : (
        <div key={i} style={{position: 'absolute', left: ti.x, top: ti.y, ...fadeIn(frame, ti.t, {salida: hasta})}}>
          <div style={{transform: `rotate(${ti.r}deg)`, background: papel, padding: '22px 26px 26px', width: 300, boxShadow: '0 10px 22px rgba(0,0,0,.18)', position: 'relative'}}>
            <div style={{position: 'absolute', top: -14, left: 110, width: 80, height: 28, background: cinta, opacity: 0.85, transform: 'rotate(-4deg)'}} />
            <span style={{fontFamily: font, fontWeight: 800, fontSize: 40, lineHeight: 1.05, letterSpacing: -1.5, color: tinta}}>{ti.texto}</span>
          </div>
        </div>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- 7 · Celular con vida
export const CelularVivo: React.FC<{t: number; hasta: number; x: number; y: number; usuario: string; seguidores: string; publicaciones: string; colores: string[]; marco: string; pantalla: string; tinta: string; acento: string; font: string; escala?: number}> =
({t, hasta, x, y, usuario, seguidores, publicaciones, colores, marco, pantalla, tinta, acento, font, escala = 1}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const scroll = EASE(interpolate(frame, [fr(t) + 12, fr(hasta)], [0, 1], cl)) * 70;
  const W = 330, H = 660;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `scale(${escala})`, transformOrigin: 'left top', ...slideUp(frame, t, {salida: hasta, distancia: 120})}}>
      <div style={{width: W, height: H, borderRadius: 54, background: marco, padding: 14, boxShadow: '0 24px 60px rgba(0,0,0,.35)'}}>
        <div style={{width: '100%', height: '100%', borderRadius: 42, background: pantalla, overflow: 'hidden', position: 'relative'}}>
          <div style={{position: 'absolute', top: 14, left: '50%', marginLeft: -50, width: 100, height: 26, borderRadius: 14, background: marco}} />
          <div style={{transform: `translateY(${-scroll}px)`, padding: '58px 20px 0'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div style={{width: 74, height: 74, borderRadius: '50%', background: acento, border: `4px solid ${pantalla}`, boxShadow: `0 0 0 3px ${acento}`}} />
              <div style={{display: 'flex', gap: 14, fontFamily: font, color: tinta, textAlign: 'center'}}>
                <div><div style={{fontWeight: 800, fontSize: 24}}>{publicaciones}</div><div style={{fontSize: 14}}>posts</div></div>
                <div><div style={{fontWeight: 800, fontSize: 24}}>{seguidores}</div><div style={{fontSize: 14}}>seguidores</div></div>
              </div>
            </div>
            <div style={{fontFamily: font, fontWeight: 800, fontSize: 22, color: tinta, margin: '12px 0 14px'}}>{usuario}</div>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4}}>
              {Array.from({length: 15}).map((_, i) => <div key={i} style={{aspectRatio: '3 / 4', background: colores[i % colores.length], borderRadius: 4}} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- 8 · Gráfico que crece (solo datos reales; "?" si aún no hay)
export type Barra = {etiqueta: string; valor: number | null; texto?: string};
export const GraficoCrece: React.FC<{t: number; hasta: number; x: number; y: number; barras: Barra[]; titulo: string; fondo: string; tinta: string; color: string; vacio: string; font: string}> = ({t, hasta, x, y, barras, titulo, fondo, tinta, color, vacio, font}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const max = Math.max(1, ...barras.map((b) => b.valor ?? 0));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 420, ...slideUp(frame, t, {salida: hasta, distancia: 80})}}>
      <div style={{background: fondo, borderRadius: 26, padding: '22px 24px', boxShadow: '0 16px 40px rgba(0,0,0,.25)'}}>
        <div style={{fontFamily: font, fontWeight: 700, fontSize: 22, letterSpacing: 2, color: tinta, opacity: 0.7, marginBottom: 14}}>{titulo}</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 260}}>
          {barras.map((b, i) => {
            const g = prog(frame, t + 0.3 + i * 0.25, 0.6);
            const h = b.valor === null ? 60 : 30 + 160 * (b.valor / max);
            return (
              <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
                <span style={{fontFamily: font, fontWeight: 800, fontSize: 26, color: tinta, opacity: g}}>{b.texto ?? (b.valor ?? '?')}</span>
                <div style={{width: '100%', height: h * g, borderRadius: 8, background: b.valor === null ? 'transparent' : color, border: b.valor === null ? `3px dashed ${vacio}` : 'none'}} />
                <span style={{fontFamily: font, fontSize: 18, color: tinta, opacity: 0.7}}>{b.etiqueta}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- 9 · Garabato que se dibuja solo
export const Garabato: React.FC<{t: number; hasta: number; d: string; color: string; ancho?: number; dur?: number; caja?: {x: number; y: number; w: number; h: number}}> = ({t, hasta, d, color, ancho = 7, dur = 0.5, caja = {x: 0, y: 0, w: 1080, h: 1920}}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const p = prog(frame, t, dur);
  return (
    <svg width={caja.w} height={caja.h} viewBox={`0 0 ${caja.w} ${caja.h}`} style={{position: 'absolute', left: caja.x, top: caja.y, overflow: 'visible', opacity: fadeIn(frame, t, {salida: hasta, dur: 0.2}).opacity as number}}>
      <path d={d} stroke={color} strokeWidth={ancho} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------------------------------------------------------------- 10 · Zoom digital (esquinas de cámara + factor)
// Devuelve el factor de zoom (con ease) para aplicarlo al video y a la persona; <MarcoCamara> dibuja las esquinas.
export const zoomDigital = (frame: number, t0: number, hasta: number, factor = 1.3) => {
  const p = prog(frame, t0, 0.4) * (1 - prog(frame, hasta - 0.3, 0.3));
  return {p, z: 1 + (factor - 1) * p, factor};
};
export const MarcoCamara: React.FC<{p: number; factor: number; color: string; font: string}> = ({p, factor, color, font}) => {
  if (p < 0.02) return null;
  const esq = (st: React.CSSProperties) => <div style={{position: 'absolute', width: 80, height: 80, borderColor: color, borderStyle: 'solid', borderWidth: 0, ...st}} />;
  return (
    <AbsoluteFill style={{opacity: p}}>
      {esq({left: 80, top: 240, borderLeftWidth: 6, borderTopWidth: 6})}
      {esq({right: 170, top: 240, borderRightWidth: 6, borderTopWidth: 6})}
      {esq({left: 80, bottom: 440, borderLeftWidth: 6, borderBottomWidth: 6})}
      {esq({right: 170, bottom: 440, borderRightWidth: 6, borderBottomWidth: 6})}
      <div style={{position: 'absolute', right: 190, top: 260, fontFamily: font, fontWeight: 800, fontSize: 40, color, textShadow: '0 2px 10px rgba(0,0,0,.4)'}}>×{(1 + (factor - 1) * p).toFixed(1)}</div>
    </AbsoluteFill>
  );
};
