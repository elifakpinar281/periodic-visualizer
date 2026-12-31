import type { ReactionKind } from './data/reactions';
import { useAppStore } from './store';
import type { ChemicalElement } from './types';

let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (!useAppStore.getState().hasSound) {
    return null;
  }
  context ??= new AudioContext();
  return context;
}

function playTone(audio: AudioContext, pitch: number, seconds: number, volume: number) {
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.frequency.value = pitch;
  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + seconds);
}

function playNoise(audio: AudioContext, pitch: number, seconds: number, volume: number) {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 1.5;
  }
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = pitch;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start();
}

export function playSound(kind: ReactionKind, element: ChemicalElement) {
  const audio = getContext();
  if (!audio) {
    return;
  }
  if (kind === 'dent' || kind === 'chips') {
    const pitch = 300 + 3200 / (element.density ?? 8);
    const ring = Math.min((element.melt ?? 900) / 1600, 1.6);
    for (const overtone of [1, 2.76, 5.4]) {
      playTone(audio, pitch * overtone, ring / overtone + 0.08, 0.12 / overtone);
    }
    playNoise(audio, 2600, 0.07, 0.3);
  } else if (kind === 'sparks') {
    playNoise(audio, 5200, 0.7, 0.25);
  } else if (kind === 'flame' || kind === 'water') {
    playNoise(audio, kind === 'water' ? 2400 : 480, 3.6, 0.35);
  } else if (kind === 'discharge') {
    playTone(audio, 100, 0.9, 0.06);
    playNoise(audio, 3800, 0.5, 0.12);
  } else {
    playTone(audio, 240, 0.35, 0.08);
  }
}

export function playClick() {
  const audio = getContext();
  if (audio) {
    playNoise(audio, 3200, 0.012, 0.5);
  }
}
