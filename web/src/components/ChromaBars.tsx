import { Flex, Typography, theme } from 'antd';
import { CHROMA_LABELS, pitchClassOf } from '../music/theory';

const BAR_HEIGHT = 120;

interface Props {
  chroma: number[] | null;
  /** Escala do tom detectado: essas notas aparecem destacadas. */
  scale: string[] | null;
}

export function ChromaBars({ chroma, scale }: Props) {
  const { token } = theme.useToken();
  const inScale = new Set(scale?.map(pitchClassOf) ?? []);
  const max = chroma ? Math.max(...chroma) : 0;

  return (
    <Flex gap={4} align="flex-end" style={{ height: BAR_HEIGHT + 24 }}>
      {CHROMA_LABELS.map((label, pc) => {
        const value = chroma && max > 0 ? chroma[pc] / max : 0;
        const highlighted = inScale.has(pc);
        return (
          <Flex key={label} vertical align="center" style={{ flex: 1 }} gap={4}>
            <div
              style={{
                width: '100%',
                height: Math.max(2, value * BAR_HEIGHT),
                background: highlighted ? token.colorPrimary : token.colorFillSecondary,
                borderRadius: token.borderRadiusSM,
                transition: 'height 120ms linear',
              }}
            />
            <Typography.Text style={{ fontSize: 11 }} type={highlighted ? undefined : 'secondary'}>
              {label}
            </Typography.Text>
          </Flex>
        );
      })}
    </Flex>
  );
}
