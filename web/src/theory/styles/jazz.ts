import type { StyleTheory } from '../types';

export const jazz: StyleTheory = {
  id: 'jazz',
  name: 'Jazz',
  summary: 'Standards de jazz: acordes com sétima e o caminho ii – V – I em quase toda frase.',
  feel: 'Swing: colcheias suingadas, acentos nos tempos 2 e 4 (onde o chimbal fecha).',
  degrees: [
    {
      degree: 'I7M',
      importance: 'principal',
      role: 'Tônica com 7ª maior: repouso.',
      tips: ['Resolva as frases na terça ou na 7ª maior do acorde, não só na tônica.'],
    },
    {
      degree: 'ii7',
      importance: 'principal',
      role: 'Início do ii – V – I.',
      tips: ['A 7ª do ii7 vira a terça do V7: a mesma nota liga os dois acordes.'],
    },
    {
      degree: 'V7',
      importance: 'principal',
      role: 'Dominante: tensão.',
      tips: ['Notas-guia: a 7ª do V7 desce meio tom para a terça do I7M.'],
    },
    {
      degree: 'vi7',
      importance: 'frequente',
      role: 'Usado na "volta" (turnaround) I – vi – ii – V.',
      tips: ['Frase que liga o I ao ii passando pelo vi.'],
    },
    {
      degree: 'V7/ii',
      importance: 'frequente',
      role: 'Dominante secundária no lugar do vi7, deixando a volta mais forte.',
      tips: ['A terça desse acorde sobe meio tom para a fundamental do ii.'],
    },
    {
      degree: 'iii7',
      importance: 'ocasional',
      role: 'Substitui o I ou inicia a sequência iii – vi – ii – V.',
      tips: ['Trate como uma extensão do I: as notas são quase as mesmas.'],
    },
    {
      degree: 'viiø',
      importance: 'ocasional',
      role: 'Meio-diminuto, às vezes no lugar do V7.',
      tips: ['Soa como um V7 sem a fundamental.'],
    },
  ],
  progressions: [
    { name: 'ii – V – I', degrees: ['ii7', 'V7', 'I7M'] },
    { name: 'Volta (turnaround)', degrees: ['I7M', 'vi7', 'ii7', 'V7'] },
    { name: 'Volta com dominante', degrees: ['I7M', 'V7/ii', 'ii7', 'V7'] },
    { name: 'Ciclo de quartas', degrees: ['iii7', 'vi7', 'ii7', 'V7', 'I7M'] },
  ],
  scales: [
    { type: 'dorian', on: 'ii', when: 'Sobre o ii7.' },
    { type: 'mixolydian', on: 'V', when: 'Sobre o V7.' },
    { type: 'major', on: 'I', when: 'Sobre o I7M. Repare: as três escalas têm as mesmas notas, só muda o ponto de apoio.' },
  ],
  articulation: [
    'Colcheias suingadas e ligadas, com acento no contratempo ("du-BA du-BA").',
    'Acentue os tempos 2 e 4.',
  ],
  tromboneTips: [
    'Estude as notas-guia (3ª e 7ª de cada acorde): elas mostram a harmonia mesmo sem o resto.',
    'Use a língua leve ("du") em vez de "tu" para o legato do swing.',
    'Explore posições alternativas da vara para tocar colcheias rápidas sem grandes deslocamentos.',
  ],
};
