import React from 'react';
import {AbsoluteFill} from 'remotion';

// Avatar original synthwave: sol em faixas + palmeiras genéricas + grade. Sem marcas.
const Palm: React.FC<{x: number; s: number; flip?: boolean}> = ({x, s, flip}) => (
  <g transform={`translate(${x},640) scale(${flip ? -s : s},${s})`} fill="#0d0620">
    <path d="M-6 0 C -2 -120, 6 -220, 22 -300 L 34 -298 C 20 -220, 14 -120, 10 0 Z" />
    {[-150, -100, -40, 20, 80, 130].map((a, i) => (
      <path key={i} transform={`translate(28,-300) rotate(${a})`} d="M0 0 C 40 -18, 95 -12, 135 20 C 95 4, 45 4, 0 8 Z" />
    ))}
  </g>
);

export const GtaAvatar: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#0d0620 0%,#2a0b4a 35%,#7a1a6b 55%,#ff3d7f 72%,#ff9f43 90%)'}}>
    <div style={{position: 'absolute', left: 190, top: 300, width: 700, height: 700, borderRadius: '50%',
      background: 'linear-gradient(180deg,#ffd36e 0%,#ff9f43 45%,#ff3d7f 100%)',
      WebkitMaskImage: 'repeating-linear-gradient(180deg,#000 0 52px,transparent 52px 70px)'}} />
    <div style={{position: 'absolute', left: -540, right: -540, bottom: -120, height: 520,
      background: 'repeating-linear-gradient(90deg, rgba(46,230,214,.75) 0 4px, transparent 4px 110px), repeating-linear-gradient(0deg, rgba(46,230,214,.75) 0 4px, transparent 4px 80px), #0d0620',
      transform: 'perspective(500px) rotateX(60deg)', transformOrigin: '50% 0%'}} />
    <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={{position: 'absolute', inset: 0}}>
      <Palm x={250} s={1.35} />
      <Palm x={860} s={1.15} flip />
    </svg>
    <div style={{position: 'absolute', left: 30, top: 30, width: 1020, height: 1020, borderRadius: '50%',
      border: '14px solid #2ee6d6', boxSizing: 'border-box', boxShadow: 'inset 0 0 60px rgba(46,230,214,.5)'}} />
  </AbsoluteFill>
);
