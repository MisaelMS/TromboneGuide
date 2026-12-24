import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('DATABASE_URL não definida. Copie server/.env.example para server/.env.');
}

/** Conexões com o PostgreSQL, compartilhadas pela API inteira. */
export const pool = new pg.Pool({ connectionString: url, max: 5 });
