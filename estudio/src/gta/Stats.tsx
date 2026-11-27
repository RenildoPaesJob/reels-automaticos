import React from 'react';
import {AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export type StatProps = {
  kicker: string;          // linha pequena acima do número
  from: number;            // contagem: início
  to: number;              // contagem: fim
  decimals: number;
  prefix: string;
  suffix: string;
  label: string;           // linha abaixo do número
  source: string;          // fonte (rodapé)
  index: number;           // posição na barra de progresso
  total: number;
  stamp?: string;          // carimbo opcional (ex.: "NÃO ANUNCIADO")
  bigText?: string;        // texto fixo no lugar do número (ex.: "PC?")
  accent?: string;
};

const C = {night: '#0d0620', pink: '#ff3d7f', orange: '#ff9f43', teal: '#2ee6d6', ink: '#fff7ee'};

const fonts = `
@font-face { font-family: "Anton"; src: url("${staticFile('Anton.ttf')}"); }
@font-face { font-family: "Inter"; font-weight: 600; src: url("${staticFile('Inter-SemiBold.otf')}"); }
@font-face { font-family: "Inter"; font-weight: 800; src: url("${staticFile('Inter-ExtraBold.otf')}"); }
@font-face { font-family: "Inter"; font-weight: 900; src: url("${staticFile('Inter-Black.otf')}"); }`;

const fmt = (n: number, d: number) =>
  n.toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});

export const Backdrop: React.FC<{shift: number}> = ({shift}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg,#0d0620 0%,#2a0b4a 40%,#7a1a6b 62%,#ff3d7f 80%,#ff9f43 100%)'}} />
      <div style={{
        position: 'absolute', left: 130, top: 1220 + shift, width: 820, height: 820, borderRadius: '50%',
        background: 'linear-gradient(180deg,#ffd36e 0%,#ff9f43 45%,#ff3d7f 100%)', opacity: 0.55,
        WebkitMaskImage: 'repeating-linear-gradient(180deg,#000 0 46px,transparent 46px 64px)',
      }} />
      <div style={{
        position: 'absolute', left: -540, right: -540, bottom: -200, height: 760,
        background: `repeating-linear-gradient(90deg, rgba(46,230,214,.45) 0 3px, transparent 3px 120px),
                     repeating-linear-gradient(0deg, rgba(46,230,214,.45) 0 3px, transparent 3px 90px)`,
        backgroundPosition: `0px 0px, 0px ${frame * 4}px`,
        transform: 'perspective(600px) rotateX(62deg)', transformOrigin: '50% 0%',
      }} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, transparent 35%, rgba(5,2,15,.8) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Progress: React.FC<{index: number; total: number}> = ({index, total}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = Math.min(1, frame / durationInFrames);
  return (
    <div style={{position: 'absolute', top: 150, left: 110, right: 110, display: 'flex', gap: 10}}>
      {Array.from({length: total}).map((_, i) => (
        <div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,247,238,.22)', overflow: 'hidden'}}>
          <div style={{height: '100%', background: C.teal, width: `${i < index ? 100 : i === index ? p * 100 : 0}%`}} />
        </div>
      ))}
    </div>
  );
};

