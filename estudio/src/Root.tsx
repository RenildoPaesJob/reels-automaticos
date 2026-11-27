import React from 'react';
import {Composition, AbsoluteFill, useCurrentFrame, interpolate} from 'remotion';
import {Stat, Outro, StatProps} from './gta/Stats';
import {F1Stat, AgeCompare, F1Outro, F1StatProps} from './f1/F1';
import {F1Avatar} from './f1/Avatar';
import NARR from './f1/narracao.json';
import {BFStat, MetadeDobro, BFOutro} from './bf/BF';
import BFN from './bf/narracao.json';
import {FinStat, Conta, FinOutro} from './fin/FIN';
import FIN from './fin/narracao.json';
import {GtaStat, GtaOutro} from './gta2/GTA2';
import {GtaAvatar} from './gta2/Avatar';
import {ReelStat, ReelOutro} from './reel/Reel';
const porFrames = ({props}: {props: any}) => ({durationInFrames: Math.max(30, Math.round(props.frames ?? 120))});
import GTAN from './gta2/narracao.json';
const gtn = (c: string) => { const n = (GTAN as any[]).find((x) => x.cena === c); return {legenda: n.legenda, lead: n.lead, fala: n.fala, frames: Math.round(n.segundos * 30)}; };
const GTA2_TOTAL = 7;
// Fontes (27/11/2026): Take-Two comunicado 20/11 (via SaveState/Antihype/Outer Space); Alinea Analytics (estimativa, via gta6.house)
const GTA2_STATS: any[] = [
  {id: 'pre', idx: 1, kicker: 'Antes de lançar', from: 0, to: 32.5, decimals: 1, prefix: '', suffix: ' mi', label: 'cópias vendidas na pré-venda', source: 'oficial: Take-Two · 20/11'},
  {id: 'gta5', idx: 2, kicker: 'GTA 5 em 2013, no 1º dia', from: 0, to: 800, decimals: 0, prefix: 'US$ ', suffix: ' mi', label: 'quase 5x menos que o GTA 6', source: 'via Outer Space · Antihype'},
  {id: 'ultimato', idx: 3, kicker: 'Vingadores: Ultimato', from: 0, to: 1.22, decimals: 2, prefix: 'US$ ', suffix: ' bi', label: 'no fim de semana de estreia', source: 'via Antihype'},
  {id: 'semana', idx: 4, kicker: '1ª semana (estimativa)', from: 0, to: 53, decimals: 0, prefix: '', suffix: ' mi', label: 'cópias, segundo a Alinea Analytics', stamp: 'TAKE-TWO NÃO CONFIRMOU', source: 'via gta6.house'},
  {id: 'serie', idx: 5, kicker: 'A série GTA soma', from: 0, to: 480, decimals: 0, prefix: '', suffix: ' mi', label: 'cópias vendidas', source: 'oficial: Take-Two'},
];
const fin = (c: string) => { const n = (FIN as any[]).find((x) => x.cena === c); return {legenda: n.legenda, lead: n.lead, fala: n.fala, frames: Math.round(n.segundos * 30)}; };
const FIN_TOTAL = 7;
// Fontes (26/11/2026): AVNews (salário mínimo R$ 1.621, DY médio IFIX ~12%, R$ 150-177 mil); XP via FIIs.com.br (IFIX -4,42% em nov)
const FIN_STATS: any[] = [
  {id: 'salario', idx: 1, kicker: 'Salário mínimo 2026', from: 0, to: 1621, decimals: 0, prefix: 'R$ ', suffix: '', label: 'por mês', source: 'fonte: AVNews · piso nacional 2026'},
  {id: 'dy', idx: 2, kicker: 'Média do IFIX', from: 0, to: 12, decimals: 0, prefix: '', suffix: '% a.a.', label: 'em dividendos por ano', source: 'fonte: AVNews'},
  {id: 'faixa', idx: 4, kicker: 'Na prática, entre', from: 0, to: 0, decimals: 0, prefix: '', suffix: '', bigText: '150–177 mil', label: 'com DY entre 13% e 11% ao ano', source: 'fonte: AVNews'},
  {id: 'risco', idx: 5, kicker: 'IFIX em novembro', from: 0, to: -4.42, decimals: 2, prefix: '', suffix: '%', label: 'mínima do ano', stamp: 'DIVIDENDO NÃO É GARANTIDO', source: 'XP Investimentos via FIIs.com.br'},
];
const bfn = (c: string) => { const n = (BFN as any[]).find((x) => x.cena === c); return {legenda: n.legenda, lead: n.lead, fala: n.fala, frames: Math.round(n.segundos * 30)}; };
const BF_TOTAL = 7;
// Fontes (26/11/2026): Procon-SP via Agência Brasil; Procon-MG/Divinópolis; Procon Cuiabá; Correio Braziliense
const BF_STATS: any[] = [
  {id: 'naocai', idx: 1, kicker: 'Procon-SP: quase', from: 0, to: 39.63, decimals: 1, prefix: '', suffix: '%', label: 'acham que o preço nem cai', source: 'pesquisa Procon-SP · Agência Brasil'},
  {id: 'cinquenta', idx: 3, kicker: 'Sinal 2', from: 0, to: 50, decimals: 0, prefix: '+', suffix: '% OFF', label: 'desconto grande demais', stamp: 'DESCONFIE', source: 'orientação Procon-SP'},
  {id: 'link', idx: 4, kicker: 'Sinal 3', from: 0, to: 0, decimals: 0, prefix: '', suffix: '', bigText: 'LINK?', label: 'oferta no WhatsApp ou SMS', stamp: 'DIGITE O SITE NO NAVEGADOR', source: 'orientação Procon Cuiabá'},
  {id: 'pix', idx: 5, kicker: 'Antes de pagar no', from: 0, to: 0, decimals: 0, prefix: '', suffix: '', bigText: 'PIX', label: 'confira nome e CNPJ de quem recebe', source: 'orientação Procon'},
];
const nar = (c: string) => { const n = (NARR as any[]).find((x) => x.cena === c); return {legenda: n.legenda, lead: n.lead, fala: n.fala, frames: Math.round(n.segundos * 30)}; };

