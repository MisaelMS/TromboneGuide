import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  App as AntApp,
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Flex,
  Row,
  Segmented,
  Select,
  Table,
  Tabs,
  Tag,
  Typography,
  Upload,
} from 'antd';
import {
  AudioOutlined,
  DesktopOutlined,
  FileOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  StopOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import {
  KeyListener,
  micSupported,
  systemAudioSupported,
  type ListenerUpdate,
  type SourceKind,
} from '../audio/keyListener';
import { majorKey, relativeMinor, type Degree, type KeyInfo } from '../music/theory';
import { ChromaBars } from '../components/ChromaBars';
import { SoundWaves } from '../components/SoundWaves';
import { PageHeader } from '../components/PageHeader';

const { Title, Text, Paragraph } = Typography;

// um único "ouvinte" para o app todo: ele guarda o AudioContext, que não deve ser recriado
const listener = new KeyListener();

const WINDOW_OPTIONS = [
  { value: 10, label: 'Últimos 10 s' },
  { value: 20, label: 'Últimos 20 s' },
  { value: 40, label: 'Últimos 40 s' },
  { value: 0, label: 'Desde o início' },
];

/** Ícone em cima e texto embaixo: cabe nas três opções mesmo em tela de celular. */
function sourceLabel(icon: ReactNode, text: string) {
  return (
    <Flex vertical align="center" style={{ paddingBlock: 6, lineHeight: 1.3 }}>
      <span style={{ fontSize: 18 }}>{icon}</span>
      <span>{text}</span>
    </Flex>
  );
}

const STYLE_PREVIEW =['Gospel', 'Samba', 'Pagode', 'MPB', 'Jazz', 'Blues', 'Forró'];

const CONFIDENCE_COLOR ={ alta: 'green', média: 'gold', baixa: 'red' } as const;

/** Segundos mínimos de som antes de mostrar um palpite. */
const MIN_SECONDS = 3;

function describeError(e: unknown): string {
  if (e instanceof DOMException) {
    if (e.name === 'NotAllowedError')
      return 'Permissão negada. Libere o acesso ao microfone (ou ao compartilhamento) nas configurações do navegador e tente de novo.';
    if (e.name === 'NotFoundError') return 'Nenhum microfone encontrado neste aparelho.';
    if (e.name === 'NotReadableError') return 'O microfone está sendo usado por outro app.';
    if (e.name === 'NotSupportedError') return 'Este navegador não permite essa fonte de áudio.';
  }
  return e instanceof Error ? e.message : String(e);
}

const degreeColumns = [
  {
    title: 'Grau',
    dataIndex: 'roman',
    key: 'roman',
    width: 80,
    render: (v: string) => <Tag color="gold">{v}</Tag>,
  },
  {
    title: 'Acorde',
    dataIndex: 'chord',
    key: 'chord',
    width: 90,
    render: (v: string) => <Text strong>{v}</Text>,
  },
  { title: 'Nome', dataIndex: 'name', key: 'name' },
];

function DegreesTable({ keyInfo }: { keyInfo: KeyInfo }) {
  return (
    <Flex vertical gap={12}>
      <Text type="secondary">
        Escala de {keyInfo.name}: <Text strong>{keyInfo.scale.join(' – ')}</Text>
      </Text>
      <Table<Degree>
        size="small"
        pagination={false}
        rowKey="roman"
        columns={degreeColumns}
        dataSource={keyInfo.degrees}
      />
    </Flex>
  );
}

export default function KeyFinderPage() {
  const { message } = AntApp.useApp();
  const audioRef = useRef<HTMLAudioElement>(null);

  const [source, setSource] = useState<SourceKind>('mic');
  const [running, setRunning] = useState(false);
  const [update, setUpdate] = useState<ListenerUpdate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [windowSeconds, setWindowSeconds] = useState(20);
  const [file, setFile] = useState<{ url: string; name: string } | null>(null);

  const canSystem = systemAudioSupported();
  const secure = typeof window !== 'undefined' && window.isSecureContext;

  useEffect(() => {
    listener.onUpdate = setUpdate;
    listener.onEnded = () => {
      setRunning(false);
      message.info('A captura de áudio foi encerrada.');
    };
    return () => listener.stop();
  }, [message]);

  useEffect(() => {
    listener.windowSeconds = windowSeconds === 0 ? Infinity : windowSeconds;
  }, [windowSeconds]);

  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.url);
    },
    [file],
  );

  const stop = () => {
    listener.stop();
    audioRef.current?.pause();
    setRunning(false);
    setUpdate((u) => u && { ...u, levelDb: -100 });
  };

  const start = async () => {
    setError(null);
    try {
      if (source === 'mic') await listener.startMic();
      else if (source === 'system') await listener.startSystem();
      else {
        if (!audioRef.current) throw new Error('Escolha um arquivo de áudio primeiro.');
        await listener.startFile(audioRef.current);
      }
      setRunning(true);
    } catch (e) {
      listener.stop();
      setRunning(false);
      setError(describeError(e));
    }
  };

  const changeSource = (s: SourceKind) => {
    if (running) stop();
    setError(null);
    setSource(s);
  };

  const estimate = update?.estimate ?? null;
  const ready = !!estimate && (update?.analyzedSeconds ?? 0) >= MIN_SECONDS;

  const keys = useMemo(() => {
    if (!estimate) return null;
    const major = majorKey(estimate.best.majorPc);
    return {
      major,
      minor: relativeMinor(major),
      others: estimate.ranking.slice(1, 3).map((c) => {
        const m = majorKey(c.majorPc);
        return `${m.symbol} / ${relativeMinor(m).symbol}`;
      }),
    };
  }, [estimate]);

  const levelDb = update?.levelDb ?? -100;
  const weakSignal = running && levelDb < -50;

  const sourceHelp: Record<SourceKind, string> = {
    mic: 'Deixe o aparelho perto da caixa de som. No iPhone, toque a música pelo alto-falante: com fone de ouvido o microfone não escuta nada.',
    system:
      'Ouve direto o que sai no som do computador (Spotify, YouTube…), sem ruído de ambiente. Funciona no Chrome ou Edge do computador: na janela que abrir escolha "Tela inteira" e marque "Compartilhar áudio do sistema".',
    file: 'Escolha um MP3 ou WAV do aparelho. Bom para testar o algoritmo com músicas cujo tom você já conhece.',
  };

  return (
    <Flex vertical gap={16}>
      <PageHeader
        title="Descobrir o tom"
        subtitle="Toque uma música e veja o tom, a relativa menor e os graus. Notas em Dó (altura real)."
      />

      {!secure && (
        <Alert
          type="warning"
          showIcon
          title="Página sem HTTPS"
          description="O navegador só libera o microfone em páginas HTTPS (ou em localhost)."
        />
      )}

      <Card title="Fonte do áudio">
        <Flex vertical gap={16}>
          <Segmented<SourceKind>
            block
            value={source}
            onChange={changeSource}
            options={[
              { value: 'mic', label: sourceLabel(<AudioOutlined />, 'Microfone'), disabled: !micSupported() },
              { value: 'system', label: sourceLabel(<DesktopOutlined />, 'Som do PC'), disabled: !canSystem },
              { value: 'file', label: sourceLabel(<FileOutlined />, 'Arquivo') },
            ]}
          />
          <Paragraph type="secondary" style={{ margin: 0 }}>
            {sourceHelp[source]}
          </Paragraph>
          {!canSystem && source !== 'file' && (
            <Alert
              type="info"
              showIcon
              title="Som do PC indisponível neste navegador"
              description="No iPhone nenhum app (web ou nativo) consegue ouvir o som de outro app, como o Spotify. Use o microfone."
            />
          )}

          {source === 'file' && (
            <Flex vertical gap={8}>
              <Upload
                accept="audio/*"
                showUploadList={false}
                beforeUpload={(f) => {
                  if (running) stop();
                  setFile({ url: URL.createObjectURL(f), name: f.name });
                  return false;
                }}
              >
                <Button icon={<UploadOutlined />}>{file ? 'Trocar arquivo' : 'Escolher arquivo'}</Button>
              </Upload>
              {file && (
                <>
                  <Text>{file.name}</Text>
                  <audio
                    key={file.url}
                    ref={audioRef}
                    src={file.url}
                    controls
                    onEnded={stop}
                    style={{ width: '100%' }}
                  />
                </>
              )}
            </Flex>
          )}

          <Flex gap={8} wrap align="center">
            {running ? (
              <Button danger type="primary" icon={<StopOutlined />} onClick={stop}>
                Parar
              </Button>
            ) : (
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={start}
                disabled={source === 'file' && !file}
              >
                Começar a ouvir
              </Button>
            )}
            <Button icon={<ReloadOutlined />} onClick={() => listener.reset()}>
              Zerar
            </Button>
            <Select
              value={windowSeconds}
              onChange={setWindowSeconds}
              options={WINDOW_OPTIONS}
              style={{ minWidth: 150 }}
            />
          </Flex>

          <Flex vertical gap={8}>
            <Flex justify="space-between" align="center">
              {running ? (
                <Badge status="processing" text="Ouvindo…" />
              ) : (
                <Badge status="default" text="Parado" />
              )}
              <Text type="secondary">Analisado: {(update?.analyzedSeconds ?? 0).toFixed(0)} s</Text>
            </Flex>
            <SoundWaves analyser={running ? listener.visualizer : null} active={running} />
          </Flex>

          {weakSignal && (
            <Alert type="warning" showIcon title="Som muito baixo: aumente o volume ou aproxime o aparelho." />
          )}
          {error && <Alert type="error" showIcon title={error} closable={{ onClose: () => setError(null) }} />}
        </Flex>
      </Card>

      <Card title="Tom detectado">
        {!ready || !keys || !estimate ? (
          <Empty
            description={
              running ? 'Ouvindo… o palpite aparece após alguns segundos de música.' : 'Comece a ouvir uma música.'
            }
          />
        ) : (
          <Flex vertical gap={16}>
            <Row gutter={[12, 12]}>
              <Col xs={24} sm={12}>
                <Card size="small" style={{ height: '100%' }}>
                  <Text type="secondary">Tom (maior)</Text>
                  <Title level={2} style={{ margin: '4px 0' }}>
                    {keys.major.name} <Tag style={{ fontSize: 16 }}>{keys.major.symbol}</Tag>
                  </Title>
                  {!estimate.minorLikely && <Tag color="gold">Parece o centro da música</Tag>}
                </Card>
              </Col>
              <Col xs={24} sm={12}>
                <Card size="small" style={{ height: '100%' }}>
                  <Text type="secondary">Relativa menor</Text>
                  <Title level={2} style={{ margin: '4px 0' }}>
                    {keys.minor.name} <Tag style={{ fontSize: 16 }}>{keys.minor.symbol}</Tag>
                  </Title>
                  {estimate.minorLikely && <Tag color="gold">Parece o centro da música</Tag>}
                </Card>
              </Col>
            </Row>
            <Flex gap={8} wrap align="center">
              <Text type="secondary">Confiança:</Text>
              <Tag color={CONFIDENCE_COLOR[estimate.confidence]}>{estimate.confidence}</Tag>
              <Text type="secondary">Outras possibilidades: {keys.others.join(' · ')}</Text>
            </Flex>

            <Tabs
              items={[
                {
                  key: 'major',
                  label: `Graus de ${keys.major.symbol}`,
                  children: <DegreesTable keyInfo={keys.major} />,
                },
                {
                  key: 'minor',
                  label: `Graus de ${keys.minor.symbol}`,
                  children: (
                    <Flex vertical gap={12}>
                      <DegreesTable keyInfo={keys.minor} />
                      <Alert
                        type="info"
                        showIcon
                        title={`Na menor harmônica o v vira maior: ${keys.minor.scale[4]} (V). É o acorde que costuma levar de volta para ${keys.minor.symbol}.`}
                      />
                    </Flex>
                  ),
                },
              ]}
            />
          </Flex>
        )}
      </Card>

      <Card title="Notas que mais aparecem">
        <ChromaBars chroma={update?.chroma ?? null} scale={keys?.major.scale ?? null} />
        <Paragraph type="secondary" style={{ margin: '12px 0 0' }}>
          Em dourado, as notas da escala do tom detectado. Se as barras altas forem quase todas douradas, o palpite
          está coerente com o que se ouve.
        </Paragraph>
      </Card>

      <Card
        title={
          <Flex gap={8} align="center">
            Teoria por estilo <Tag color="gold">Em breve</Tag>
          </Flex>
        }
      >
        <Flex vertical gap={12}>
          <Paragraph type="secondary" style={{ margin: 0 }}>
            Com o tom definido, você vai escolher o estilo da música e ver o que fazer em cada grau: quais graus o
            estilo usa, onde cabem ataques, escalas e frases que funcionam.
          </Paragraph>
          <Select
            disabled
            placeholder="Estilo da música"
            options={STYLE_PREVIEW.map((s) => ({ value: s, label: s }))}
            style={{ maxWidth: 280 }}
          />
        </Flex>
      </Card>

      <Text type="secondary" style={{ textAlign: 'center', fontSize: 12 }}>
        O cálculo é feito no próprio aparelho, nenhum áudio é enviado para fora.
      </Text>
    </Flex>
  );
}
