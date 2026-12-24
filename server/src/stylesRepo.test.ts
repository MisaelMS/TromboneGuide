// Teste de ida e volta no banco real: grava os estilos e lê de novo pela API.
// Roda só se DATABASE_URL existir (npm test carrega o server/.env).
// Usa uma transação desfeita no fim: não altera os dados do banco.

import { afterAll, describe, expect, it } from 'vitest';
import pg from 'pg';
import { LOCAL_STYLES } from '../../web/src/theory/styles/index.ts';
import { listStyles, saveStyle } from './stylesRepo.ts';

const url = process.env.DATABASE_URL;

describe.skipIf(!url)('banco: estilos', () => {
  const pool = new pg.Pool({ connectionString: url });
  afterAll(() => pool.end());

  it('o que é gravado volta igual', async () => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM styles');
      for (const [i, s] of LOCAL_STYLES.entries()) await saveStyle(client, s, i);
      expect(await listStyles(client)).toEqual(LOCAL_STYLES);
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
  });
});