const Teste: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background:'#0b0f1a',color:'#fff',justifyContent:'center',alignItems:'center',fontSize:90,fontFamily:'sans-serif'}}>
    <div style={{opacity: interpolate(f,[0,20],[0,1])}}>Video Studio OK</div>
  </AbsoluteFill>;
};

const TOTAL = 7; // hook (HyperFrames) + 5 dados + outro
// Fontes conferidas em 26/11/2026: Sensor Tower via Tecnoblog/Critical Hits; Rolling Stone BR.
export const GTA_STATS: (Omit<StatProps, 'index' | 'total'> & {id: string; seconds: number})[] = [
  {id: 'receita', seconds: 2.6, kicker: 'Receita estimada', from: 0, to: 1.84, decimals: 2,
   prefix: 'US$ ', suffix: ' bi', label: 'em menos de 24 horas', source: 'estimativa Sensor Tower'},
  {id: 'tamanho', seconds: 2.4, kicker: 'Pra baixar', from: 0, to: 212, decimals: 0,
   prefix: '', suffix: ' GB', label: 'aproximadamente, no console', source: 'fonte: Tecnoblog'},
  {id: 'preco', seconds: 2.4, kicker: 'No Brasil', from: 0, to: 449.9, decimals: 2,
   prefix: 'R$ ', suffix: '', label: 'a edição padrão', source: 'fonte: Rolling Stone Brasil'},
  {id: 'espera', seconds: 2.4, kicker: 'A espera', from: 0, to: 13, decimals: 0,
   prefix: '', suffix: ' anos', label: 'desde o GTA 5, de 2013', source: 'GTA 5: set/2013 · GTA 6: 19/11/2026'},
  {id: 'pc', seconds: 2.6, kicker: 'E no computador?', from: 0, to: 0, decimals: 0, prefix: '', suffix: '',
   bigText: 'PC?', label: 'só PS5 e Xbox Series', stamp: 'SEM DATA ANUNCIADA', accent: '#ff9f43',
   source: 'fonte: Tecnoblog'},
];

const F1_TOTAL = 7;
// Fontes conferidas em 26/11/2026 (A Crítica/AFP, Brasil 247, Grande Prêmio, El Sol, RacingNews365)
export const F1_STATS: (Omit<F1StatProps, 'index' | 'total'> & {id: string; seconds: number})[] = [
  {id: 'italia', seconds: 4.0, kicker: 'A Itália esperava', from: 0, to: 73, decimals: 0, prefix: '', suffix: ' anos',
   label: 'por um título de pilotos', source: 'fonte: A Crítica'},
  {id: 'vitorias', seconds: 4.0, kicker: 'Em 2026', from: 0, to: 9, decimals: 0, prefix: '', suffix: ' vitórias',
   label: 'e 402 pontos', source: 'fonte: Brasil 247'},
  {id: 'vantagem', seconds: 4.0, kicker: 'Vantagem na tabela', from: 0, to: 98, decimals: 0, prefix: '+', suffix: ' pts',
   label: 'sobre Verstappen, após Las Vegas', source: 'fonte: Grande Prêmio'},
  {id: 'antecedencia', seconds: 4.5, kicker: 'Título garantido com', from: 0, to: 4, decimals: 0, prefix: '', suffix: ' GPs',
   label: 'de antecedência', stamp: 'NO MÉXICO, 3º LUGAR', source: 'fonte: El Sol'},
];

