import type { StyleTheory } from '../types';

export const blues: StyleTheory = {
  id: 'blues',
  name: 'Blues',
  summary: 'Blues de 12 compassos. Os três acordes principais (I, IV e V) levam 7ª menor: todos são dominantes.',
  feel: 'Shuffle (colcheias suingadas, "tercinadas") ou slow blues. Frases de pergunta e resposta.',
  caveat:
    'Como todos os acordes têm 7ª menor, o detector pode apontar o tom do IV em vez do I (ex.: indicar Dó quando o blues é em Sol). Confira pelo acorde em que a música repousa.',
  degrees: [
    {
      degree: 'I7',
      importance: 'principal',
      role: 'Centro do blues, já com 7ª menor.',
      tips: ['Toque a terça menor "esticando" para a terça maior: a nota azul (blue note) do blues.'],
    },
    {
      degree: 'IV7',
      importance: 'principal',
      role: 'Contraste: entra no 5º compasso.',
      tips: ['A terça menor do tom vira a 7ª do IV7: a mesma nota soa natural nos dois acordes.'],
    },
    {
      degree: 'V7',
      importance: 'principal',
      role: 'Tensão no 9º compasso, antes da volta (turnaround).',
      tips: ['Frase descendente no V7 – IV7 levando de volta ao I.'],
    },
  ],
  progressions: [
    {
      name: 'Blues de 12 compassos',
      degrees: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
      note: 'Um acorde por compasso. O último V7 é a "volta" para recomeçar.',
    },
    {
      name: 'Com o IV no 2º compasso (quick change)',
      degrees: ['I7', 'IV7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'],
    },
  ],
  scales: [
    { type: 'blues', on: 'I', when: 'Escala principal: serve para os 12 compassos inteiros.' },
    { type: 'minor-pentatonic', on: 'I', when: 'Versão mais simples, sem a 5ª diminuta.' },
    { type: 'major-pentatonic', on: 'I', when: 'Som mais "doce", bom sobre o I7.' },
  ],
  articulation: [
    'Colcheias suingadas (longa-curta).',
    'Notas longas com vibrato no fim das frases.',
    'Deixe espaço: pergunta, pausa, resposta.',
  ],
  tromboneTips: [
    'Glissando e vibrato de vara são a voz do blues no trombone.',
    'Use a surdina plunger (desentupidor) para o efeito "uá-uá".',
    'Growl (cantar enquanto toca) dá o som rasgado do blues.',
  ],
};
