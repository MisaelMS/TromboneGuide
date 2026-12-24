import type { StyleTheory } from '../types';

export const forro: StyleTheory = {
  id: 'forro',
  name: 'Forró / Baião',
  summary:
    'Baião, xote e forró pé de serra. Harmonia simples (I, IV, V) com sabor modal nordestino: a 7ª menor no I (mixolídio) e às vezes a 4ª aumentada (lídio).',
  feel: 'Baião em 2/4 com zabumba marcando; xote mais lento e balançado; arrasta-pé rápido. Frases curtas e repetidas, conversando com a sanfona.',
  degrees: [
    {
      degree: 'I',
      importance: 'principal',
      role: 'Centro da música. Muitas vezes com 7ª menor (I7), o que dá o som nordestino.',
      tips: ['Use a 7ª menor do tom sobre o I: é a "cara" do baião.'],
    },
    {
      degree: 'V',
      importance: 'principal',
      role: 'Tensão que volta ao I.',
      tips: ['Frases curtas que resolvem na tônica no tempo forte.'],
    },
    {
      degree: 'IV',
      importance: 'frequente',
      role: 'Contraste e respiro.',
      tips: ['Terças paralelas com a sanfona ou outro metal.'],
    },
    {
      degree: 'bVII',
      importance: 'frequente',
      role: 'Acorde do 7º grau abaixado: vem do modo mixolídio.',
      tips: ['Movimento I – bVII – I: típico do baião. Destaque a 7ª menor do tom.'],
    },
  ],
  progressions: [
    { name: 'Mixolídio', degrees: ['I', 'bVII', 'I'] },
    { name: 'Básica', degrees: ['I', 'IV', 'V', 'I'] },
    { name: 'Vai e volta', degrees: ['I', 'V', 'I'] },
  ],
  scales: [
    { type: 'mixolydian', on: 'I', when: 'Escala principal: tom maior com 7ª menor.' },
    {
      type: 'lydian-dominant',
      on: 'I',
      when: 'A "escala nordestina": mixolídio com a 4ª aumentada. Use a 4ª aumentada de passagem.',
    },
    { type: 'major', on: 'I', when: 'Quando a melodia não usa a 7ª menor.' },
  ],
  articulation: [
    'Ataques secos acompanhando a zabumba.',
    'Frases curtas e repetidas (estilo pergunta e resposta com a sanfona).',
  ],
  tromboneTips: [
    'Terças paralelas com outro metal dão o som clássico de banda de forró.',
    'No xote, segure mais as notas e use o balanço da levada.',
  ],
};
