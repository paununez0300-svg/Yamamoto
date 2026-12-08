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

// ============================================================================
// Catálogo 2 (referencia de Pau, dic 2026, reel DgiSOp3JCCJ): 10 efectos "de journal" + emojis.
// Mismas reglas: entradas con slideUp/slideLeft/fadeIn + EASE + motion blur; nada rebota ni gira
// (las inclinaciones son fijas, no animadas); detrás de la persona salvo resaltador, notas y chat.
// 11 StickerAparece  sticker/emoji que aparece cuando se nombra (fadeIn + slideUp corto)
// 12 Polaroid        el video (o una foto) dentro de un marco polaroid con pie a mano
// 13 LetraMano       texto en Caveat que "se escribe solo" (se destapa de izquierda a derecha con ease)
// 14 Resaltador      marca de resaltador que se pinta detrás de una palabra mientras se dice
// 15 NotaIphone      nota del celular donde el texto se va tecleando
// 16 Chat            burbujas de WhatsApp/iMessage que van llegando
// 17 Moodboard       tablero tipo Pinterest de fotos/colores
// 18 PortadaRevista  cabecera de revista gigante detrás de la persona + titulares
// 19 Planner         agenda con pendientes que se van palomeando
// 20 FotosDetras     fotos desplegadas detrás de la persona
// +  Indice          lista de los puntos del video arriba, con el actual resaltado
// Emojis: Noto Color Emoji; 1 por frase como máximo, al final, y que diga algo (no de relleno).
// ============================================================================
export const EMOJI = "'Noto Color Emoji', 'Apple Color Emoji'";

export const StickerAparece: React.FC<{t: number; hasta: number; x: number; y: number; tam?: number; emoji?: string; src?: string; r?: number}> = ({t, hasta, x, y, tam = 120, emoji, src, r = 0}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, ...slideUp(frame, t, {salida: hasta, distancia: 30, dur: 0.35})}}>
      <div style={{transform: `rotate(${r}deg)`, fontFamily: EMOJI, fontSize: tam, lineHeight: 1}}>{src ? <img src={src} style={{width: tam}} /> : emoji}</div>
    </div>
  );
};

// marco de polaroid alrededor de una caja (para el video: escala el video a la caja con rompeMarco y pinta esto encima)
export const Polaroid: React.FC<{p: number; caja: Caja; pie?: string; font: string; tinta: string; r?: number}> = ({p, caja, pie, font, tinta, r = 0}) => p < 0.01 ? null : (
  <div style={{position: 'absolute', left: caja.x - 26, top: caja.y - 26, width: caja.w + 52, height: caja.h + 150, background: '#fbfaf7', boxShadow: '0 22px 50px rgba(0,0,0,.3)', transform: `rotate(${r}deg)`, opacity: p,
    clipPath: `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,26px 26px,26px ${caja.h + 26}px,${caja.w + 26}px ${caja.h + 26}px,${caja.w + 26}px 26px,26px 26px)`}}>
    {pie && <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: font, fontWeight: 700, fontSize: 64, color: tinta}}>{pie}</div>}
  </div>
);

export const LetraMano: React.FC<{t: number; hasta: number; x: number; y: number; w?: number; texto: React.ReactNode; font: string; color: string; tam?: number; dur?: number; centro?: boolean}> = ({t, hasta, x, y, w = 840, texto, font, color, tam = 72, dur = 0.9, centro = true}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const p = prog(frame, t, dur);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: centro ? 'center' : 'left', fontFamily: font, fontWeight: 700, fontSize: tam, lineHeight: 1.05, color,
      clipPath: `inset(-20% ${100 - p * 100}% -20% -2%)`, opacity: 1 - (fadeIn(frame, hasta - 0.35, {dur: 0.35}).opacity as number)}}>{texto}</div>
  );
};

// envuelve una palabra: el resaltador se pinta de izquierda a derecha detrás de ella
export const Resaltador: React.FC<{t: number; color: string; dur?: number; children: React.ReactNode}> = ({t, color, dur = 0.45, children}) => {
  const frame = useCurrentFrame();
  const p = prog(frame, t, dur);
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{position: 'absolute', left: '-4%', right: '-4%', top: '38%', bottom: '2%', background: color, borderRadius: 6, transform: `scaleX(${p}) rotate(-1deg)`, transformOrigin: 'left center', zIndex: 0}} />
      <span style={{position: 'relative', zIndex: 1}}>{children}</span>
    </span>
  );
};

