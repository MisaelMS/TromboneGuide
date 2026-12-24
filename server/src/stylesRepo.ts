// Leitura e gravação da teoria por estilo no PostgreSQL.

import type pg from 'pg';
import type { StyleTheory } from '../../web/src/theory/types.ts';

type Db = pg.Pool | pg.PoolClient;

/** Todos os estilos, já montados no formato que o app usa. */
export async function listStyles(db: Db): Promise<StyleTheory[]> {
  const [styles, degrees, progressions, scales, tips] = await Promise.all([
    db.query('SELECT id, name, summary, feel, caveat FROM styles ORDER BY position, name'),
    db.query('SELECT style_id, degree, importance, role, tips FROM style_degrees ORDER BY style_id, position, id'),
    db.query('SELECT style_id, name, degrees, note FROM style_progressions ORDER BY style_id, position, id'),
    db.query('SELECT style_id, scale_type, on_degree, usage FROM style_scales ORDER BY style_id, position, id'),
    db.query('SELECT style_id, kind, text FROM style_tips ORDER BY style_id, kind, position, id'),
  ]);

  const byId = new Map<string, StyleTheory>();
  for (const s of styles.rows) {
    byId.set(s.id, {
      id: s.id,
      name: s.name,
      summary: s.summary,
      feel: s.feel,
      ...(s.caveat ? { caveat: s.caveat } : {}),
      degrees: [],
      progressions: [],
      scales: [],
      articulation: [],
      tromboneTips: [],
    });
  }
  for (const r of degrees.rows) {
    byId.get(r.style_id)?.degrees.push({ degree: r.degree, importance: r.importance, role: r.role, tips: r.tips });
  }
  for (const r of progressions.rows) {
    byId.get(r.style_id)?.progressions.push({ name: r.name, degrees: r.degrees, ...(r.note ? { note: r.note } : {}) });
  }
  for (const r of scales.rows) {
    byId.get(r.style_id)?.scales.push({ type: r.scale_type, on: r.on_degree, when: r.usage });
  }
  for (const r of tips.rows) {
    const style = byId.get(r.style_id);
    if (!style) continue;
    (r.kind === 'articulation' ? style.articulation : style.tromboneTips).push(r.text);
  }
  return [...byId.values()];
}

/** Grava um estilo completo (substitui o que houver com o mesmo id). */
export async function saveStyle(db: pg.PoolClient, style: StyleTheory, position: number): Promise<void> {
  await db.query('DELETE FROM styles WHERE id = $1', [style.id]); // filhos saem em cascata
  await db.query(
    'INSERT INTO styles (id, name, summary, feel, caveat, position) VALUES ($1, $2, $3, $4, $5, $6)',
    [style.id, style.name, style.summary, style.feel, style.caveat ?? null, position],
  );
  for (const [i, d] of style.degrees.entries()) {
    await db.query(
      'INSERT INTO style_degrees (style_id, degree, importance, role, tips, position) VALUES ($1, $2, $3, $4, $5, $6)',
      [style.id, d.degree, d.importance, d.role, d.tips, i],
    );
  }
  for (const [i, p] of style.progressions.entries()) {
    await db.query(
      'INSERT INTO style_progressions (style_id, name, degrees, note, position) VALUES ($1, $2, $3, $4, $5)',
      [style.id, p.name, p.degrees, p.note ?? null, i],
    );
  }
  for (const [i, s] of style.scales.entries()) {
    await db.query(
      'INSERT INTO style_scales (style_id, scale_type, on_degree, usage, position) VALUES ($1, $2, $3, $4, $5)',
      [style.id, s.type, s.on, s.when, i],
    );
  }
  for (const [kind, list] of [
    ['articulation', style.articulation],
    ['trombone', style.tromboneTips],
  ] as const) {
    for (const [i, text] of list.entries()) {
      await db.query('INSERT INTO style_tips (style_id, kind, text, position) VALUES ($1, $2, $3, $4)', [
        style.id,
        kind,
        text,
        i,
      ]);
    }
  }
}
