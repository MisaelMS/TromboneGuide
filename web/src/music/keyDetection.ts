// Estimativa de tonalidade a partir de um cromagrama (energia das 12 notas).
// Usa os perfis de Krumhansl-Kessler: correlaciona o cromagrama com o perfil
// de cada um dos 24 tons (12 maiores + 12 menores).

const KK_MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const KK_MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function pearson(a: ArrayLike<number>, b: ArrayLike<number>): number {
  const n = a.length;
  let ma = 0;
  let mb = 0;
  for (let i = 0; i < n; i++) {
    ma += a[i];
    mb += b[i];
  }
  ma /= n;
  mb /= n;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] - ma;
    const y = b[i] - mb;
    num += x * y;
    da += x * x;
    db += y * y;
  }
  if (da === 0 || db === 0) return 0;
  return num / Math.sqrt(da * db);
}

function rotate(profile: number[], tonic: number): number[] {
  // perfil[0] é a tônica; a nota pc recebe o peso do intervalo (pc - tônica)
  return profile.map((_, pc) => profile[(pc - tonic + 12) % 12]);
}

export interface KeyCandidate {
  /** Classe de altura da tônica do tom MAIOR da família (0 = Dó). */
  majorPc: number;
  /** Correlação com o tom maior. */
  majorScore: number;
  /** Correlação com a relativa menor (tônica = majorPc + 9). */
  minorScore: number;
  /** Melhor das duas: é o que ordena as famílias. */
  score: number;
}

export interface KeyEstimate {
  /** Famílias (tom maior + relativa menor) da mais provável para a menos. */
  ranking: KeyCandidate[];
  best: KeyCandidate;
  /** Diferença entre a 1ª e a 2ª família: quanto maior, mais segura a resposta. */
  margin: number;
  /** A música soa mais como a relativa menor do que como o maior. */
  minorLikely: boolean;
  confidence: 'baixa' | 'média' | 'alta';
}

export function estimateKey(chroma: ArrayLike<number>): KeyEstimate | null {
  let total = 0;
  for (let i = 0; i < 12; i++) total += chroma[i];
  if (total <= 0) return null;

  const ranking: KeyCandidate[] = [];
  for (let pc = 0; pc < 12; pc++) {
    const majorScore = pearson(chroma, rotate(KK_MAJOR, pc));
    const minorScore = pearson(chroma, rotate(KK_MINOR, (pc + 9) % 12));
    ranking.push({ majorPc: pc, majorScore, minorScore, score: Math.max(majorScore, minorScore) });
  }
  ranking.sort((a, b) => b.score - a.score);

  const best = ranking[0];
  const margin = best.score - ranking[1].score;
  const confidence = margin >= 0.1 && best.score >= 0.6 ? 'alta' : margin >= 0.04 ? 'média' : 'baixa';
  return { ranking, best, margin, minorLikely: best.minorScore > best.majorScore, confidence };
}
