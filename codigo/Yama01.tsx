// Ad de Yamamoto · primer ronqueo, cena maridaje. Colores: rojo, negro y blanco. Limpio, sencillo y dinámico.
// Estilo del póster oficial: serif clásica en mayúsculas espaciadas, líneas rojas finas con el emblema al centro,
// video del chef a color, botón rojo tipo píldora "RESERVAR · VÍA WHATSAPP".
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/raleway/500.css';
import '@fontsource/raleway/600.css';
import '@fontsource/raleway/700.css';
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import palabras from './yama01-palabras.json';

export const Y = {rojo: '#E11B34', negro: '#0B0B0B', blanco: '#FFFFFF', hueso: '#F4F1EC', gris: '#8C8C8C'};
const SERIF = "'Cormorant Garamond', serif";
const SANS = "'Raleway', sans-serif"; // la misma familia geométrica del logo
const VIDEO = 'yama01-base.mp4';
export const YAMA_VIDEO = 45.34;
export const YAMA_TOTAL = 46.7;

type Modo = 'chef' | 'titulo' | 'atun' | 'resumen' | 'fin';
const S: {t: number; m: Modo; z?: number}[] = [
  {t: 0, m: 'chef', z: 1.0},
  {t: 4.28, m: 'titulo'},
  {t: 7.2, m: 'chef', z: 1.08},
  {t: 9.29, m: 'chef', z: 1.0},
  {t: 11.83, m: 'chef', z: 1.16},
  {t: 14.67, m: 'chef', z: 1.04},
  {t: 17.54, m: 'chef', z: 1.12},
  {t: 20.85, m: 'atun'},
  {t: 23.6, m: 'chef', z: 1.0},
  {t: 26.68, m: 'chef', z: 1.1},
  {t: 28.76, m: 'chef', z: 1.0},
  {t: 30.89, m: 'chef', z: 1.12},
  {t: 33.39, m: 'chef', z: 1.02},
  {t: 35.35, m: 'resumen'},
  {t: 38.75, m: 'chef', z: 1.14},
  {t: 40.13, m: 'chef', z: 1.02},
  {t: 43.22, m: 'chef', z: 1.1},
  {t: YAMA_VIDEO, m: 'fin'},
];
const sceneAt = (t: number) => { let i = 0; S.forEach((s, k) => { if (t >= s.t) i = k; }); return {...S[i], i}; };
const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return {frame: f, fps, t: f / fps}; };
const pop = (frame: number, fps: number, at = 0, damping = 14) => spring({frame: frame - Math.round(at * fps), fps, config: {damping, mass: 0.7}});
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});

