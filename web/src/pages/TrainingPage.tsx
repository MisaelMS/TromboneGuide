import { useNavigate } from 'react-router';
import { Button, Card, Flex, Result, Typography, theme } from 'antd';
import { BulbOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { PageHeader } from '../components/PageHeader';

const { Text } = Typography;

/** O que está planejado para a área de estudo (ainda não desenvolvida). */
const PLANNED = [
  { title: 'Campo harmônico de cabeça', text: 'Montar os graus (I, ii, iii, IV, V, vi, vii°) de qualquer tom.' },
  { title: 'Relativas', text: 'Achar a relativa menor de um tom maior, e o contrário, sem pensar.' },
  { title: 'Ouvido', text: 'Reconhecer o I, o IV e o V tocando numa música.' },
  { title: 'Prática no trombone', text: 'Exercícios tocados, com o app conferindo pelo microfone se você acertou.' },
  { title: 'Estilos', text: 'O que fazer em cada grau no gospel, no samba e em outros estilos.' },
];

export default function TrainingPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();

  return (
    <Flex vertical gap={16}>
      <PageHeader
        title="Treino de harmonia"
        subtitle="Exercícios de campo harmônico, graus e percepção para fazer tudo isso sozinho, sem depender do app."
      />

      <Card>
        <Result
          icon={<BulbOutlined style={{ color: token.colorPrimary }} />}
          title="Em breve"
          subTitle="Esta área ainda está sendo desenvolvida. Enquanto isso, use o Descobrir o tom."
          extra={
            <Button type="primary" onClick={() => navigate('/tom')}>
              Ir para Descobrir o tom
            </Button>
          }
        />
      </Card>

      <Card title="O que vem por aí">
        <Flex vertical gap={16}>
          {PLANNED.map((p) => (
            <Flex key={p.title} gap={12} align="flex-start">
              <ClockCircleOutlined style={{ color: token.colorTextTertiary, marginTop: 4 }} />
              <div>
                <Text strong>{p.title}</Text>
                <br />
                <Text type="secondary">{p.text}</Text>
              </div>
            </Flex>
          ))}
        </Flex>
      </Card>
    </Flex>
  );
}
