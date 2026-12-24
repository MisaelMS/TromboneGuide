// Escuta uma fonte de áudio (microfone, áudio do sistema ou arquivo),
// acumula o cromagrama ao longo do tempo e estima o tom.

import { estimateKey, type KeyEstimate } from '../music/keyDetection';
import { rms, spectrumToChroma } from './chroma';

export type SourceKind = 'mic' | 'system' | 'file';

export interface ListenerUpdate {
  /** Cromagrama acumulado, normalizado (soma = 1). */
  chroma: number[];
  estimate: KeyEstimate | null;
  /** Nível de entrada em dBFS (-100 = silêncio). */
  levelDb: number;
  /** Segundos de áudio com som (acima do limiar) já analisados. */
  analyzedSeconds: number;
}

const FFT_SIZE = 16384;
const FRAME_MS = 100;
const SILENCE_RMS = 0.002; // ~ -54 dBFS

/** Sem tratamento de voz: ele distorce música (corta graves, "abafa" sons contínuos). */
const RAW_AUDIO: MediaTrackConstraints = {
  echoCancellation: false,
  noiseSuppression: false,
  autoGainControl: false,
};

export function systemAudioSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia;
}

export function micSupported(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
}

export class KeyListener {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  /** Analisador separado, menor e suavizado, só para desenhar as ondas na tela. */
  private vizAnalyser: AnalyserNode | null = null;
  private source: AudioNode | null = null;
  private stream: MediaStream | null = null;
  private timer: number | null = null;
  private readonly mediaSources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();

  private acc = new Float64Array(12);
  private analyzedSeconds = 0;
  /** Segundos de memória; Infinity = considera tudo desde o início. */
  windowSeconds = 20;

  onUpdate: (u: ListenerUpdate) => void = () => {};
  /** Chamado quando a fonte termina sozinha (ex.: usuário parou o compartilhamento). */
  onEnded: () => void = () => {};

  get running(): boolean {
    return this.timer !== null;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      // um único contexto para a vida da página: um <audio> só pode ser
      // ligado a um contexto, então recriá-lo quebraria a fonte "arquivo"
      this.ctx = new AudioContext();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = FFT_SIZE;
      this.analyser.smoothingTimeConstant = 0;
      this.vizAnalyser = this.ctx.createAnalyser();
      this.vizAnalyser.fftSize = 2048;
      this.vizAnalyser.smoothingTimeConstant = 0.75;
      // faixa mais larga que o padrão (-100..-30 dB) para as barras não saturarem
      this.vizAnalyser.minDecibels = -90;
      this.vizAnalyser.maxDecibels = -10;
    }
    return this.ctx;
  }

  /** Analisador para visualização (null antes da primeira captura). */
  get visualizer(): AnalyserNode | null {
    return this.vizAnalyser;
  }

  async startMic(): Promise<void> {
    const ctx = this.ensureContext();
    await ctx.resume(); // precisa vir de um toque do usuário (iOS)
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { ...RAW_AUDIO, channelCount: 1 },
    });
    this.attachStream(stream);
  }

  async startSystem(): Promise<void> {
    const ctx = this.ensureContext();
    await ctx.resume();
    const options = {
      video: true, // o Chrome exige vídeo para oferecer o áudio
      audio: RAW_AUDIO,
      systemAudio: 'include',
    } as DisplayMediaStreamOptions;
    const stream = await navigator.mediaDevices.getDisplayMedia(options);
    if (stream.getAudioTracks().length === 0) {
      stream.getTracks().forEach((t) => t.stop());
      throw new Error(
        'Nenhum áudio foi compartilhado. Escolha "Tela inteira" e marque "Compartilhar áudio do sistema".',
      );
    }
    // o vídeo não é usado, mas fica aberto: em alguns navegadores pará-lo
    // encerra o compartilhamento inteiro (é parado junto com o áudio em stop())
    this.attachStream(stream);
  }

  async startFile(el: HTMLMediaElement): Promise<void> {
    const ctx = this.ensureContext();
    await ctx.resume();
    let node = this.mediaSources.get(el);
    if (!node) {
      node = ctx.createMediaElementSource(el);
      node.connect(ctx.destination); // continua tocando nos alto-falantes
      this.mediaSources.set(el, node);
    }
    this.connect(node);
    await el.play();
  }

  private attachStream(stream: MediaStream) {
    stream.getAudioTracks().forEach((t) => t.addEventListener('ended', () => this.handleEnded()));
    this.connect(this.ensureContext().createMediaStreamSource(stream), stream);
  }

  private connect(node: AudioNode, stream: MediaStream | null = null) {
    // primeiro desliga a fonte ANTERIOR; só depois guarda a nova
    // (guardar antes fazia o microfone recém-aberto ser desligado na hora)
    this.stopSourceOnly();
    this.stream = stream;
    this.source = node;
    node.connect(this.analyser!);
    node.connect(this.vizAnalyser!);
    this.timer = window.setInterval(() => this.tick(), FRAME_MS);
  }

  private handleEnded() {
    this.stop();
    this.onEnded();
  }

  private tick() {
    const analyser = this.analyser!;
    const time = new Float32Array(analyser.fftSize);
    analyser.getFloatTimeDomainData(time);
    const level = rms(time);
    const levelDb = level > 0 ? Math.max(-100, 20 * Math.log10(level)) : -100;

    if (level >= SILENCE_RMS) {
      const spectrum = new Float32Array(analyser.frequencyBinCount);
      analyser.getFloatFrequencyData(spectrum);
      const frame = spectrumToChroma(spectrum, this.ctx!.sampleRate, analyser.fftSize);
      if (frame) {
        const dt = FRAME_MS / 1000;
        const decay = Number.isFinite(this.windowSeconds) ? Math.exp(-dt / this.windowSeconds) : 1;
        for (let i = 0; i < 12; i++) this.acc[i] = this.acc[i] * decay + frame[i];
        this.analyzedSeconds += dt;
      }
    }
    this.emit(levelDb);
  }

  private emit(levelDb: number) {
    let total = 0;
    for (let i = 0; i < 12; i++) total += this.acc[i];
    const chroma = Array.from(this.acc, (v) => (total > 0 ? v / total : 0));
    this.onUpdate({
      chroma,
      estimate: total > 0 ? estimateKey(chroma) : null,
      levelDb,
      analyzedSeconds: this.analyzedSeconds,
    });
  }

  reset() {
    this.acc = new Float64Array(12);
    this.analyzedSeconds = 0;
    this.emit(-100);
  }

  private stopSourceOnly() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    for (const target of [this.analyser, this.vizAnalyser]) {
      if (!this.source || !target) continue;
      try {
        this.source.disconnect(target);
      } catch {
        // já desconectado
      }
    }
    this.source = null;
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }

  stop() {
    this.stopSourceOnly();
  }
}