// ===================== Video del chef =====================
const Chef: React.FC = () => {
  const {frame, fps, t} = useT();
  const s = sceneAt(t);
  if (s.m !== 'chef') return null;
  const local = frame - Math.round(s.t * fps);
  const prev = s.i > 0 && S[s.i - 1].m === 'chef' ? S[s.i - 1].z ?? 1 : (s.z ?? 1) * 1.06;
  const z = interpolate(local, [0, 6], [prev, s.z ?? 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${z * (1 + local * 0.0005)})`, transformOrigin: '50% 42%', filter: 'saturate(0.85) contrast(1.06)'}}>
        <OffthreadVideo src={staticFile(VIDEO)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* degradado arriba y abajo para que el texto se lea limpio */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,.6) 100%)'}} />
    </AbsoluteFill>
  );
};
// el audio del video sigue sonando aunque haya tarjeta encima
const VozYVideo: React.FC = () => {
  const {fps} = useVideoConfig();
  return <Sequence durationInFrames={Math.round(YAMA_VIDEO * fps)}><Audio src={staticFile(VIDEO)} /></Sequence>;
};

// ===================== Subtítulos: frase corta, palabra por palabra =====================
type W = {t: number; e: number; w: string};
const words = palabras as W[];
const ROJAS = ['ronqueo', 'yamamoto', 'siete', 'atún', 'seis', 'sakes', 'única', 'vivo', 'perder', 'experiencia', 'noche', 'maridaje', 'cena-maridaje'];
// agrupa en líneas de hasta ~16 letras, cortando en la puntuación
const lineas: W[][] = (() => {
  const out: W[][] = []; let cur: W[] = []; let n = 0;
  words.forEach((w) => {
    const len = w.w.length;
    if (cur.length && (n + len > 16)) { out.push(cur); cur = []; n = 0; }
    cur.push(w); n += len + 1;
    if (/[.,]$/.test(w.w)) { out.push(cur); cur = []; n = 0; }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Subs: React.FC = () => {
  const {frame, fps, t} = useT();
  const s = sceneAt(t);
  if (s.m === 'fin') return null;
  const li = lineas.findIndex((l, k) => t >= l[0].t && t < (lineas[k + 1]?.[0].t ?? l[l.length - 1].e + 0.4));
  if (li < 0) return null;
  const l = lineas[li];
  const blanco = s.m === 'atun';
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 1440}}>
      <div style={{display: 'flex', gap: 16, fontFamily: SANS, fontWeight: 700, fontSize: 66, letterSpacing: '-0.02em'}}>
        {l.map((w, k) => {
          const vis = t >= w.t;
          const p = ease(t, w.t, w.t + 0.12);
          const txt = w.w.replace(/[.,]/g, '').replace('cena-maridaje', 'cena maridaje');
          const roja = ROJAS.includes(txt.toLowerCase());
          return (
            <span key={k} style={{opacity: vis ? p : 0, transform: `translateY(${(1 - p) * 18}px)`, display: 'inline-block',
              color: roja ? Y.rojo : blanco ? Y.negro : Y.blanco, textShadow: blanco || roja ? 'none' : '0 2px 14px rgba(0,0,0,.65)',
              ...(roja && !blanco ? {background: Y.blanco, padding: '0 14px 6px', borderRadius: 8} : {})}}>{txt}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ===================== Piezas =====================
// emblema del logo (flor en círculo rojo)
const Sol: React.FC<{size: number; at: number; style?: React.CSSProperties}> = ({size, at, style}) => {
  const {frame, fps} = useT();
  const p = pop(frame, fps, at, 16);
  return <Img src={staticFile('yamamoto/emblema.png')} style={{position: 'absolute', width: size, height: size, transform: `scale(${p})`, ...style}} />;
};
const Linea: React.FC<{w: number; at: number; c?: string; dur?: number; style?: React.CSSProperties}> = ({w, at, c = Y.rojo, dur = 0.35, style}) => {
  const {t} = useT();
  return <div style={{width: w * ease(t, at, at + dur), height: 4, background: c, ...style}} />;
};
const Etiqueta: React.FC<{children: React.ReactNode; c?: string; bg?: string}> = ({children, c = Y.blanco, bg = Y.rojo}) => (
  <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.3em', color: c, background: bg, padding: '10px 18px 10px 24px', textTransform: 'uppercase'}}>{children}</span>
);
// texto en mayúsculas espaciadas, como en el póster
const Caps: React.FC<{children: React.ReactNode; size?: number; c?: string; op?: number; spacing?: string}> = ({children, size = 40, c = Y.blanco, op = 1, spacing = '0.22em'}) => (
  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: size * 0.82, letterSpacing: spacing, marginRight: `-${spacing}`, color: c, opacity: op, textTransform: 'uppercase', textAlign: 'center', textShadow: '0 2px 16px rgba(0,0,0,.55)', whiteSpace: 'nowrap'}}>{children}</div>
);
// línea roja — emblema — línea roja
const Divisor: React.FC<{at: number; w?: number}> = ({at, w = 220}) => {
  const {frame, fps, t} = useT();
  const p = ease(t, at, at + 0.45);
  const e = pop(frame, fps, at, 13);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
      <div style={{width: w, display: 'flex', justifyContent: 'flex-end'}}><div style={{width: w * p, height: 3, background: Y.rojo}} /></div>
      <Img src={staticFile('yamamoto/emblema.png')} style={{width: 74, height: 74, transform: `scale(${e})`}} />
      <div style={{width: w}}><div style={{width: w * p, height: 3, background: Y.rojo}} /></div>
    </div>
  );
};
// botón del póster: píldora roja con contorno + "vía whatsapp"
const Reservar: React.FC = () => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
    <div style={{padding: 7, border: `3px solid ${Y.rojo}`, borderRadius: 999}}>
      <div style={{background: Y.rojo, borderRadius: 999, padding: '22px 76px', fontFamily: SANS, fontWeight: 700, fontSize: 50, letterSpacing: '0.24em', color: Y.blanco}}>RESERVAR</div>
    </div>
    <Caps size={30} op={0.8}>vía whatsapp</Caps>
  </div>
);
const Entra: React.FC<{at: number; children: React.ReactNode; dy?: number; style?: React.CSSProperties}> = ({at, children, dy = 30, style}) => {
  const {t} = useT();
  if (t < at) return null;
  const p = ease(t, at, at + 0.35);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * dy}px)`, ...style}}>{children}</div>;
};