// nota del celular que se teclea (cps: caracteres por segundo)
export const NotaIphone: React.FC<{t: number; hasta: number; x: number; y: number; w?: number; titulo?: string; lineas: string[]; font: string; acento: string; cps?: number}> = ({t, hasta, x, y, w = 560, titulo = 'Notas', lineas, font, acento, cps = 22}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const total = Math.max(0, Math.floor((frame - fr(t + 0.35)) / FPS * cps));
  let quedan = total;
  const vis = lineas.map((l) => { const s = l.slice(0, Math.max(0, quedan)); quedan -= l.length; return s; });
  const cursor = Math.floor(frame / 15) % 2 === 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...slideUp(frame, t, {salida: hasta, distancia: 60})}}>
      <div style={{background: '#fff', borderRadius: 26, padding: '22px 28px 28px', boxShadow: '0 18px 44px rgba(0,0,0,.22)', fontFamily: font}}>
        <div style={{display: 'flex', justifyContent: 'space-between', color: acento, fontSize: 24, fontWeight: 700, marginBottom: 14}}><span>‹ {titulo}</span><span>OK</span></div>
        {vis.map((l, i) => (l || i === 0) && <div key={i} style={{fontSize: i === 0 ? 40 : 32, fontWeight: i === 0 ? 800 : 500, color: '#19191E', lineHeight: 1.25, minHeight: i === 0 ? 50 : 0, fontFamily: `${font}, ${EMOJI}`}}>{l}{cursor && l.length > 0 && l.length < lineas[i].length ? '|' : ''}</div>)}
      </div>
    </div>
  );
};

export type Burbuja = {t: number; texto: string; mia?: boolean};
export const Chat: React.FC<{hasta: number; x: number; y: number; w?: number; burbujas: Burbuja[]; font: string; colorMia: string; colorOtra: string; tintaMia: string; tintaOtra: string; nombre?: string}> = ({hasta, x, y, w = 820, burbujas, font, colorMia, colorOtra, tintaMia, tintaOtra, nombre}) => {
  const frame = useCurrentFrame();
  if (frame > fr(hasta) || frame < fr(burbujas[0]?.t ?? 0)) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 14, fontFamily: `${font}, ${EMOJI}`, ...fadeIn(frame, burbujas[0].t, {salida: hasta})}}>
      {nombre && <div style={{textAlign: 'center', fontSize: 26, fontWeight: 700, color: '#8a8790', marginBottom: 6}}>{nombre}</div>}
      {burbujas.map((b, i) => frame < fr(b.t) ? null : (
        <div key={i} style={{alignSelf: b.mia ? 'flex-end' : 'flex-start', maxWidth: '78%', ...slideUp(frame, b.t, {distancia: 40, dur: 0.35})}}>
          <div style={{background: b.mia ? colorMia : colorOtra, color: b.mia ? tintaMia : tintaOtra, fontSize: 36, fontWeight: 600, lineHeight: 1.25, padding: '16px 24px', borderRadius: 30,
            borderBottomRightRadius: b.mia ? 8 : 30, borderBottomLeftRadius: b.mia ? 30 : 8, boxShadow: '0 6px 16px rgba(0,0,0,.12)'}}>{b.texto}</div>
        </div>
      ))}
    </div>
  );
};

export const Moodboard: React.FC<{t: number; hasta: number; x: number; y: number; w?: number; piezas: {src?: string; color?: string; h: number}[]; busqueda?: string; font: string}> = ({t, hasta, x, y, w = 840, piezas, busqueda, font}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const cols: typeof piezas[] = [[], [], []];
  piezas.forEach((p, i) => cols[i % 3].push(p));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...fadeIn(frame, t, {salida: hasta})}}>
      {busqueda && <div style={{background: '#efedf0', borderRadius: 40, padding: '14px 26px', fontFamily: font, fontSize: 28, color: '#55525a', marginBottom: 16}}>🔍 {busqueda}</div>}
      <div style={{display: 'flex', gap: 12}}>
        {cols.map((c, ci) => <div key={ci} style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 12}}>
          {c.map((p, k) => { const tt = t + 0.2 + (k * 3 + ci) * 0.12; return frame < fr(tt) ? null : (
            <div key={k} style={{height: p.h, borderRadius: 18, overflow: 'hidden', background: p.color ?? '#ddd', ...slideUp(frame, tt, {distancia: 40, dur: 0.4})}}>{p.src && <img src={p.src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}</div>
          ); })}
        </div>)}
      </div>
    </div>
  );
};

