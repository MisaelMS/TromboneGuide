// De onde vem a teoria por estilo.
// - Com VITE_API_URL definida (ex.: no .env.local), busca na API (Node + PostgreSQL).
// - Sem ela, ou se a API não responder, usa o conteúdo embutido no app.
//   É o caso do GitHub Pages enquanto a API não estiver hospedada.

import { LOCAL_STYLES } from './styles';
import type { StyleTheory } from './types';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '');

export interface StylesResult {
  styles: StyleTheory[];
  source: 'api' | 'local';
}

export async function listStyles(): Promise<StylesResult> {
  if (API_URL) {
    try {
      const res = await fetch(`${API_URL}/api/styles`);
      if (res.ok) return { styles: (await res.json()) as StyleTheory[], source: 'api' };
    } catch {
      // API fora do ar: segue com o conteúdo local
    }
  }
  return { styles: LOCAL_STYLES, source: 'local' };
}