// 0 · etiqueta de evento sobre el chef
const Gancho: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center'}}>
    <div style={{position: 'absolute', top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      <Entra at={0.05}><Img src={staticFile('yamamoto/letras-blanco.png')} style={{width: 480, filter: 'drop-shadow(0 4px 18px rgba(0,0,0,.5))'}} /></Entra>
      <Divisor at={0.35} w={200} />
      <Entra at={0.6}><Caps size={40}>3 de diciembre · 7:30 pm</Caps></Entra>
    </div>
  </AbsoluteFill>
);

// 1 · tarjeta de título (negro)
const Titulo: React.FC = () => {
  const {frame, t} = useT();
  return (
    <AbsoluteFill style={{background: Y.negro, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, transform: `scale(${1 + (frame - 4.28 * 30) * 0.0006})`}}>
        <Entra at={4.46}><Caps size={40}>primer</Caps></Entra>
        <div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 168, lineHeight: 0.95, color: Y.blanco, letterSpacing: '0.04em',
          clipPath: `inset(0 ${100 - 100 * ease(t, 4.87, 5.3)}% 0 0)`}}>RONQUEO</div>
        <Entra at={5.1}><Caps size={36} spacing="0.45em">by yamamoto</Caps></Entra>
        <Divisor at={5.39} w={250} />
        <Entra at={5.39}><Caps size={44}>cena maridaje</Caps></Entra>
        <Entra at={6.0}><Caps size={32} op={0.85}>chef yusuke kogure × chef ricardo arce</Caps></Entra>
        <Entra at={6.55}><Caps size={40} c={Y.rojo}>3 de diciembre · 7:30 pm</Caps></Entra>
      </div>
    </AbsoluteFill>
  );
};

// 2 · definición de ronqueo
const Definicion: React.FC = () => {
  const {t} = useT();
  const p = ease(t, 9.29, 9.7);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 240, background: Y.blanco, padding: '30px 36px', borderLeft: `12px solid ${Y.rojo}`, opacity: p, transform: `translateX(${(1 - p) * -60}px)`,
      boxShadow: '0 20px 50px rgba(0,0,0,.3)'}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 58, color: Y.negro}}>ron·que·o</span>
        <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 28, color: Y.gris, fontStyle: 'italic'}}>sustantivo</span>
      </div>
      <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 36, lineHeight: 1.3, color: Y.negro, marginTop: 8}}>
        El arte de cortar un atún entero frente a los comensales.
      </div>
    </div>
  );
};

// 3 · a nuestra manera
const Manera: React.FC = () => {
  const {t} = useT();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center'}}>
      <Entra at={11.83}><Etiqueta>Solo en Yamamoto</Etiqueta></Entra>
      <Entra at={14.67}><div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 92, color: Y.blanco, marginTop: 26, textShadow: '0 4px 24px rgba(0,0,0,.5)'}}>a nuestra manera</div></Entra>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 8}}><Linea w={420} at={15.0} dur={0.4} /></div>
    </div>
  );
};

