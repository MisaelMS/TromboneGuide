// Cria (ou completa) as tabelas a partir de db/schema.sql.  npm run db:migrate

import { readFile } from 'node:fs/promises';
import { pool } from './db.ts';

const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
await pool.query(schema);
console.log('Tabelas prontas.');
await pool.end();
