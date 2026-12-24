import { describe, expect, it } from 'vitest';
import { alterNote, resolveInMajor, scaleNotes } from './degrees';

const C = 0;
const G = 7;

describe('graus → acordes', () => {
  it('graus diatônicos', () => {
    expect(resolveInMajor(G, 'IV').symbol).toBe('C');
    expect(resolveInMajor(G, 'vi').symbol).toBe('Em');
    expect(resolveInMajor(G, 'vii°').symbol).toBe('F#°');
  });

  it('tétrades com a cifra brasileira', () => {
    expect(resolveInMajor(C, 'I7M').symbol).toBe('C7M');
    expect(resolveInMajor(C, 'ii7').symbol).toBe('Dm7');
    expect(resolveInMajor(C, 'V7').symbol).toBe('G7');
    expect(resolveInMajor(C, 'viiø').symbol).toBe('Bm7(b5)');
  });

  it('empréstimos e graus alterados', () => {
    expect(resolveInMajor(G, 'bVII').symbol).toBe('F');
    expect(resolveInMajor(C, 'iv').symbol).toBe('Fm');
    expect(resolveInMajor(C, 'bIII').symbol).toBe('Eb');
  });

  it('dominantes secundárias', () => {
    expect(resolveInMajor(C, 'V7/ii').symbol).toBe('A7');
    expect(resolveInMajor(G, 'V7/ii').symbol).toBe('E7');
    expect(resolveInMajor(C, 'V7/IV').symbol).toBe('C7');
    expect(resolveInMajor(10, 'V7/vi').symbol).toBe('D7'); // Bb maior → leva a Gm
  });

  it('notação inválida gera erro', () => {
    expect(() => resolveInMajor(C, 'VIII')).toThrow();
    expect(() => resolveInMajor(C, 'Iv')).toThrow();
  });
});

describe('escalas', () => {
  it('alterNote mantém a letra', () => {
    expect(alterNote('F#', -1)).toBe('F');
    expect(alterNote('E', -1)).toBe('Eb');
    expect(alterNote('Bb', 1)).toBe('B');
  });

  it('escalas a partir da fundamental', () => {
    expect(scaleNotes('G', 'major-pentatonic')).toEqual(['G', 'A', 'B', 'D', 'E']);
    expect(scaleNotes('G', 'blues')).toEqual(['G', 'Bb', 'C', 'Db', 'D', 'F']);
    expect(scaleNotes('A', 'minor-pentatonic')).toEqual(['A', 'C', 'D', 'E', 'G']);
    expect(scaleNotes('D', 'mixolydian')).toEqual(['D', 'E', 'F#', 'G', 'A', 'B', 'C']);
    expect(scaleNotes('C', 'lydian-dominant')).toEqual(['C', 'D', 'E', 'F#', 'G', 'A', 'Bb']);
    expect(scaleNotes('D', 'dorian')).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
  });
});