// 4 · menú de siete tiempos
const Siete: React.FC = () => {
  const {frame, fps, t} = useT();
  const n = Math.floor(interpolate(t, [17.6, 18.4], [0, 7], clamp));
  const big = pop(frame, fps, 17.54, 12);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <Entra at={17.27}><Etiqueta>Menú degustación</Etiqueta></Entra>
      <div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 10, transform: `scale(${big})`}}>
        <span style={{fontFamily: SERIF, fontWeight: 600, fontSize: 230, color: Y.blanco, lineHeight: 1, textShadow: '0 6px 30px rgba(0,0,0,.45)'}}>7</span>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 52, letterSpacing: '0.25em', color: Y.blanco, textShadow: '0 4px 20px rgba(0,0,0,.5)'}}>TIEMPOS</span>
      </div>
      <div style={{display: 'flex', gap: 22, marginTop: 34}}>
        {Array.from({length: 7}).map((_, k) => (
          <div key={k} style={{width: 34, height: 34, borderRadius: '50%', border: `4px solid ${Y.blanco}`, background: k < n ? Y.rojo : 'transparent', borderColor: k < n ? Y.rojo : Y.blanco,
            transform: `scale(${k < n ? 1 + 0.25 * Math.max(0, 1 - (t - (17.6 + k * 0.115)) * 8) : 1})`}} />
        ))}
      </div>
    </div>
  );
};

// 5 · cortes del atún (tarjeta blanca con silueta y líneas de corte)
const Atun: React.FC = () => {
  const {t} = useT();
  const cortes = [380, 470, 560, 650, 740];
  return (
    <AbsoluteFill style={{background: Y.hueso, alignItems: 'center'}}>
      <Entra at={20.9} style={{position: 'absolute', top: 330}}><Etiqueta>Cortes del atún</Etiqueta></Entra>
      <svg width={1000} height={560} viewBox="0 0 1000 560" style={{position: 'absolute', top: 520}}>
        {/* silueta simple de atún */}
        <g opacity={ease(t, 20.85, 21.2)} transform={`translate(${(1 - ease(t, 20.85, 21.3)) * -80} 0)`}>
          <path d="M120 280 C220 150 520 120 760 210 L880 150 L860 280 L880 410 L760 350 C520 440 220 410 120 280 Z" fill={Y.negro} />
          <path d="M430 160 L520 70 L560 150 Z M470 400 L540 470 L560 395 Z" fill={Y.negro} />
          <circle cx={205} cy={262} r={12} fill={Y.hueso} />
          {cortes.map((x, k) => {
            const a = 21.4 + k * 0.22;
            const p = ease(t, a, a + 0.14);
            return <line key={k} x1={x} y1={140} x2={x} y2={140 + 280 * p} stroke={Y.rojo} strokeWidth={8} strokeLinecap="round" opacity={p > 0 ? 1 : 0} />;
          })}
        </g>
      </svg>
      <Entra at={22.25} style={{position: 'absolute', top: 1130, textAlign: 'center'}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 66, color: Y.negro}}>cada corte, un tiempo</div>
      </Entra>
    </AbsoluteFill>
  );
};

// 6 · seis sakes
const Sakes: React.FC = () => {
  const chip = (txt: string) => (
    <span style={{display: 'inline-flex', alignItems: 'center', gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: Y.negro, background: Y.blanco, padding: '14px 28px', borderRadius: 999}}>
      <span style={{width: 16, height: 16, borderRadius: '50%', background: Y.rojo}} />{txt}
    </span>
  );
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <Entra at={23.64}><Caps size={36} spacing="0.45em">maridaje con</Caps></Entra>
      <Entra at={23.94}><div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 170, lineHeight: 0.95, letterSpacing: '0.06em', color: Y.blanco, textShadow: '0 6px 30px rgba(0,0,0,.5)'}}>6 SAKES</div></Entra>
      <Divisor at={24.5} w={180} />
      <div style={{display: 'flex', gap: 24, marginTop: 14}}>
        <Entra at={26.68} dy={20}>{chip('mexicanos')}</Entra>
        <Entra at={28.14} dy={20}>{chip('japoneses')}</Entra>
      </div>
    </div>
  );
};

