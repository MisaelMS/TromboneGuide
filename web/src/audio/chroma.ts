// Converte um espectro (dB por faixa de frequência, como o AnalyserNode
// entrega) num cromagrama de 12 notas.

export const MIN_FREQ = 60; // ~Si1: pega o baixo, que carrega muito da tônica
export const MAX_FREQ = 2100; // ~Dó7: acima disso quase só há harmônicos

/** dB abaixo do pico do quadro a partir do qual um pico é ignorado. */
const DYNAMIC_RANGE_DB = 50;

/**
 * Soma a energia dos picos do espectro em cada classe de altura.
 * Retorna um vetor de 12 posições normalizado (soma = 1), ou null se não
 * houver picos úteis.
 */
export function spectrumToChroma(
  spectrumDb: Float32Array,
  sampleRate: number,
  fftSize: number,
): Float64Array | null {
  const binHz = sampleRate / fftSize;
  const lo = Math.max(2, Math.floor(MIN_FREQ / binHz));
  const hi = Math.min(spectrumDb.length - 2, Math.ceil(MAX_FREQ / binHz));

  let maxDb = -Infinity;
  for (let k = lo; k <= hi; k++) if (spectrumDb[k] > maxDb) maxDb = spectrumDb[k];
  if (!Number.isFinite(maxDb)) return null;
  const floorDb = maxDb - DYNAMIC_RANGE_DB;

  const chroma = new Float64Array(12);
  let total = 0;
  for (let k = lo; k <= hi; k++) {
    const b = spectrumDb[k];
    if (b < floorDb || b <= spectrumDb[k - 1] || b < spectrumDb[k + 1]) continue;

    // interpolação parabólica para achar a frequência exata do pico
    const a = spectrumDb[k - 1];
    const c = spectrumDb[k + 1];
    const denom = a - 2 * b + c;
    const p = denom === 0 ? 0 : (0.5 * (a - c)) / denom;
    const freq = (k + p) * binHz;
    if (freq < MIN_FREQ || freq > MAX_FREQ) continue;

    const midi = 69 + 12 * Math.log2(freq / 440);
    const nearest = Math.round(midi);
    const deviation = midi - nearest; // -0.5..0.5 semitom
    // pico desafinado (entre duas notas) conta menos
    const tuningWeight = Math.cos(Math.PI * deviation) ** 2;
    const amplitude = 10 ** (b / 20);
    const weight = amplitude * tuningWeight;

    chroma[((nearest % 12) + 12) % 12] += weight;
    total += weight;
  }
  if (total <= 0) return null;
  for (let i = 0; i < 12; i++) chroma[i] /= total;
  return chroma;
}

/** RMS do sinal no domínio do tempo. */
export function rms(samples: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
  return Math.sqrt(sum / samples.length);
}
