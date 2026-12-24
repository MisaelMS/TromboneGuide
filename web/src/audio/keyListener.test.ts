import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KeyListener } from './keyListener';

// Simulações mínimas do Web Audio e do getUserMedia, só o que o KeyListener usa.

function fakeNode() {
  return { connect: vi.fn(), disconnect: vi.fn() };
}

class FakeAudioContext {
  sampleRate = 48000;
  destination = fakeNode();
  resume = vi.fn(async () => {});
  createAnalyser() {
    return {
      ...fakeNode(),
      fftSize: 2048,
      frequencyBinCount: 1024,
      smoothingTimeConstant: 0,
      minDecibels: -100,
      maxDecibels: -30,
      getFloatTimeDomainData: vi.fn(),
      getFloatFrequencyData: vi.fn(),
    };
  }
  createMediaStreamSource = vi.fn(() => fakeNode());
}

function fakeStream(kinds: ('audio' | 'video')[] = ['audio']) {
  const tracks = kinds.map((kind) => ({ kind, stop: vi.fn(), addEventListener: vi.fn() }));
  return {
    tracks,
    getTracks: () => tracks,
    getAudioTracks: () => tracks.filter((t) => t.kind === 'audio'),
    getVideoTracks: () => tracks.filter((t) => t.kind === 'video'),
  };
}

let streams: ReturnType<typeof fakeStream>[];

beforeEach(() => {
  streams = [];
  vi.stubGlobal('AudioContext', FakeAudioContext);
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('navigator', {
    mediaDevices: {
      getUserMedia: vi.fn(async () => {
        const s = fakeStream();
        streams.push(s);
        return s;
      }),
      getDisplayMedia: vi.fn(async () => {
        const s = fakeStream(['video', 'audio']);
        streams.push(s);
        return s;
      }),
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('KeyListener', () => {
  it('não desliga o microfone logo depois de abrir', async () => {
    const l = new KeyListener();
    await l.startMic();
    expect(l.running).toBe(true);
    expect(streams[0].tracks[0].stop).not.toHaveBeenCalled();
    l.stop();
    expect(streams[0].tracks[0].stop).toHaveBeenCalled();
  });

  it('não desliga o som do PC logo depois de abrir', async () => {
    const l = new KeyListener();
    await l.startSystem();
    expect(l.running).toBe(true);
    for (const t of streams[0].tracks) expect(t.stop).not.toHaveBeenCalled();
    l.stop();
  });

  it('ao reiniciar, desliga só o microfone anterior', async () => {
    const l = new KeyListener();
    await l.startMic();
    await l.startMic();
    expect(streams[0].tracks[0].stop).toHaveBeenCalled();
    expect(streams[1].tracks[0].stop).not.toHaveBeenCalled();
    l.stop();
  });
});