// 7 · noche espectacular
const IconoNota = () => <svg width={44} height={44} viewBox="0 0 40 40"><path d="M15 30 V8 L33 4 V26" stroke={Y.rojo} strokeWidth={4} fill="none" /><circle cx={11} cy={30} r={6} fill={Y.rojo} /><circle cx={29} cy={26} r={6} fill={Y.rojo} /></svg>;
const IconoLuna = () => <svg width={44} height={44} viewBox="0 0 40 40"><path d="M27 6 A15 15 0 1 0 34 28 A12 12 0 0 1 27 6 Z" fill={Y.rojo} /></svg>;
const IconoRegalo = () => <svg width={44} height={44} viewBox="0 0 40 40"><rect x={6} y={16} width={28} height={20} fill={Y.rojo} /><rect x={4} y={10} width={32} height={8} fill={Y.rojo} /><rect x={18} y={10} width={4} height={26} fill={Y.blanco} /></svg>;
const Noche: React.FC = () => {
  const item = (at: number, icon: React.ReactNode, txt: string) => (
    <Entra at={at} dy={0} style={{transform: 'none'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, background: Y.blanco, padding: '18px 30px', fontFamily: SANS, fontWeight: 700, fontSize: 44, color: Y.negro, boxShadow: '0 14px 40px rgba(0,0,0,.3)'}}>
        {icon}{txt}
      </div>
    </Entra>
  );
  return (
    <div style={{position: 'absolute', left: 90, top: 250, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start'}}>
      {item(31.73, <IconoLuna />, 'una noche espectacular')}
      {item(32.95, <IconoNota />, 'música en vivo')}
      {item(34.69, <IconoRegalo />, 'y otras sorpresas')}
    </div>
  );
};

// 8 · resumen (negro)
const Resumen: React.FC = () => {
  const {t} = useT();
  const datos: [number, string][] = [[36.45, 'cena maridaje de 7 tiempos'], [36.9, '6 sakes · música en vivo'], [37.35, '$2,800 mxn'], [37.6, '*servicio incluido']];
  return (
    <AbsoluteFill style={{background: Y.negro, alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
        <Entra at={35.53}><Caps size={38}>primer</Caps></Entra>
        <div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 160, lineHeight: 0.95, color: Y.blanco, letterSpacing: '0.04em', clipPath: `inset(0 ${100 - 100 * ease(t, 35.6, 36.0)}% 0 0)`}}>RONQUEO</div>
        <Entra at={35.95}><Caps size={34} spacing="0.45em">by yamamoto</Caps></Entra>
        <Divisor at={36.3} w={230} />
        <Entra at={36.3} dy={16}><Caps size={36} c={Y.rojo}>chef yusuke kogure × chef ricardo arce</Caps></Entra>
        {datos.map(([at, txt], k) => <Entra key={k} at={at} dy={16}><Caps size={k === 2 ? 76 : 42} op={k === 3 ? 0.75 : 1}>{txt}</Caps></Entra>)}
      </div>
    </AbsoluteFill>
  );
};

// 9 · invitación + reserva
const Invitacion: React.FC = () => {
  const {frame, t} = useT();
  const pulso = 1 + 0.03 * Math.sin(frame / 5);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
      <Entra at={38.75}><div style={{fontFamily: SANS, fontWeight: 700, fontSize: 78, color: Y.blanco, textAlign: 'center', lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,.5)'}}>no se lo pueden<br />perder</div></Entra>
      {t >= 40.13 && (
        <Entra at={40.13}>
          <div style={{transform: `scale(${pulso})`}}><Reservar /></div>
        </Entra>
      )}
    </div>
  );
};

// cierre
const Fin: React.FC = () => {
  const {t} = useT();
  return (
    <AbsoluteFill style={{background: Y.negro, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{textAlign: 'center'}}>
        <Img src={staticFile('yamamoto/letras-blanco.png')} style={{width: 700, clipPath: `inset(0 ${100 - 100 * ease(t, YAMA_VIDEO + 0.05, YAMA_VIDEO + 0.5)}% 0 0)`}} />
        <div style={{display: 'flex', justifyContent: 'center', margin: '34px 0 22px'}}><Divisor at={YAMA_VIDEO + 0.3} w={220} /></div>
        <Entra at={YAMA_VIDEO + 0.35} dy={10}><Caps size={40}>ronqueo · 3 de diciembre · 7:30 pm</Caps></Entra>
        <Entra at={YAMA_VIDEO + 0.55} dy={10} style={{marginTop: 44}}><Reservar /></Entra>
      </div>
    </AbsoluteFill>
  );
};

// transición: panel rojo que corre como puerta shoji en cada cambio de tarjeta
const Shoji: React.FC = () => {
  const {frame, fps, t} = useT();
  const s = sceneAt(t);
  const prev = s.i > 0 ? S[s.i - 1] : null;
  if (!prev || prev.m === s.m) return null;
  const local = frame - Math.round(s.t * fps);
  if (local > 7) return null;
  const x = interpolate(local, [0, 7], [0, 1], clamp);
  return <div style={{position: 'absolute', top: 0, bottom: 0, left: `${-40 + 140 * x}%`, width: '40%', background: Y.rojo}} />;
};

// ===================== Sonidos (pocos y limpios) =====================
const SFX: [number, string, number][] = [
  [0.05, 'whoosh', 0.25], [0.3, 'pop', 0.3],
  [4.28, 'whoosh', 0.35], [4.32, 'taiko', 0.75], [4.87, 'corte', 0.45], [5.39, 'pop', 0.3], [6.55, 'ding', 0.25],
  [7.2, 'whoosh', 0.3], [9.29, 'pop', 0.35],
  [11.83, 'pop', 0.3], [14.67, 'pop', 0.3], [15.0, 'corte', 0.35],
  [17.27, 'pop', 0.3], [17.54, 'taiko', 0.55], ...[0, 1, 2, 3, 4, 5, 6].map((k): [number, string, number] => [17.6 + k * 0.115, 'tecla', 0.3]),
  [20.85, 'whoosh', 0.35], ...[0, 1, 2, 3, 4].map((k): [number, string, number] => [21.4 + k * 0.22, 'corte', 0.4]), [22.25, 'pop', 0.3],
  [23.6, 'whoosh', 0.3], [23.94, 'taiko', 0.5], [24.5, 'corte', 0.3],
  [26.68, 'pop', 0.3], [28.14, 'pop', 0.3],
  [31.73, 'pop', 0.3], [32.95, 'pop', 0.3], [34.69, 'pop', 0.3],
  [35.35, 'whoosh', 0.35], [35.4, 'taiko', 0.75], [35.6, 'corte', 0.4], [36.45, 'tecla', 0.35], [36.9, 'tecla', 0.35], [37.35, 'tecla', 0.35],
  [38.75, 'whoosh', 0.3], [40.13, 'ding', 0.3],
  [YAMA_VIDEO, 'whoosh', 0.3], [YAMA_VIDEO + 0.02, 'taiko', 0.7], [YAMA_VIDEO + 0.55, 'ding', 0.3],
];
const Sonidos: React.FC = () => {
  const {fps} = useVideoConfig();
  return <>{SFX.map(([t, s, v], i) => <Sequence key={i} from={Math.round(t * fps)} durationInFrames={2 * fps}><Audio src={staticFile(`sfx/${s}.wav`)} volume={v} /></Sequence>)}</>;
};

const En: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const {t} = useT();
  return t >= a && t < b ? <>{children}</> : null;
};

export const Yama01: React.FC = () => {
  const {t} = useT();
  const m = sceneAt(t).m;
  return (
    <AbsoluteFill style={{background: Y.negro, fontVariantNumeric: 'lining-nums'}}>
      <Chef />
      <En a={0} b={4.28}><Gancho /></En>
      <En a={9.29} b={11.83}><Definicion /></En>
      <En a={11.83} b={15.47}><Manera /></En>
      <En a={17.27} b={20.85}><Siete /></En>
      <En a={23.6} b={30.89}><Sakes /></En>
      <En a={31.73} b={35.35}><Noche /></En>
      <En a={38.75} b={YAMA_VIDEO}><Invitacion /></En>
      {m === 'titulo' && <Titulo />}
      {m === 'atun' && <Atun />}
      {m === 'resumen' && <Resumen />}
      {m === 'fin' && <Fin />}
      <Subs />
      <Shoji />
      <VozYVideo />
      <Sonidos />
    </AbsoluteFill>
  );
};
