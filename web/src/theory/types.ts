// Modelo da teoria por estilo. É o mesmo formato que a API devolve e que o
// banco (PostgreSQL) guarda — ver server/db/schema.sql.

import type { ScaleType } from '../music/degrees';

/** Quanto o grau aparece no estilo. */
export type Importance = 'principal' | 'frequente' | 'ocasional';

export interface StyleDegree {
  /** Notação de grau, ex.: "IV", "V7/ii", "bVII" (ver music/degrees.ts). */
  degree: string;
  importance: Importance;
  /** Função do grau no estilo, ex.: "Repouso", "Tensão que pede volta ao I". */
  role: string;
  /** O que o trombone faz nesse grau. */
  tips: string[];
}

export interface StyleProgression {
  name: string;
  degrees: string[];
  note?: string;
}

export interface StyleScale {
  type: ScaleType;
  /** Grau sobre o qual a escala é montada, ex.: "I", "ii", "V". */
  on: string;
  /** Quando usar. */
  when: string;
}

export interface StyleTheory {
  id: string;
  name: string;
  summary: string;
  /** Levada / groove. */
  feel: string;
  degrees: StyleDegree[];
  progressions: StyleProgression[];
  scales: StyleScale[];
  articulation: string[];
  tromboneTips: string[];
  /** Aviso importante (ex.: limitação da detecção nesse estilo). */
  caveat?: string;
}