export const Stat: React.FC<StatProps> = (p) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 12, stiffness: 180}});
  const count = interpolate(frame, [3, 26], [p.from, p.to], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  const labelIn = spring({frame: frame - 10, fps, config: {damping: 14}});
  const srcIn = interpolate(frame, [18, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const stampIn = spring({frame: frame - 22, fps, config: {damping: 9, stiffness: 220}});
  const flash = interpolate(frame, [0, 5], [0.55, 0], {extrapolateRight: 'clamp'});
  const drift = interpolate(frame, [0, 90], [1, 1.04]);
  const big = p.bigText ?? `${p.prefix}${fmt(count, p.decimals)}${p.suffix}`;
  const bigSize = big.length >= 9 ? 205 : big.length > 6 ? 250 : 330;

  return (
    <AbsoluteFill style={{fontFamily: 'Inter', color: C.ink}}>
      <style>{fonts}</style>
      <Backdrop shift={-frame * 1.2} />
      <Progress index={p.index} total={p.total} />
      <div style={{position: 'absolute', top: 470, left: 110, right: 110, textAlign: 'center',
        font: '800 58px/1.1 Inter', letterSpacing: '.04em', textTransform: 'uppercase',
        opacity: labelIn, transform: `translateY(${(1 - labelIn) * 30}px)`}}>{p.kicker}</div>
      <div style={{position: 'absolute', top: 580, left: 60, right: 60, textAlign: 'center',
        font: `400 ${bigSize}px/1 Anton`, whiteSpace: 'nowrap',
        transform: `scale(${(0.6 + 0.4 * pop) * drift})`,
        background: 'linear-gradient(180deg,#ffffff 0%,#ffe3a3 40%,#ff9f43 72%,#ff3d7f 100%)',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        filter: 'drop-shadow(0 10px 0 rgba(13,6,32,.85)) drop-shadow(0 0 40px rgba(255,61,127,.5))'}}>{big}</div>
      <div style={{position: 'absolute', top: 960, left: 110, right: 110, textAlign: 'center',
        font: '900 70px/1.12 Inter', opacity: labelIn, transform: `translateY(${(1 - labelIn) * 40}px)`}}>{p.label}</div>
      {p.stamp && (
        <div style={{position: 'absolute', top: 1170, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{font: '900 56px/1 Inter', color: C.night, background: p.accent ?? C.teal,
            padding: '18px 36px 22px', borderRadius: 18, boxShadow: '0 12px 0 rgba(13,6,32,.7)',
            transform: `rotate(-3deg) scale(${stampIn})`}}>{p.stamp}</div>
        </div>
      )}
      <div style={{position: 'absolute', top: 1360, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: srcIn}}>
        <div style={{font: '600 32px/1 Inter', background: 'rgba(13,6,32,.82)', padding: '12px 22px', borderRadius: 12}}>{p.source}</div>
      </div>
      <AbsoluteFill style={{background: '#fff7ee', opacity: flash}} />
    </AbsoluteFill>
  );
};

export const Outro: React.FC<{index: number; total: number}> = ({index, total}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame, fps, config: {damping: 12}});
  const b = spring({frame: frame - 14, fps, config: {damping: 10, stiffness: 200}});
  const c = interpolate(frame, [30, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bob = Math.sin(frame / 5) * 8;
  const flash = interpolate(frame, [0, 5], [0.55, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{fontFamily: 'Inter', color: C.ink}}>
      <style>{fonts}</style>
      <Backdrop shift={-frame * 1.2} />
      <Progress index={index} total={total} />
      <div style={{position: 'absolute', top: 400, left: 60, right: 60, textAlign: 'center',
        font: '400 380px/1 Anton', transform: `scale(${0.7 + 0.3 * a})`,
        background: 'linear-gradient(180deg,#ffffff 0%,#ffe3a3 40%,#ff9f43 72%,#ff3d7f 100%)',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        filter: 'drop-shadow(0 10px 0 rgba(13,6,32,.85)) drop-shadow(0 0 40px rgba(255,61,127,.5))'}}>19</div>
      <div style={{position: 'absolute', top: 830, left: 60, right: 60, textAlign: 'center',
        font: '900 84px/1 Inter', letterSpacing: '.02em', opacity: a,
        transform: `translateY(${(1 - a) * 40}px)`}}>MILHÕES DE CÓPIAS</div>
      <div style={{position: 'absolute', top: 1060, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{font: '900 80px/1 Inter', color: C.night, background: C.teal, padding: '22px 42px 26px',
          borderRadius: 22, boxShadow: '0 14px 0 rgba(13,6,32,.7)', transform: `rotate(-2deg) scale(${b})`}}>A sua é uma delas?</div>
      </div>
      <div style={{position: 'absolute', top: 1260, left: 0, right: 0, textAlign: 'center',
        font: '800 50px/1 Inter', opacity: c, transform: `translateY(${bob}px)`}}>Responde nos comentários ↓</div>
      <AbsoluteFill style={{background: '#fff7ee', opacity: flash}} />
    </AbsoluteFill>
  );
};
