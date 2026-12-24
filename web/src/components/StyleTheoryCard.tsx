import { useEffect, useMemo, useState } from 'react';
import { Alert, Card, Divider, Empty, Flex, Select, Spin, Tag, Typography } from 'antd';
import { majorKey, relativeMinor, type KeyInfo } from '../music/theory';
import { resolveDegree, scaleNotes, SCALE_NAMES } from '../music/degrees';
import { listStyles, type StylesResult } from '../theory/repository';
import type { Importance, StyleTheory } from '../theory/types';

const { Title, Text, Paragraph } = Typography;

const STYLE_STORAGE_KEY = 'tromboneguide.style';
const IMPORTANCE_COLOR: Record<Importance, string> = { principal: 'gold', frequente: 'blue', ocasional: 'default' };

function loadSavedStyle(): string | undefined {
  try {
    return localStorage.getItem(STYLE_STORAGE_KEY) ?? undefined;
  } catch {
    return undefined; // navegação privada pode bloquear o armazenamento
  }
}

function saveStyle(id: string) {
  try {
    localStorage.setItem(STYLE_STORAGE_KEY, id);
  } catch {
    // sem armazenamento: só não lembra a escolha
  }
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: 0, paddingInlineStart: 20 }}>
      {items.map((t) => (
        <li key={t}>
          <Text>{t}</Text>
        </li>
      ))}
    </ul>
  );
}

function StyleContent({ style, keyInfo }: { style: StyleTheory; keyInfo: KeyInfo }) {
  return (
    <Flex vertical gap={16}>
      <div>
        <Paragraph style={{ marginBottom: 4 }}>{style.summary}</Paragraph>
        <Text type="secondary">
          <Text strong type="secondary">
            Levada:
          </Text>{' '}
          {style.feel}
        </Text>
      </div>
      {style.caveat && <Alert type="warning" showIcon title={style.caveat} />}

      <Divider style={{ margin: 0 }} />
      <Title level={5} style={{ margin: 0 }}>
        Graus em {keyInfo.name}
      </Title>
      <Flex vertical gap={8}>
        {style.degrees.map((d) => {
          const chord = resolveDegree(keyInfo, d.degree);
          return (
            <Card
              key={d.degree}
              size="small"
              title={
                <Flex gap={8} align="center">
                  <Tag color="gold" style={{ marginInlineEnd: 0 }}>
                    {d.degree}
                  </Tag>
                  <Text strong style={{ fontSize: 16 }}>
                    {chord.symbol}
                  </Text>
                </Flex>
              }
              extra={<Tag color={IMPORTANCE_COLOR[d.importance]}>{d.importance}</Tag>}
            >
              <Flex vertical gap={6}>
                <Text type="secondary">{d.role}</Text>
                <Bullets items={d.tips} />
              </Flex>
            </Card>
          );
        })}
      </Flex>

      <Title level={5} style={{ margin: 0 }}>
        Progressões comuns
      </Title>
      <Flex vertical gap={12}>
        {style.progressions.map((p) => (
          <div key={p.name}>
            <Text strong>{p.name}</Text>
            <Flex gap={6} wrap style={{ marginTop: 6 }}>
              {p.degrees.map((deg, i) => (
                <Flex key={i} vertical align="center" style={{ minWidth: 44 }}>
                  <Tag style={{ marginInlineEnd: 0, fontSize: 14, paddingInline: 8 }}>
                    {resolveDegree(keyInfo, deg).symbol}
                  </Tag>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {deg}
                  </Text>
                </Flex>
              ))}
            </Flex>
            {p.note && (
              <Text type="secondary" style={{ fontSize: 13 }}>
                {p.note}
              </Text>
            )}
          </div>
        ))}
      </Flex>

      <Title level={5} style={{ margin: 0 }}>
        Escalas
      </Title>
      <Flex vertical gap={10}>
        {style.scales.map((s) => {
          const root = resolveDegree(keyInfo, s.on).root;
          return (
            <div key={`${s.type}-${s.on}`}>
              <Text strong>
                {SCALE_NAMES[s.type]} de {root}
              </Text>{' '}
              <Text type="secondary">(sobre o {s.on})</Text>
              <div>
                <Text code>{scaleNotes(root, s.type).join(' – ')}</Text>
              </div>
              <Text type="secondary">{s.when}</Text>
            </div>
          );
        })}
      </Flex>

      <Title level={5} style={{ margin: 0 }}>
        Articulação
      </Title>
      <Bullets items={style.articulation} />

      <Title level={5} style={{ margin: 0 }}>
        Dicas para o trombone
      </Title>
      <Bullets items={style.tromboneTips} />
    </Flex>
  );
}

interface Props {
  /** Tom maior detectado (classe de altura), ou null se ainda não há palpite. */
  detectedMajorPc: number | null;
}

/** Escolha do estilo + teoria do que fazer em cada grau, no tom detectado. */
export function StyleTheoryCard({ detectedMajorPc }: Props) {
  const [data, setData] = useState<StylesResult | null>(null);
  const [styleId, setStyleId] = useState<string | undefined>(loadSavedStyle);
  const [manualPc, setManualPc] = useState<number | 'auto'>('auto');

  useEffect(() => {
    listStyles().then(setData);
  }, []);

  const majorPc = manualPc === 'auto' ? detectedMajorPc : manualPc;
  const keyInfo = majorPc === null ? null : majorKey(majorPc);
  const style = data?.styles.find((s) => s.id === styleId);

  const keyOptions = useMemo(() => {
    const detected = detectedMajorPc === null ? null : majorKey(detectedMajorPc);
    return [
      { value: 'auto' as const, label: detected ? `Automático (${detected.symbol})` : 'Automático (detectado)' },
      ...Array.from({ length: 12 }, (_, pc) => {
        const k = majorKey(pc);
        return { value: pc, label: `${k.symbol} / ${relativeMinor(k).symbol}` };
      }),
    ];
  }, [detectedMajorPc]);

  return (
    <Card
      title="Teoria por estilo"
      extra={
        import.meta.env.DEV &&
        data && (
          <Tag color={data.source === 'api' ? 'green' : 'default'}>
            {data.source === 'api' ? 'dados do banco' : 'dados embutidos'}
          </Tag>
        )
      }
    >
      {!data ? (
        <Flex justify="center">
          <Spin />
        </Flex>
      ) : (
        <Flex vertical gap={16}>
          <Flex gap={8} wrap>
            <Select
              placeholder="Estilo da música"
              value={styleId}
              onChange={(id: string) => {
                setStyleId(id);
                saveStyle(id);
              }}
              options={data.styles.map((s) => ({ value: s.id, label: s.name }))}
              style={{ flex: 1, minWidth: 160 }}
            />
            <Select<number | 'auto'>
              value={manualPc}
              onChange={setManualPc}
              options={keyOptions}
              style={{ flex: 1, minWidth: 160 }}
              aria-label="Tom"
            />
          </Flex>

          {!style ? (
            <Text type="secondary">
              Escolha o estilo da música para ver o que fazer em cada grau: quais graus o estilo usa, onde cabem os
              ataques, escalas e dicas para o trombone.
            </Text>
          ) : !keyInfo ? (
            <Empty description="Ouça a música para descobrir o tom, ou escolha o tom na lista acima." />
          ) : (
            <StyleContent style={style} keyInfo={keyInfo} />
          )}
        </Flex>
      )}
    </Card>
  );
}
