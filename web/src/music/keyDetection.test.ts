import { describe, expect, it } from 'vitest';
import { spectrumToChroma } from '../audio/chroma';
import { estimateKey } from './keyDetection';
import { majorKey, pitchClassOf } from './theory';

const SAMPLE_RATE = 48000;
const FFT_SIZE = 16384;

/** Monta um espectro em dB, como o AnalyserNode, com as notas dadas e seus harmônicos. */
function fakeSpectrum(notes: { midi: number; gain: number }[]): Float32Array {
  const bins = FFT_SIZE / 2;
  const binHz = SAMPLE_RATE / FFT_SIZE;
  const linear = new Float64Array(bins).fill(1e-6); // ruído de fundo (-120 dB)
  for (const { midi, gain } of notes) {
    const f0 = 440 * 2 ** ((midi - 69) / 12);
    for (let h = 1; h <= 6; h++) {
      const f = f0 * h;
      const center = f / binHz;
      const k = Math.round(center);
      if (k < 1 || k >= bins - 1) continue;
      const amp = gain / h;
      // pico com um pouco de vazamento para os vizinhos, como numa FFT com janela
      linear[k] += amp;
      linear[k - 1] += amp * 0.3;
      linear[k + 1] += amp * 0.3;
    }
  }
  return Float32Array.from(linear, (v) => 20 * Math.log10(v));
}

function chordMidi(root: string, quality: 'maj' | 'min', octave = 4): number[] {
  const base = 12 * (octave + 1) + pitchClassOf(root);
  return [base - 12, base, base + (quality === 'maj' ? 4 : 3), base + 7]; // baixo + tríade
}

/** Soma os cromagramas de uma progressão, como o app faz ao longo do tempo. */
function progressionChroma(chords: [string, 'maj' | 'min'][]): number[] {
  const acc = new Array(12).fill(0);
  for (const [root, q] of chords) {
    const spectrum = fakeSpectrum(chordMidi(root, q).map((midi) => ({ midi, gain: 1 })));
    const c = spectrumToChroma(spectrum, SAMPLE_RATE, FFT_SIZE)!;
    expect(c).not.toBeNull();
    for (let i = 0; i < 12; i++) acc[i] += c[i];
  }
  return acc;
}

describe('cromagrama', () => {
  it('uma nota isolada cai na classe certa', () => {
    const c = spectrumToChroma(fakeSpectrum([{ midi: 57, gain: 1 }]), SAMPLE_RATE, FFT_SIZE)!; // Lá3
    const top = c.indexOf(Math.max(...c));
    expect(top).toBe(9);
  });
});

describe('estimativa de tom', () => {
  it('I–IV–V–I em Sol maior → Sol maior', () => {
    const chroma = progressionChroma([
      ['G', 'maj'],
      ['C', 'maj'],
      ['D', 'maj'],
      ['G', 'maj'],
    ]);
    const est = estimateKey(chroma)!;
    expect(majorKey(est.best.majorPc).symbol).toBe('G');
    expect(est.minorLikely).toBe(false);
  });

  it('gospel típico I–V–vi–IV em Mi bemol → Mi bemol maior', () => {
    const chroma = progressionChroma([
      ['Eb', 'maj'],
      ['Bb', 'maj'],
      ['C', 'min'],
      ['Ab', 'maj'],
      ['Eb', 'maj'],
    ]);
    expect(majorKey(estimateKey(chroma)!.best.majorPc).symbol).toBe('Eb');
  });

  it('i–iv–V–i em Lá menor → família Dó maior / Lá menor, com menor mais provável', () => {
    const chroma = progressionChroma([
      ['A', 'min'],
      ['D', 'min'],
      ['E', 'maj'],
      ['A', 'min'],
      ['A', 'min'],
    ]);
    const est = estimateKey(chroma)!;
    expect(majorKey(est.best.majorPc).symbol).toBe('C');
    expect(est.minorLikely).toBe(true);
  });

  it('acerta o tom maior em todas as 12 tonalidades', () => {
    for (let pc = 0; pc < 12; pc++) {
      const k = majorKey(pc);
      const [I, , , IV, V, vi] = k.degrees;
      const chroma = progressionChroma([
        [I.root, 'maj'],
        [IV.root, 'maj'],
        [V.root, 'maj'],
        [vi.root, 'min'],
        [I.root, 'maj'],
      ]);
      expect(majorKey(estimateKey(chroma)!.best.majorPc).symbol).toBe(k.symbol);
    }
  });
});
