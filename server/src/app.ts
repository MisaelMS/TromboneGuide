import cors from 'cors';
import express from 'express';
import type pg from 'pg';
import { listStyles } from './stylesRepo.ts';

/** Monta a API. Recebe o pool para poder ser testada com outro banco. */
export function createApp(db: pg.Pool) {
  const app = express();
  const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',').map((o) => o.trim());
  app.use(cors({ origin: origins }));

  app.get('/api/health', async (_req, res) => {
    try {
      await db.query('SELECT 1');
      res.json({ ok: true, database: 'ok' });
    } catch {
      res.status(503).json({ ok: false, database: 'indisponível' });
    }
  });

  app.get('/api/styles', async (_req, res) => {
    res.json(await listStyles(db));
  });

  app.get('/api/styles/:id', async (req, res) => {
    const style = (await listStyles(db)).find((s) => s.id === req.params.id);
    if (!style) {
      res.status(404).json({ error: 'Estilo não encontrado' });
      return;
    }
    res.json(style);
  });

  // erros não tratados viram 500 com mensagem em português
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'Erro interno' });
  });

  return app;
}
