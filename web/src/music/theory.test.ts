import { describe, expect, it } from 'vitest';
import { majorKey, notePt, pitchClassOf, relativeMinor } from './theory';

describe('campo harmônico', () => {
  it('Sol maior e a relativa Mi menor', () => {
    const g = majorKey(7);
    expect(g.name).toBe('Sol maior');
    expect(g.scale).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F#']);
    expect(g.degrees.map((d) => d.chord)).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#°']);

    const em = relativeMinor(g);
    expect(em.name).toBe('Mi menor');
    expect(em.degrees.map((d) => `${d.roman}:${d.chord}`)).toEqual([
      'i:Em',
      'ii°:F#°',
      'III:G',
      'iv:Am',
      'v:Bm',
      'VI:C',
      'VII:D',
    ]);
  });

  it('tons com bemol usam bemol (Si bemol maior / Sol menor)', () => {
    const bb = majorKey(10);
    expect(bb.scale).toEqual(['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A']);
    expect(bb.name).toBe('Si bemol maior');
    expect(relativeMinor(bb).symbol).toBe('Gm');
  });

  it('cada escala maior tem 7 letras diferentes e as alturas certas', () => {
    for (let pc = 0; pc < 12; pc++) {
      const key = majorKey(pc);
      expect(new Set(key.scale.map((n) => n[0])).size).toBe(7);
      const pcs = key.scale.map((n) => (pitchClassOf(n) - pc + 12) % 12);
      expect(pcs).toEqual([0, 2, 4, 5, 7, 9, 11]);
    }
  });

  it('nomes em português', () => {
    expect(notePt('F#')).toBe('Fá sustenido');
    expect(notePt('Eb')).toBe('Mi bemol');
    expect(notePt('C')).toBe('Dó');
  });
});