export const Root: React.FC = () => (
  <>
    {/* Modelos genéricos usados pela automação (pipeline/gerar.py passa os dados via --props) */}
    <Composition id="reel-stat" component={ReelStat as any} durationInFrames={120} fps={30} width={1080} height={1920}
      calculateMetadata={porFrames as any}
      defaultProps={{theme: 'fin', kicker: 'Exemplo', from: 0, to: 42, decimals: 0, prefix: '', suffix: '%', label: 'legenda', source: 'fonte', index: 1, total: 7, frames: 120} as any} />
    <Composition id="reel-outro" component={ReelOutro as any} durationInFrames={120} fps={30} width={1080} height={1920}
      calculateMetadata={porFrames as any}
      defaultProps={{theme: 'fin', titulo: 'SALVA', pill: 'pra ver depois', index: 6, total: 7, frames: 120} as any} />
    <Composition id="gta-avatar" component={GtaAvatar} durationInFrames={1} fps={30} width={1080} height={1080} />
    {GTA2_STATS.map(({id, idx, ...s}) => (
      <Composition key={id} id={`gta2-${id}`} component={GtaStat} durationInFrames={gtn(id).frames} fps={30} width={1080} height={1920}
        defaultProps={{...s, index: idx, total: GTA2_TOTAL, ...gtn(id)}} />
    ))}
    <Composition id="gta2-outro" component={GtaOutro} durationInFrames={gtn('outro').frames} fps={30} width={1080} height={1920}
      defaultProps={{index: 6, total: GTA2_TOTAL, ...gtn('outro')}} />
    {FIN_STATS.map(({id, idx, ...s}) => (
      <Composition key={id} id={`fin-${id}`} component={FinStat} durationInFrames={fin(id).frames} fps={30} width={1080} height={1920}
        defaultProps={{...s, index: idx, total: FIN_TOTAL, ...fin(id)}} />
    ))}
    <Composition id="fin-conta" component={Conta} durationInFrames={fin('conta').frames} fps={30} width={1080} height={1920}
      defaultProps={{index: 3, total: FIN_TOTAL, ...fin('conta')}} />
    <Composition id="fin-outro" component={FinOutro} durationInFrames={fin('outro').frames} fps={30} width={1080} height={1920}
      defaultProps={{index: 6, total: FIN_TOTAL, ...fin('outro')}} />
    <Composition id="f1-avatar" component={F1Avatar} durationInFrames={1} fps={30} width={1080} height={1080} />
    {BF_STATS.map(({id, idx, ...s}) => (
      <Composition key={id} id={`bf-${id}`} component={BFStat} durationInFrames={bfn(id).frames} fps={30} width={1080} height={1920}
        defaultProps={{...s, index: idx, total: BF_TOTAL, ...bfn(id)}} />
    ))}
    <Composition id="bf-metade" component={MetadeDobro} durationInFrames={bfn('metade').frames} fps={30} width={1080} height={1920}
      defaultProps={{index: 2, total: BF_TOTAL, ...bfn('metade')}} />
    <Composition id="bf-outro" component={BFOutro} durationInFrames={bfn('outro').frames} fps={30} width={1080} height={1920}
      defaultProps={{index: 6, total: BF_TOTAL, ...bfn('outro')}} />
    <Composition id="f1-idade" component={AgeCompare} durationInFrames={nar('idade').frames} fps={30} width={1080} height={1920}
      defaultProps={{index: 1, total: F1_TOTAL, ...nar('idade')}} />
    {F1_STATS.map(({id, seconds, ...s}, i) => (
      <Composition key={id} id={`f1-${id}`} component={F1Stat} durationInFrames={nar(id).frames}
        fps={30} width={1080} height={1920} defaultProps={{...s, index: i + 2, total: F1_TOTAL, ...nar(id)}} />
    ))}
    <Composition id="f1-outro" component={F1Outro} durationInFrames={nar('outro').frames} fps={30} width={1080} height={1920}
      defaultProps={{index: F1_TOTAL - 1, total: F1_TOTAL, ...nar('outro')}} />
    <Composition id="Teste" component={Teste} durationInFrames={60} fps={30} width={1080} height={1920} />
    {GTA_STATS.map(({id, seconds, ...s}, i) => (
      <Composition key={id} id={`gta-${id}`} component={Stat} durationInFrames={Math.round(seconds * 30)}
        fps={30} width={1080} height={1920} defaultProps={{...s, index: i + 1, total: TOTAL}} />
    ))}
    <Composition id="gta-outro" component={Outro} durationInFrames={96} fps={30} width={1080} height={1920}
      defaultProps={{index: TOTAL - 1, total: TOTAL}} />
  </>
);
