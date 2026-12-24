import type { StyleTheory } from '../types';

export const samba: StyleTheory = {
  id: 'samba',
  name: 'Samba',
  summary:
    'Samba de roda, samba-canção e gafieira. A harmonia é rica em dominantes secundárias (acordes com 7ª que "puxam" para outro grau) e no caminho ii – V – I.',
  feel: 'Compasso 2/4 com o surdo marcando o 2º tempo. Frases sincopadas. O trombone tem tradição de contracantos e "baixarias", como na gafieira.',
  degrees: [
    {
      degree: 'I',
      importance: 'principal',
      role: 'Repouso.',
      tips: ['Contracanto descendo por grau conjunto a partir da tônica ou da terça.'],
    },
    {
      degree: 'V7',
      importance: 'principal',
      role: 'Dominante: tensão máxima antes do I.',
      tips: ['A 7ª do acorde desce para a terça do I: use isso para guiar a frase.'],
    },
    {
      degree: 'ii',
      importance: 'frequente',
      role: 'Preparação do V (ii – V – I).',
      tips: ['Frase em colcheias sincopadas ligando o ii ao V.'],
    },
    {
      degree: 'V7/ii',
      importance: 'frequente',
      role: 'Dominante secundária que leva ao ii. Muito típica do samba.',
      tips: ['A terça desse acorde é uma nota de fora do tom: destaque-a e resolva meio tom acima.'],
    },
    {
      degree: 'IV',
      importance: 'frequente',
      role: 'Região de respiro, muitas vezes preparada pelo I com 7ª.',
      tips: ['Notas longas de contracanto enquanto a melodia se movimenta.'],
    },
    {
      degree: 'V7/IV',
      importance: 'frequente',
      role: 'O I com 7ª menor, que leva ao IV.',
      tips: ['Desça da 7ª menor para a terça do IV.'],
    },
    {
      degree: 'iv',
      importance: 'ocasional',
      role: 'IV menor emprestado (IV – iv – I): cadência melancólica.',
      tips: ['Frase lenta destacando a nota que muda.'],
    },
    {
      degree: 'vi',
      importance: 'ocasional',
      role: 'Relativa menor, às vezes preparada pelo V7/vi.',
      tips: ['Mude a cor: dinâmica mais suave.'],
    },
  ],
  progressions: [
    { name: 'Clássica do samba', degrees: ['I', 'V7/ii', 'ii', 'V7', 'I'] },
    { name: 'Ida ao IV', degrees: ['I', 'V7/IV', 'IV', 'iv', 'I'] },
    { name: 'ii – V – I', degrees: ['ii', 'V7', 'I'] },
  ],
  scales: [
    { type: 'major', on: 'I', when: 'Base para a melodia e os contracantos.' },
    { type: 'mixolydian', on: 'V', when: 'Sobre o V7: mesmas notas do tom, com apoio no V.' },
    { type: 'harmonic-minor', on: 'ii', when: 'Sobre o V7/ii, mirando o ii (contém a terça do V7/ii).' },
  ],
  articulation: [
    'Notas curtas e sincopadas, acompanhando o tamborim.',
    'Notas "fantasma" (quase sem som) entre as acentuadas dão balanço.',
    'Contracantos em notas longas, respondendo à melodia.',
  ],
  tromboneTips: [
    'Faça "baixarias": linhas que descem por grau conjunto ligando um acorde ao outro.',
    'Glissandos curtos ligando notas são marca do trombone no samba.',
    'Em gafieira, o trombone pode puxar a melodia; no samba de roda, fique no contracanto.',
  ],
};
