// Carga inicial: grava no banco o conteúdo de web/src/theory/styles.
//   npm run db:seed            só grava estilos que ainda não existem no banco
//   npm run db:seed -- --force regrava TODOS (apaga edições feitas no banco!)

import { LOCAL_STYLES } from '../../web/src/theory/styles/index.ts';
import { pool } from './db.ts';
import { saveStyle } from './stylesRepo.ts';

const force = process.argv.includes('--force');
const client = await pool.connect();
try {
  await client.query('BEGIN');
  const { rows } = await client.query<{ id: string }>('SELECT id FROM styles');
  const existing = new Set(rows.map((r) => r.id));

  let written = 0;
  for (const [i, style] of LOCAL_STYLES.entries()) {
    if (existing.has(style.id) && !force) continue;
    await saveStyle(client, style, i);
    written++;
  }
  await client.query('COMMIT');
  const skipped = LOCAL_STYLES.length - written;
  console.log(`Estilos gravados: ${written}.${skipped ? ` Já existiam (mantidos): ${skipped}. Use --force para regravar.` : ''}`);
} catch (e) {
  await client.query('ROLLBACK');
  throw e;
} finally {
  client.release();
  await pool.end();
}