// cabecera de revista (va DETRÁS de la persona) + titulares al frente
export const PortadaRevista: React.FC<{t: number; hasta: number; cabecera: string; edicion?: string; titulares?: string[]; serif: string; font: string; color: string}> = ({t, hasta, cabecera, edicion, titulares = [], serif, font, color}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  return (
    <AbsoluteFill style={{...fadeIn(frame, t, {salida: hasta})}}>
      {edicion && <div style={{position: 'absolute', top: 240, left: 0, right: 0, textAlign: 'center', fontFamily: font, fontSize: 22, letterSpacing: 6, color}}>{edicion}</div>}
      <div style={{position: 'absolute', top: 270, left: 0, right: 0, textAlign: 'center', fontFamily: serif, fontSize: 250, lineHeight: 1, letterSpacing: -4, color, ...slideUp(frame, t, {distancia: 50})}}>{cabecera}</div>
      {titulares.map((ti, i) => <div key={i} style={{position: 'absolute', left: 80, top: 1080 + i * 90, width: 420, fontFamily: font, fontWeight: 800, fontSize: 44, lineHeight: 1, color, ...slideLeft(frame, t + 0.4 + i * 0.3, {distancia: 50})}}>{ti}</div>)}
    </AbsoluteFill>
  );
};

export type Pendiente = {texto: string; t: number; hecho?: number};
export const Planner: React.FC<{t: number; hasta: number; x: number; y: number; w?: number; titulo: string; pendientes: Pendiente[]; font: string; mano: string; tinta: string; marca: string; papel?: string}> = ({t, hasta, x, y, w = 620, titulo, pendientes, font, mano, tinta, marca, papel = '#fffdf6'}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...slideUp(frame, t, {salida: hasta, distancia: 70})}}>
      <div style={{background: papel, borderRadius: 10, padding: '28px 34px 30px', boxShadow: '0 18px 44px rgba(0,0,0,.22)', transform: 'rotate(-1.5deg)', backgroundImage: 'repeating-linear-gradient(transparent 0 58px, #e8e2d8 58px 60px)'}}>
        <div style={{fontFamily: mano, fontWeight: 700, fontSize: 60, color: tinta, marginBottom: 6}}>{titulo}</div>
        {pendientes.map((p, i) => {
          if (frame < fr(p.t)) return null;
          const h = p.hecho !== undefined ? prog(frame, p.hecho, 0.35) : 0;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: 60, ...fadeIn(frame, p.t, {dur: 0.3})}}>
              <span style={{flex: 'none', width: 34, height: 34, border: `3px solid ${tinta}`, borderRadius: 6, position: 'relative'}}>
                <svg width="44" height="40" viewBox="0 0 44 40" style={{position: 'absolute', left: -2, top: -10, overflow: 'visible'}}><path d="M4 22 L16 34 L42 2" stroke={marca} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - h} /></svg>
              </span>
              <span style={{fontFamily: `${font}, ${EMOJI}`, fontWeight: 700, fontSize: 36, color: tinta, opacity: 1 - 0.45 * h, textDecoration: h > 0.95 ? 'line-through' : 'none', textDecorationColor: marca, textDecorationThickness: 3}}>{p.texto}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export type Foto = {src?: string; color?: string; x: number; y: number; w: number; h: number; r: number; t: number};
export const FotosDetras: React.FC<{hasta: number; fotos: Foto[]}> = ({hasta, fotos}) => {
  const frame = useCurrentFrame();
  return (
    <>{fotos.map((ft, i) => frame < fr(ft.t) || frame > fr(hasta) ? null : (
      <div key={i} style={{position: 'absolute', left: ft.x, top: ft.y, ...slideUp(frame, ft.t, {salida: hasta, distancia: 50})}}>
        <div style={{width: ft.w, height: ft.h, background: '#fff', padding: 10, transform: `rotate(${ft.r}deg)`, boxShadow: '0 12px 28px rgba(0,0,0,.25)'}}>
          <div style={{width: '100%', height: '100%', background: ft.color ?? '#ccc', overflow: 'hidden'}}>{ft.src && <img src={ft.src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}</div>
        </div>
      </div>
    ))}</>
  );
};

// índice del video arriba a la izquierda, con el punto actual resaltado
export const Indice: React.FC<{t: number; hasta: number; x?: number; y?: number; puntos: {texto: string; desde: number}[]; font: string; fondo: string; tinta: string; acento: string}> = ({t, hasta, x = 80, y = 240, puntos, font, fondo, tinta, acento}) => {
  const frame = useCurrentFrame();
  if (frame < fr(t) || frame > fr(hasta)) return null;
  const seg = frame / FPS;
  let actual = -1;
  puntos.forEach((p, i) => { if (seg >= p.desde) actual = i; });
  return (
    <div style={{position: 'absolute', left: x, top: y, background: fondo, borderRadius: 18, padding: '14px 20px', fontFamily: `${font}, ${EMOJI}`, ...fadeIn(frame, t, {salida: hasta})}}>
      {puntos.map((p, i) => <div key={i} style={{fontSize: 24, fontWeight: i === actual ? 800 : 600, lineHeight: 1.45, color: i === actual ? acento : tinta, opacity: i < actual ? 0.55 : 1, textDecoration: i < actual ? 'line-through' : 'none'}}>{i === actual ? '▸ ' : ''}{p.texto}</div>)}
    </div>
  );
};
