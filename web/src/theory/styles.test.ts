import { describe, expect, it } from 'vitest';
import { isValidDegree, resolveInMajor, scaleNotes } from '../music/degrees';
import { LOCAL_STYLES } from './styles';

describe('conteúdo dos estilos', () => {
  it('ids únicos', () => {
    const ids = LOCAL_STYLES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const style of LOCAL_STYLES) {
    it(`${style.name}: todo grau, progressão e escala resolve em todos os tons`, () => {
      const degrees = [
        ...style.degrees.map((d) => d.degree),
        ...style.progressions.flatMap((p) => p.degrees),
        ...style.scales.map((s) => s.on),
      ];
      for (const d of degrees) expect(isValidDegree(d), `grau "${d}"`).toBe(true);
      for (let pc = 0; pc < 12; pc++) {
        for (const d of degrees) expect(resolveInMajor(pc, d).symbol).toBeTruthy();
        for (const s of style.scales) expect(scaleNotes(resolveInMajor(pc, s.on).root, s.type).length).toBeGreaterThan(4);
      }
    });
  }

  it('gospel em Sol: IV é Dó', () => {
    const gospel = LOCAL_STYLES.find((s) => s.id === 'gospel')!;
    const iv = gospel.degrees.find((d) => d.degree === 'IV')!;
    expect(resolveInMajor(7, iv.degree).symbol).toBe('C');
  });
});
