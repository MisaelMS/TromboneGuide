import { createApp } from './app.ts';
import { pool } from './db.ts';

const port = Number(process.env.PORT ?? 3001);
createApp(pool).listen(port, () => {
  console.log(`API do TromboneGuide em http://localhost:${port}  (ex.: /api/styles)`);
});
