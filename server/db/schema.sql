-- Tabelas da teoria por estilo. Pode rodar mais de uma vez (IF NOT EXISTS).
-- Formato espelhado em web/src/theory/types.ts.

CREATE TABLE IF NOT EXISTS styles (
  id          text PRIMARY KEY,
  name        text NOT NULL,
  summary     text NOT NULL,
  feel        text NOT NULL,
  caveat      text,
  position    int  NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE styles IS 'Estilos musicais (gospel, samba...)';
COMMENT ON COLUMN styles.id IS 'Identificador curto usado na URL e no app, ex.: gospel';
COMMENT ON COLUMN styles.feel IS 'Levada / groove do estilo';
COMMENT ON COLUMN styles.caveat IS 'Aviso importante, ex.: limitação da detecção nesse estilo';
COMMENT ON COLUMN styles.position IS 'Ordem de exibição na lista';

CREATE TABLE IF NOT EXISTS style_degrees (
  id          serial PRIMARY KEY,
  style_id    text NOT NULL REFERENCES styles(id) ON DELETE CASCADE,
  degree      text NOT NULL,
  importance  text NOT NULL CHECK (importance IN ('principal', 'frequente', 'ocasional')),
  role        text NOT NULL,
  tips        text[] NOT NULL DEFAULT '{}',
  position    int  NOT NULL DEFAULT 0
);
COMMENT ON TABLE style_degrees IS 'Graus que cada estilo usa e o que o trombone faz em cada um';
COMMENT ON COLUMN style_degrees.degree IS 'Notação de grau: IV, V7/ii, bVII, iiø... (ver web/src/music/degrees.ts)';
COMMENT ON COLUMN style_degrees.role IS 'Função do grau no estilo';
COMMENT ON COLUMN style_degrees.tips IS 'Dicas: o que tocar nesse grau';

CREATE TABLE IF NOT EXISTS style_progressions (
  id          serial PRIMARY KEY,
  style_id    text NOT NULL REFERENCES styles(id) ON DELETE CASCADE,
  name        text NOT NULL,
  degrees     text[] NOT NULL,
  note        text,
  position    int  NOT NULL DEFAULT 0
);
COMMENT ON TABLE style_progressions IS 'Sequências de acordes comuns no estilo, em graus';

CREATE TABLE IF NOT EXISTS style_scales (
  id          serial PRIMARY KEY,
  style_id    text NOT NULL REFERENCES styles(id) ON DELETE CASCADE,
  scale_type  text NOT NULL,
  on_degree   text NOT NULL,
  usage       text NOT NULL,
  position    int  NOT NULL DEFAULT 0
);
COMMENT ON TABLE style_scales IS 'Escalas recomendadas no estilo';
COMMENT ON COLUMN style_scales.scale_type IS 'major, mixolydian, dorian, lydian-dominant, natural-minor, harmonic-minor, major-pentatonic, minor-pentatonic, blues';
COMMENT ON COLUMN style_scales.on_degree IS 'Grau sobre o qual a escala é montada, ex.: I, ii, V';
COMMENT ON COLUMN style_scales.usage IS 'Quando usar';

CREATE TABLE IF NOT EXISTS style_tips (
  id          serial PRIMARY KEY,
  style_id    text NOT NULL REFERENCES styles(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('articulation', 'trombone')),
  text        text NOT NULL,
  position    int  NOT NULL DEFAULT 0
);
COMMENT ON TABLE style_tips IS 'Dicas gerais do estilo: articulação e dicas para o trombone';

CREATE INDEX IF NOT EXISTS style_degrees_style_idx ON style_degrees (style_id, position);
CREATE INDEX IF NOT EXISTS style_progressions_style_idx ON style_progressions (style_id, position);
CREATE INDEX IF NOT EXISTS style_scales_style_idx ON style_scales (style_id, position);
CREATE INDEX IF NOT EXISTS style_tips_style_idx ON style_tips (style_id, kind, position);
