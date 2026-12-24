import type { StyleTheory } from '../types';

export const gospel: StyleTheory = {
  id: 'gospel',
  name: 'Gospel',
  summary:
    'Louvor congregacional e gospel contemporâneo. A harmonia gira em torno de I, IV e V, com o vi e o ii ligando as frases.',
  feel: 'Pulso firme. Nas partes de celebração, os metais tocam frases curtas e marcadas respondendo à voz. Nas partes de adoração, notas longas e dinâmica suave.',
  degrees: [
    {
      degree: 'I',
      importance: 'principal',
      role: 'Repouso: a "casa" da música.',
      tips: [
        'Notas longas no fim das frases, apoiadas na tônica ou na terça do acorde.',
        'Bom lugar para segurar uma nota enquanto a voz canta.',
      ],
    },
    {
      degree: 'IV',
      importance: 'principal',
      role: 'Saída do repouso: momento de elevação.',
      tips: [
        'Lugar clássico dos ataques: notas curtas e acentuadas, em bloco com os outros metais.',
        'Frases que sobem para a fundamental ou para a terça do IV dão a sensação de "abrir".',
      ],
    },
    {
      degree: 'V',
      importance: 'principal',
      role: 'Tensão que pede a volta ao I.',
      tips: [
        'Crescendo preparando a volta ao I.',
        'Toque a sensível (7º grau do tom) resolvendo na tônica quando o acorde volta ao I.',
      ],
    },
    {
      degree: 'vi',
      importance: 'frequente',
      role: 'Relativa menor: momento mais intimista e emocional.',
      tips: ['Dinâmica mais suave, notas longas e ligadas (legato).'],
    },
    {
      degree: 'ii',
      importance: 'frequente',
      role: 'Prepara o V (caminho ii – V – I).',
      tips: ['Frase de passagem descendo em direção ao V.'],
    },
    {
      degree: 'V7/IV',
      importance: 'ocasional',
      role: 'O I com 7ª menor, que puxa para o IV.',
      tips: ['A 7ª menor desse acorde desce meio tom até a terça do IV: um caminho melódico muito usado.'],
    },
    {
      degree: 'iv',
      importance: 'ocasional',
      role: 'IV menor emprestado: final emocionante (IV – iv – I).',
      tips: ['Destaque a nota que muda (a terça do IV desce meio tom) com uma nota longa.'],
    },
  ],
  progressions: [
    { name: 'Clássica', degrees: ['I', 'IV', 'V', 'I'] },
    { name: 'Louvor contemporâneo', degrees: ['I', 'V', 'vi', 'IV'], note: 'A progressão mais comum do louvor atual.' },
    { name: 'Começando na relativa', degrees: ['vi', 'IV', 'I', 'V'] },
    { name: 'Final com IV menor', degrees: ['I', 'V7/IV', 'IV', 'iv', 'I'] },
  ],
  scales: [
    { type: 'major', on: 'I', when: 'Base de tudo: as notas do tom.' },
    {
      type: 'major-pentatonic',
      on: 'I',
      when: 'Frases seguras sobre I, IV e V. Sem os semitons, quase nada soa "errado".',
    },
  ],
  articulation: [
    'Ataques no IV: curtos, acentuados e juntos com o naipe.',
    'Nas partes lentas, legato e notas longas.',
    'O metal responde à voz, não compete com ela: toque nas pausas do cantor.',
  ],
  tromboneTips: [
    'Afine em uníssono com o naipe antes dos ataques: no gospel eles ficam bem expostos.',
    'Glissandos curtos no fim de frase dão sabor, mas use com moderação.',
    'Respire nos fins de frase da voz para entrar junto na resposta.',
  ],
};
