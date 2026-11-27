import React from 'react';
import {AbsoluteFill} from 'remotion';
import {K} from './F1';

// Ícone de perfil: capacete estilizado (genérico, sem marca) com viseira em velocidade.
// Tudo fica dentro do círculo central (o Instagram corta em círculo).
export const F1Avatar: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${K.bg2} 0%, ${K.bg} 72%)`}}>
    {/* quadriculado no canto inferior, sumindo */}
    <AbsoluteFill style={{opacity: 0.12,
      backgroundImage: 'conic-gradient(#fff 25%, transparent 0 50%, #fff 0 75%, transparent 0)',
      backgroundSize: '90px 90px',
      WebkitMaskImage: 'radial-gradient(circle at 50% 120%, #000 20%, transparent 60%)'}} />
    <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={{position: 'absolute', inset: 0}}>
      <g transform="translate(-60,-25)">
      <defs>
        <linearGradient id="casco" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d0e6" />
        </linearGradient>
        <linearGradient id="visor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={K.cyan} />
          <stop offset="1" stopColor="#1a7fb0" />
        </linearGradient>
      </defs>
      {/* linhas de velocidade atrás do capacete */}
      {[[250, 380, 300], [210, 470, 380], [260, 560, 280], [230, 650, 340]].map(([x, y, w], i) => (
        <rect key={i} x={x - w + 120} y={y} width={w} height={i % 2 ? 22 : 30} rx={14}
          fill={i % 2 ? K.cyan : K.lime} opacity={0.9 - i * 0.12} />
      ))}
      {/* casco do capacete (perfil voltado para a direita) */}
      <path d="M330 640 C 320 430, 470 300, 650 310 C 790 318, 880 420, 880 560 L 880 640 C 880 700, 840 740, 780 745
               L 470 760 C 390 764, 335 715, 330 640 Z" fill="url(#casco)" />
      {/* faixa verde */}
      <path d="M352 520 C 420 400, 560 350, 700 362 L 690 420 C 560 412, 450 460, 392 560 Z" fill={K.lime} />
      {/* viseira */}
      <path d="M560 470 L 860 470 C 880 470, 888 488, 884 510 L 872 580 C 868 600, 852 610, 832 610 L 560 610
               C 530 610, 515 590, 520 560 L 528 500 C 532 482, 544 470, 560 470 Z" fill="url(#visor)" />
      <path d="M580 490 L 760 490 L 740 520 L 572 520 Z" fill="#ffffff" opacity="0.35" />
      {/* queixeira */}
      <path d="M520 640 L 860 640 L 840 720 C 834 735, 820 745, 800 745 L 560 750 Z" fill="#9aa3c0" />
      </g>
    </svg>
    {/* aro para dar acabamento no círculo */}
    <div style={{position: 'absolute', left: 30, top: 30, width: 1020, height: 1020, borderRadius: '50%',
      border: `14px solid ${K.lime}`, boxSizing: 'border-box', opacity: 0.9}} />
  </AbsoluteFill>
);
