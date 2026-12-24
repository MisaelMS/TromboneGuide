// Teoria musical básica: nomes de notas, escalas e campo harmônico.
// Tudo em altura real (Dó / concert pitch). A transposição para Si bemol
// entra depois, como opção de exibição.

export type Mode = 'major' | 'minor';

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const LETTER_PT: Record<string, string> = {
  C: 'Dó',
  D: 'Ré',
  E: 'Mi',
  F: 'Fá',
  G: 'Sol',
  A: 'Lá',
  B: 'Si',
};

/** Grafia usual da tônica de cada tom maior, por classe de altura (0 = Dó). */
const MAJOR_TONIC_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

const MAJOR_INTERVALS = [0, 2, 4, 5, 7, 9, 11];
const MINOR_INTERVALS = [0, 2, 3, 5, 7, 8, 10]; // menor natural

const MAJOR_DEGREES = [
  { roman: 'I', quality: 'maj' },
  { roman: 'ii', quality: 'min' },
  { roman: 'iii', quality: 'min' },
  { roman: 'IV', quality: 'maj' },
  { roman: 'V', quality: 'maj' },
  { roman: 'vi', quality: 'min' },
  { roman: 'vii°', quality: 'dim' },
] as const;

const MINOR_DEGREES = [
  { roman: 'i', quality: 'min' },
  { roman: 'ii°', quality: 'dim' },
  { roman: 'III', quality: 'maj' },
  { roman: 'iv', quality: 'min' },
  { roman: 'v', quality: 'min' },
  { roman: 'VI', quality: 'maj' },
  { roman: 'VII', quality: 'maj' },
] as const;

export type ChordQuality = 'maj' | 'min' | 'dim';

export interface Degree {
  roman: string;
  /** Cifra do acorde, ex.: "Am", "F#°". */
  chord: string;
  /** Nome por extenso, ex.: "Lá menor". */
  name: string;
  root: string;
  quality: ChordQuality;
}

export interface KeyInfo {
  tonic: string;
  mode: Mode;
  /** Ex.: "Sol maior". */
  name: string;
  /** Ex.: "G" ou "Em". */
  symbol: string;
  scale: string[];
  degrees: Degree[];
}

function accidentalSymbol(offset: number): string {
  switch (offset) {
    case 1:
      return '#';
    case 2:
      return '##';
    case -1:
      return 'b';
    case -2:
      return 'bb';
    default:
      return '';
  }
}

export function pitchClassOf(note: string): number {
  const letterIdx = LETTERS.indexOf(note[0] as (typeof LETTERS)[number]);
  if (letterIdx < 0) throw new Error(`Nota inválida: ${note}`);
  let pc = LETTER_PC[letterIdx];
  for (const ch of note.slice(1)) {
    if (ch === '#') pc += 1;
    else if (ch === 'b') pc -= 1;
  }
  return ((pc % 12) + 12) % 12;
}

/** Nome da nota em português: "F#" -> "Fá sustenido", "Bb" -> "Si bemol". */
export function notePt(note: string): string {
  const base = LETTER_PT[note[0]];
  const acc = note.slice(1);
  const accPt: Record<string, string> = {
    '#': ' sustenido',
    '##': ' dobrado sustenido',
    b: ' bemol',
    bb: ' dobrado bemol',
  };
  return base + (accPt[acc] ?? '');
}

/** Escreve a escala com uma letra por grau (ex.: Fá maior usa Bb, não A#). */
export function spellScale(tonic: string, intervals: number[]): string[] {
  const tonicLetter = LETTERS.indexOf(tonic[0] as (typeof LETTERS)[number]);
  const tonicPc = pitchClassOf(tonic);
  return intervals.map((interval, i) => {
    const letterIdx = (tonicLetter + i) % 7;
    const target = (tonicPc + interval) % 12;
    let offset = (target - LETTER_PC[letterIdx] + 12) % 12;
    if (offset > 6) offset -= 12;
    return LETTERS[letterIdx] + accidentalSymbol(offset);
  });
}

const QUALITY_SUFFIX: Record<ChordQuality, string> = { maj: '', min: 'm', dim: '°' };
const QUALITY_PT: Record<ChordQuality, string> = {
  maj: 'maior',
  min: 'menor',
  dim: 'diminuto',
};

function buildKey(tonic: string, mode: Mode): KeyInfo {
  const scale = spellScale(tonic, mode === 'major' ? MAJOR_INTERVALS : MINOR_INTERVALS);
  const table = mode === 'major' ? MAJOR_DEGREES : MINOR_DEGREES;
  const degrees: Degree[] = table.map((d, i) => ({
    roman: d.roman,
    root: scale[i],
    quality: d.quality,
    chord: scale[i] + QUALITY_SUFFIX[d.quality],
    name: `${notePt(scale[i])} ${QUALITY_PT[d.quality]}`,
  }));
  return {
    tonic,
    mode,
    name: `${notePt(tonic)} ${mode === 'major' ? 'maior' : 'menor'}`,
    symbol: tonic + (mode === 'minor' ? 'm' : ''),
    scale,
    degrees,
  };
}

/** Tom maior pela classe de altura da tônica (0 = Dó). */
export function majorKey(pitchClass: number): KeyInfo {
  return buildKey(MAJOR_TONIC_NAMES[((pitchClass % 12) + 12) % 12], 'major');
}

/** Relativa menor: o 6º grau do maior, com a mesma armadura. */
export function relativeMinor(major: KeyInfo): KeyInfo {
  return buildKey(major.scale[5], 'minor');
}

export const CHROMA_LABELS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
