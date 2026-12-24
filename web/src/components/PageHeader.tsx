import { Typography } from 'antd';

interface Props {
  title: string;
  subtitle?: string;
}

/** Título padrão das páginas internas. */
export function PageHeader({ title, subtitle }: Props) {
  return (
    <div>
      <Typography.Title level={3} style={{ marginBottom: 4 }}>
        {title}
      </Typography.Title>
      {subtitle && <Typography.Text type="secondary">{subtitle}</Typography.Text>}
    </div>
  );
}
