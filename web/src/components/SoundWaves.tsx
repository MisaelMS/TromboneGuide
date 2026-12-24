import { useEffect, useRef } from 'react';
import { theme } from 'antd';

interface Props {
  analyser: AnalyserNode | null;
  /** Enquanto true as barras seguem o som; ao desligar, descem até ficarem paradas. */
  active: boolean;
  height?: number;
}

const BAR_WIDTH = 4;
const BAR_GAP = 3;
const MIN_BAR = 3;
const LOW_HZ = 80;
const HIGH_HZ = 6000;

/** Barras que sobem e descem com o som: mostra que o app está ouvindo. */
export function SoundWaves({ analyser, active, height = 72 }: Props) {
  const { token } = theme.useToken();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const levelsRef = useRef<Float32Array>(new Float32Array(0));
  const colorsRef = useRef({ on: token.colorPrimary, off: token.colorFillSecondary });
  useEffect(() => {
    colorsRef.current = { on: token.colorPrimary, off: token.colorFillSecondary };
  }, [token.colorPrimary, token.colorFillSecondary]);

  // ajusta a resolução do canvas à largura disponível e à densidade da tela
  useEffect(() => {
    const canvas = canvasRef.current!;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(height * dpr);
      const bars = Math.max(8, Math.floor((canvas.clientWidth + BAR_GAP) / (BAR_WIDTH + BAR_GAP)));
      if (levelsRef.current.length !== bars) levelsRef.current = new Float32Array(bars);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => observer.disconnect();
  }, [height]);

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const dpr = window.devicePixelRatio || 1;
    const levels = levelsRef.current;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const total = levels.length * (BAR_WIDTH + BAR_GAP) - BAR_GAP;
    const x0 = (w - total) / 2;
    for (let i = 0; i < levels.length; i++) {
      const v = levels[i];
      const barH = Math.max(MIN_BAR, v * (h - 4));
      ctx.fillStyle = v > 0.02 ? colorsRef.current.on : colorsRef.current.off;
      ctx.globalAlpha = 0.45 + 0.55 * Math.min(1, v * 1.5);
      ctx.beginPath();
      ctx.roundRect(x0 + i * (BAR_WIDTH + BAR_GAP), (h - barH) / 2, BAR_WIDTH, barH, BAR_WIDTH / 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  useEffect(() => {
    let frame = 0;
    const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const loop = () => {
      const levels = levelsRef.current;
      const bars = levels.length;
      let moving = false;

      if (active && analyser && data) {
        analyser.getByteFrequencyData(data);
        const binHz = analyser.context.sampleRate / analyser.fftSize;
        for (let i = 0; i < bars; i++) {
          // faixas em escala logarítmica: graves e agudos ocupam espaço parecido
          const f0 = LOW_HZ * (HIGH_HZ / LOW_HZ) ** (i / bars);
          const f1 = LOW_HZ * (HIGH_HZ / LOW_HZ) ** ((i + 1) / bars);
          const k0 = Math.floor(f0 / binHz);
          const k1 = Math.max(k0 + 1, Math.ceil(f1 / binHz));
          let peak = 0;
          for (let k = k0; k < k1 && k < data.length; k++) peak = Math.max(peak, data[k]);
          const target = peak / 255;
          // sobe rápido, desce devagar: fica com cara de onda
          levels[i] = target > levels[i] ? target : levels[i] * 0.88 + target * 0.12;
        }
        moving = true;
      } else {
        for (let i = 0; i < bars; i++) {
          levels[i] *= 0.85;
          if (levels[i] > 0.005) moving = true;
          else levels[i] = 0;
        }
      }

      draw();
      if (moving) frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active, analyser]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={active ? 'Ondas sonoras: ouvindo' : 'Ondas sonoras: parado'}
      style={{ width: '100%', height, display: 'block' }}
    />
  );
}
