// Traduz graus escritos em algarismos romanos ("IV", "V7/ii", "bVII", "iiø")
// para o acorde real num tom maior, e monta escalas a partir de um grau.
//
// Notação aceita:
//   [b|#] ROMANO [qualidade] [/ ROMANO-ALVO]
//   - maiúsculo = acorde maior, minúsculo = menor (I, ii, iii, IV, V, vi, vii)
//   - qualidade: ° (diminuto), ø (meio-diminuto), 7, 7M
//   - b/# na frente: grau alterado (bVII = 7º grau abaixado, empréstimo)
//   - /alvo: acorde secundário (V7/ii = dominante que leva ao ii)

import { majorKey, spellScale, type KeyInfo } from './theory';

const ROMAN_INDEX: Record<string, number> = { i: 0, ii: 1, iii: 2, iv: 3, v: 4, vi: 5, vii: 6 };
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const ROMAN = '(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)';
const DEGREE_RE = new RegExp(`^([b#]?)${ROMAN}(°|ø|7M|7)?(?:/([b#]?)${ROMAN})?$`);

export interface ResolvedChord {
  /** Grau como escrito, ex.: "V7/ii". */
  degree: string;
  /** Fundamental, ex.: "A". */
  root: string;
  /** Cifra, ex.: "A7", "Bm7(b5)", "C7M". */
  symbol: string;
}

/** Sobe ou desce a nota em semitons sem trocar a letra: alterNote("F#", -1) = "F". */
export function alterNote(note: string, delta: number): string {
  let acc = delta;
  for (const ch of note.slice(1)) acc += ch === '#' ? 1 : ch === 'b' ? -1 : 0;
  return note[0] + (acc > 0 ? '#'.repeat(acc) : 'b'.repeat(-acc));
}

function qualitySuffix(upper: boolean, quality: string | undefined): string {
  switch (quality) {
    case '°':
      return '°';
    case 'ø':
      return 'm7(b5)';
    case '7M':
      return upper ? '7M' : 'm7M';
    case '7':
      return upper ? '7' : 'm7';
    default:
      return upper ? '' : 'm';
  }
}

export function isValidDegree(degree: string): boolean {
  return DEGREE_RE.test(degree);
}

/** Resolve um grau no tom maior dado. Lança erro se a notação for inválida. */
export function resolveDegree(key: KeyInfo, degree: string): ResolvedChord {
  const m = DEGREE_RE.exec(degree);
  if (!m) throw new Error(`Grau inválido: "${degree}"`);
  const [, acc, roman, quality, targetAcc, targetRoman] = m;

  let scale = key.scale;
  if (targetRoman) {
    // acorde secundário: o grau é contado a partir do tom do acorde-alvo
    const targetRoot = alterNote(
      key.scale[ROMAN_INDEX[targetRoman.toLowerCase()]],
      targetAcc === 'b' ? -1 : targetAcc === '#' ? 1 : 0,
    );
    scale = spellScale(targetRoot, MAJOR);
  }

  const root = alterNote(scale[ROMAN_INDEX[roman.toLowerCase()]], acc === 'b' ? -1 : acc === '#' ? 1 : 0);
  const upper = roman === roman.toUpperCase();
  return { degree, root, symbol: root + qualitySuffix(upper, quality) };
}

/** Atalho: resolve o grau no tom maior cuja tônica é a classe de altura dada. */
export function resolveInMajor(majorPc: number, degree: string): ResolvedChord {
  return resolveDegree(majorKey(majorPc), degree);
}

export type ScaleType =
  | 'major'
  | 'mixolydian'
  | 'dorian'
  | 'lydian-dominant'
  | 'natural-minor'
  | 'harmonic-minor'
  | 'major-pentatonic'
  | 'minor-pentatonic'
  | 'blues';

export const SCALE_NAMES: Record<ScaleType, string> = {
  major: 'Escala maior',
  mixolydian: 'Mixolídio',
  dorian: 'Dórico',
  'lydian-dominant': 'Lídio b7 (escala nordestina)',
  'natural-minor': 'Menor natural',
  'harmonic-minor': 'Menor harmônica',
  'major-pentatonic': 'Pentatônica maior',
  'minor-pentatonic': 'Pentatônica menor',
  blues: 'Escala blues',
};

const SEVEN_NOTE: Partial<Record<ScaleType, number[]>> = {
  major: MAJOR,
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  'lydian-dominant': [0, 2, 4, 6, 7, 9, 10],
  'natural-minor': [0, 2, 3, 5, 7, 8, 10],
  'harmonic-minor': [0, 2, 3, 5, 7, 8, 11],
};

/** Notas da escala a partir da fundamental, com a grafia correta. */
export function scaleNotes(root: string, type: ScaleType): string[] {
  const seven = SEVEN_NOTE[type];
  if (seven) return spellScale(root, seven);

  if (type === 'major-pentatonic') {
    const s = spellScale(root, MAJOR);
    return [s[0], s[1], s[2], s[4], s[5]];
  }
  const minor = spellScale(root, SEVEN_NOTE['natural-minor']!);
  const pentatonic = [minor[0], minor[2], minor[3], minor[4], minor[6]];
  if (type === 'minor-pentatonic') return pentatonic;
  // blues = pentatônica menor + 5ª diminuta (a "blue note")
  return [minor[0], minor[2], minor[3], alterNote(minor[4], -1), minor[4], minor[6]];
}
