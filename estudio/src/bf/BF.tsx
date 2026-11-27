import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Identidade própria (não usa cores/fontes/logos da F1 nem de equipes)
export const K = {bg: '#0b0b0d', bg2: '#1c1a14', lime: '#ffd60a', cyan: '#ff3b30', ink: '#fffaf0', mute: '#8c8678'};

const fonts = `
@font-face { font-family: "Anton"; src: url("${staticFile('Anton.ttf')}"); }
@font-face { font-family: "Inter"; font-weight: 600; src: url("${staticFile('Inter-SemiBold.otf')}"); }
@font-face { font-family: "Inter"; font-weight: 800; src: url("${staticFile('Inter-ExtraBold.otf')}"); }
@font-face { font-family: "Inter"; font-weight: 900; src: url("${staticFile('Inter-Black.otf')}"); }`;

const fmt = (n: number, d: number) => n.toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});

export const Track: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 35%, ${K.bg2} 0%, ${K.bg} 70%)`}} />
      {/* quadriculado (domínio público), correndo devagar */}
      <AbsoluteFill style={{
        opacity: 0.07,
        backgroundImage: 'repeating-linear-gradient(135deg, #ffd60a 0 40px, transparent 40px 110px)',
        backgroundPosition: `${f * 2}px 0px`,
        WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 55%, #000 100%)',
      }} />
      {/* linhas de velocidade */}
      {Array.from({length: 14}).map((_, i) => {
        const y = 240 + ((i * 131) % 1500);
        const speed = 28 + (i % 5) * 9;
        const len = 220 + (i % 4) * 140;
        const x = ((f * speed + i * 397) % 2200) - 600;
        return <div key={i} style={{position: 'absolute', top: y, left: x, width: len, height: i % 3 ? 3 : 5,
          borderRadius: 3, background: i % 4 === 0 ? K.lime : K.cyan, opacity: 0.18 + (i % 3) * 0.08}} />;
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(3,5,12,.85) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Progress: React.FC<{index: number; total: number}> = ({index, total}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = Math.min(1, f / durationInFrames);
  return (
    <div style={{position: 'absolute', top: 150, left: 110, right: 110, display: 'flex', gap: 10}}>
      {Array.from({length: total}).map((_, i) => (
        <div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: 'rgba(244,247,255,.18)', overflow: 'hidden'}}>
          <div style={{height: '100%', background: K.lime, width: `${i < index ? 100 : i === index ? p * 100 : 0}%`}} />
        </div>
      ))}
    </div>
  );
};


export type Narr = {legenda?: string; lead?: number; fala?: number};

// Legenda: blocos de até 4 palavras, palavra atual destacada. Tempo estimado
// pelo tamanho falado de cada palavra (números pesam mais), sem precisar do Whisper.
export const Legenda: React.FC<Narr> = ({legenda, lead = 0, fala = 0}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!legenda || !fala) return null;
  const words = legenda.split(/\s+/);
  const weight = (w: string) => (/\d/.test(w) ? w.replace(/\D/g, '').length * 5 + 4 : w.length + 2);
  const total = words.reduce((a, w) => a + weight(w), 0);
  let acc = 0;
  const times = words.map((w) => { const t0 = lead + (acc / total) * fala; acc += weight(w); return t0; });
  const t = f / fps;
  if (t < lead - 0.05 || t > lead + fala + 0.6) return null;
  let cur = 0;
  times.forEach((t0, i) => { if (t >= t0) cur = i; });
  const start = Math.floor(cur / 4) * 4;
  const chunk = words.slice(start, start + 4);
  return (
    <div style={{position: 'absolute', top: 1470, left: 80, right: 80, display: 'flex', justifyContent: 'center'}}>
      <div style={{font: '900 54px/1.2 Inter', textAlign: 'center', padding: '14px 26px', borderRadius: 16,
        background: 'rgba(3,5,12,.78)'}}>
        {chunk.map((w, i) => (
          <span key={i} style={{color: start + i === cur ? K.lime : K.ink}}>{w}{i < chunk.length - 1 ? ' ' : ''}</span>
        ))}
      </div>
    </div>
  );
};

const Chrome: React.FC<{index: number; total: number; children: React.ReactNode} & Narr> = ({index, total, children, ...n}) => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 5], [0.5, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{fontFamily: 'Inter', color: K.ink}}>
      <style>{fonts}</style>
      <Track />
      <Progress index={index} total={total} />
      {children}
      <Legenda {...n} />
      <AbsoluteFill style={{background: K.lime, opacity: flash * 0.6}} />
    </AbsoluteFill>
  );
};

const Source: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [18, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 1360, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{font: '600 32px/1 Inter', background: 'rgba(3,5,12,.85)', border: '1px solid rgba(244,247,255,.15)',
        padding: '12px 22px', borderRadius: 12}}>{text}</div>
    </div>
  );
};

const bigStyle = (size: number): React.CSSProperties => ({
  font: `400 ${size}px/1 Anton`, whiteSpace: 'nowrap', color: K.ink,
  textShadow: `0 10px 0 rgba(3,5,12,.9), 0 0 50px rgba(255,214,10,.35)`,
});

export type BFStatProps = {
  kicker: string; from: number; to: number; decimals: number; prefix: string; suffix: string;
  label: string; source: string; index: number; total: number; stamp?: string; bigText?: string;
} & Narr;

export const BFStat: React.FC<BFStatProps> = (p) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame: f, fps, config: {damping: 12, stiffness: 180}});
  const v = interpolate(f, [3, 24], [p.from, p.to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const lab = spring({frame: f - 10, fps, config: {damping: 14}});
  const st = spring({frame: f - 22, fps, config: {damping: 9, stiffness: 220}});
  const big = p.bigText ?? `${p.prefix}${fmt(v, p.decimals)}${p.suffix}`;
  const size = big.length >= 9 ? 205 : big.length > 6 ? 250 : 330;
  const slide = interpolate(f, [0, 8], [-80, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <Chrome index={p.index} total={p.total} legenda={p.legenda} lead={p.lead} fala={p.fala}>
      <div style={{position: 'absolute', top: 470, left: 110, right: 110, textAlign: 'center', font: '800 58px/1.1 Inter',
        letterSpacing: '.04em', textTransform: 'uppercase', color: K.lime, opacity: lab,
        transform: `translateY(${(1 - lab) * 30}px)`}}>{p.kicker}</div>
      <div style={{position: 'absolute', top: 580, left: 40, right: 40, textAlign: 'center', ...bigStyle(size),
        transform: `translateX(${slide}px) skewX(-6deg) scale(${0.65 + 0.35 * pop})`}}>{big}</div>
      <div style={{position: 'absolute', top: 960, left: 110, right: 110, textAlign: 'center', font: '900 66px/1.15 Inter',
        opacity: lab, transform: `translateY(${(1 - lab) * 40}px)`}}>{p.label}</div>
      {p.stamp && (
        <div style={{position: 'absolute', top: 1170, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{font: '900 54px/1 Inter', color: K.bg, background: K.cyan, padding: '18px 34px 22px', borderRadius: 16,
            boxShadow: '0 12px 0 rgba(3,5,12,.8)', transform: `rotate(-3deg) scale(${st})`}}>{p.stamp}</div>
        </div>
      )}
      <Source text={p.source} />
    </Chrome>
  );
};


// "Metade do dobro": R$ 100 -> sobe para R$ 200 -> "50% OFF" -> R$ 100 de novo
export const MetadeDobro: React.FC<{index: number; total: number} & Narr> = ({index, total, ...n}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = (s: number) => s * fps;
  const k = (a: number, b: number) => interpolate(f, [T(a), T(b)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const up = k(1.6, 2.3);                // preço sobe
  const off = spring({frame: f - T(3.6), fps, config: {damping: 9, stiffness: 220}});
  const back = k(5.0, 5.6);             // cai pela metade
  const verdict = spring({frame: f - T(6.2), fps, config: {damping: 11}});
  const price = Math.round(100 + 100 * up - 100 * back);
  const priceColor = up > 0.5 && back < 0.5 ? K.cyan : K.ink;
  const shake = up > 0 && up < 1 ? Math.sin(f) * 6 : 0;
  const head = spring({frame: f, fps, config: {damping: 14}});
  return (
    <Chrome index={index} total={total} {...n}>
      <div style={{position: 'absolute', top: 360, left: 110, right: 110, textAlign: 'center', font: '800 58px/1.1 Inter',
        letterSpacing: '.04em', textTransform: 'uppercase', color: K.lime, opacity: head}}>Sinal 1</div>
      <div style={{position: 'absolute', top: 440, left: 60, right: 60, textAlign: 'center', ...bigStyle(120), opacity: head}}>METADE DO DOBRO</div>
      {/* etiqueta */}
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', background: K.ink, color: K.bg, borderRadius: 28, padding: '50px 70px 56px',
          minWidth: 640, textAlign: 'center', boxShadow: '0 18px 0 rgba(0,0,0,.6)', transform: `rotate(-3deg) translateX(${shake}px) scale(${0.8 + 0.2 * head})`}}>
          <div style={{position: 'absolute', top: 34, left: 40, width: 36, height: 36, borderRadius: '50%', background: K.bg}} />
          <div style={{font: '800 44px/1 Inter', color: K.mute}}>{up < 0.05 ? 'outubro' : back < 0.05 ? 'semana passada' : 'na Black Friday'}</div>
          <div style={{font: '400 230px/1.05 Anton', color: priceColor === K.ink ? K.bg : K.cyan}}>R$ {price}</div>
        </div>
      </div>
      {/* selo 50% OFF */}
      <div style={{position: 'absolute', top: 600, right: 70, transform: `rotate(12deg) scale(${off})`}}>
        <div style={{font: '900 72px/1 Inter', color: K.ink, background: K.cyan, padding: '20px 30px 24px', borderRadius: 18,
          boxShadow: '0 12px 0 rgba(0,0,0,.6)'}}>50% OFF</div>
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{font: '900 66px/1.15 Inter', color: K.bg, background: K.lime, padding: '20px 36px 24px', borderRadius: 18,
          textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,.6)', transform: `rotate(-2deg) scale(${verdict})`}}>Você paga o mesmo</div>
      </div>
      <Source text="fonte: Procon (MG)" />
    </Chrome>
  );
};

export const BFOutro: React.FC<{index: number; total: number} & Narr> = ({index, total, ...n}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 12}});
  const b = spring({frame: f - 12, fps, config: {damping: 10, stiffness: 200}});
  const bob = Math.sin(f / 5) * 10;
  return (
    <Chrome index={index} total={total} {...n}>
      <div style={{position: 'absolute', top: 470, left: 40, right: 40, textAlign: 'center', ...bigStyle(300),
        transform: `skewX(-6deg) scale(${0.7 + 0.3 * a})`}}>SALVA</div>
      <div style={{position: 'absolute', top: 820, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{font: '900 64px/1.15 Inter', color: K.bg, background: K.lime, padding: '22px 38px 26px', borderRadius: 20,
          textAlign: 'center', boxShadow: '0 14px 0 rgba(0,0,0,.6)', transform: `rotate(-2deg) scale(${b}) translateY(${bob}px)`}}>
          e manda pra quem<br />vai comprar amanhã</div>
      </div>
    </Chrome>
  );
};
