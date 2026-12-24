import { useNavigate } from 'react-router';
import { Badge, Button, Card, Col, Flex, Row, Typography, theme } from 'antd';
import { AudioOutlined, BulbOutlined, RightOutlined } from '@ant-design/icons';
import './HomePage.css';

const { Title, Text, Paragraph } = Typography;

export default function HomePage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();

  return (
    <Flex vertical align="center" gap={40} style={{ paddingBlock: 24 }}>
      <Flex vertical align="center" gap={4} style={{ textAlign: 'center' }}>
        <Title level={2} style={{ margin: 0 }}>
          Toque junto com qualquer música
        </Title>
        <Text type="secondary">O app escuta a música, descobre o tom e mostra o caminho no trombone.</Text>
      </Flex>

      {/* botão central: leva para a função principal */}
      <div className="home-main-button" style={{ ['--ring-color' as string]: token.colorPrimary }}>
        <Button
          type="primary"
          shape="circle"
          aria-label="Descobrir o tom"
          onClick={() => navigate('/tom')}
          style={{ width: 200, height: 200, boxShadow: `0 0 40px ${token.colorPrimary}55` }}
        >
          <Flex vertical align="center" gap={8}>
            <AudioOutlined style={{ fontSize: 56 }} />
            <span style={{ fontSize: 17, fontWeight: 600 }}>Descobrir o tom</span>
          </Flex>
        </Button>
      </div>

      <Row gutter={[16, 16]} style={{ width: '100%' }}>
        <Col xs={24} sm={12}>
          <Card hoverable onClick={() => navigate('/tom')} style={{ height: '100%' }}>
            <Flex vertical gap={8}>
              <Flex justify="space-between" align="center">
                <Text strong style={{ fontSize: 16 }}>
                  <AudioOutlined style={{ color: token.colorPrimary }} /> Descobrir o tom
                </Text>
                <RightOutlined />
              </Flex>
              <Paragraph type="secondary" style={{ margin: 0 }}>
                Ouve a música, mostra o tom, a relativa menor e os graus do campo harmônico.
              </Paragraph>
            </Flex>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Badge.Ribbon text="Em breve" color="gold">
            <Card hoverable onClick={() => navigate('/aprender')} style={{ height: '100%' }}>
              <Flex vertical gap={8}>
                <Text strong style={{ fontSize: 16 }}>
                  <BulbOutlined style={{ color: token.colorPrimary }} /> Aprender de cabeça
                </Text>
                <Paragraph type="secondary" style={{ margin: 0 }}>
                  Exercícios práticos para achar o tom e os graus sozinho, sem depender do app.
                </Paragraph>
              </Flex>
            </Card>
          </Badge.Ribbon>
        </Col>
      </Row>
    </Flex>
  );
}
