import { Howl, Howler } from 'howler';

/**
 * Generates procedural PCM WAV Data URIs so Howler.js works 100% locally with zero 404s.
 * Audio stays strictly OFF until the user explicitly clicks "Enable Sound".
 */
function createToneWav({ freqStart, freqEnd, duration = 0.2, volume = 0.22, type = 'sine' }) {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * duration);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let phase = 0;
  for (let i = 0; i < numSamples; i++) {
    const t = i / numSamples;
    const freq = freqStart + (freqEnd - freqStart) * t;
    phase += (2 * Math.PI * freq) / sampleRate;
    const env = Math.sin(Math.PI * t);
    let sample = 0;
    if (type === 'sine') sample = Math.sin(phase);
    else if (type === 'triangle') sample = (2 / Math.PI) * Math.asin(Math.sin(phase));
    else sample = (Math.random() * 2 - 1) * 0.4 + Math.sin(phase) * 0.6;
    const val = Math.max(-1, Math.min(1, sample * env * volume));
    view.setInt16(44 + i * 2, val * 32767, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return `data:audio/wav;base64,${btoa(binary)}`;
}

let bank = null;

function ensureBank() {
  if (bank || typeof window === 'undefined') return;
  try {
    bank = {
      webShoot: new Howl({
        src: [createToneWav({ freqStart: 780, freqEnd: 240, duration: 0.16, volume: 0.24, type: 'noise' })],
      }),
      swingWhoosh: new Howl({
        src: [createToneWav({ freqStart: 220, freqEnd: 410, duration: 0.24, volume: 0.16, type: 'noise' })],
      }),
      jump: new Howl({
        src: [createToneWav({ freqStart: 240, freqEnd: 510, duration: 0.14, volume: 0.18, type: 'triangle' })],
      }),
      footstep: new Howl({
        src: [createToneWav({ freqStart: 130, freqEnd: 80, duration: 0.06, volume: 0.1, type: 'noise' })],
      }),
      panelOpen: new Howl({
        src: [createToneWav({ freqStart: 440, freqEnd: 880, duration: 0.2, volume: 0.2, type: 'sine' })],
      }),
      checkpoint: new Howl({
        src: [createToneWav({ freqStart: 523, freqEnd: 1046, duration: 0.22, volume: 0.22, type: 'sine' })],
      }),
      heartbeat: new Howl({
        src: [createToneWav({ freqStart: 75, freqEnd: 48, duration: 0.25, volume: 0.28, type: 'sine' })],
      }),
      horrorStinger: new Howl({
        src: [createToneWav({ freqStart: 390, freqEnd: 135, duration: 0.55, volume: 0.26, type: 'noise' })],
      }),
      spookyChime: new Howl({
        src: [createToneWav({ freqStart: 330, freqEnd: 196, duration: 0.42, volume: 0.2, type: 'triangle' })],
      }),
      carnivalAmbience: new Howl({
        src: [createToneWav({ freqStart: 392, freqEnd: 523, duration: 1.4, volume: 0.07, type: 'sine' })],
        loop: true,
      }),
      horrorDrone: new Howl({
        src: [createToneWav({ freqStart: 92, freqEnd: 84, duration: 1.8, volume: 0.09, type: 'triangle' })],
        loop: true,
      }),
      chainClack: new Howl({
        src: [createToneWav({ freqStart: 280, freqEnd: 140, duration: 0.07, volume: 0.24, type: 'triangle' })],
      }),
      ringCollect: new Howl({
        src: [createToneWav({ freqStart: 660, freqEnd: 1320, duration: 0.2, volume: 0.25, type: 'sine' })],
      }),
      crowdCheer: new Howl({
        src: [createToneWav({ freqStart: 520, freqEnd: 680, duration: 0.65, volume: 0.14, type: 'noise' })],
      }),
      victoryFanfare: new Howl({
        src: [createToneWav({ freqStart: 523, freqEnd: 1046, duration: 0.55, volume: 0.26, type: 'triangle' })],
      }),
      windRush: new Howl({
        src: [createToneWav({ freqStart: 180, freqEnd: 240, duration: 0.85, volume: 0.18, type: 'noise' })],
        loop: true,
      }),
      thunder: new Howl({
        src: [createToneWav({ freqStart: 120, freqEnd: 42, duration: 0.95, volume: 0.28, type: 'noise' })],
      }),
      doorCreak: new Howl({
        src: [createToneWav({ freqStart: 240, freqEnd: 310, duration: 0.35, volume: 0.14, type: 'triangle' })],
      }),
      doorSlam: new Howl({
        src: [createToneWav({ freqStart: 145, freqEnd: 45, duration: 0.28, volume: 0.3, type: 'noise' })],
      }),
      whisper: new Howl({
        src: [createToneWav({ freqStart: 580, freqEnd: 420, duration: 0.45, volume: 0.12, type: 'noise' })],
      }),
      ghostLaugh: new Howl({
        src: [createToneWav({ freqStart: 690, freqEnd: 460, duration: 0.52, volume: 0.16, type: 'triangle' })],
      }),
      musicBox: new Howl({
        src: [createToneWav({ freqStart: 880, freqEnd: 784, duration: 0.6, volume: 0.15, type: 'sine' })],
      }),
      poltergeist: new Howl({
        src: [createToneWav({ freqStart: 195, freqEnd: 95, duration: 0.32, volume: 0.22, type: 'noise' })],
      }),
      webStun: new Howl({
        src: [createToneWav({ freqStart: 520, freqEnd: 980, duration: 0.24, volume: 0.26, type: 'sine' })],
      }),
      ghostScream: new Howl({
        src: [createToneWav({ freqStart: 880, freqEnd: 260, duration: 0.72, volume: 0.34, type: 'noise' })],
      }),
      trapSnap: new Howl({
        src: [createToneWav({ freqStart: 360, freqEnd: 90, duration: 0.2, volume: 0.3, type: 'triangle' })],
      }),
      distantFootsteps: new Howl({
        src: [createToneWav({ freqStart: 135, freqEnd: 65, duration: 0.26, volume: 0.22, type: 'triangle' })],
      }),
      hauntedCreak: new Howl({
        src: [createToneWav({ freqStart: 210, freqEnd: 275, duration: 0.65, volume: 0.14, type: 'triangle' })],
      }),
    };
  } catch {
    bank = {};
  }
}

export function updateAudioListener(pos, yaw = 0) {
  if (typeof window === 'undefined') return;
  try {
    if (typeof Howler.pos === 'function') {
      Howler.pos(pos[0], pos[1], pos[2]);
    }
    if (typeof Howler.orientation === 'function') {
      Howler.orientation(-Math.sin(yaw), 0, -Math.cos(yaw), 0, 1, 0);
    }
  } catch {
    // ignore spatial audio fallback
  }
}

export function playSpatialSound(name, worldPos, enabled = false, reduceScares = false) {
  if (!enabled) return;
  if (reduceScares && (name === 'horrorStinger' || name === 'ghostScream' || name === 'heartbeat')) return;
  ensureBank();
  try {
    const howl = bank?.[name];
    if (!howl) return;
    const id = howl.play();
    if (worldPos && typeof howl.pos === 'function') {
      howl.pos(worldPos[0], worldPos[1], worldPos[2], id);
    }
    if (typeof howl.pannerAttr === 'function') {
      howl.pannerAttr(
        { panningModel: 'HRTF', refDistance: 2.2, rolloffFactor: 1.35, distanceModel: 'inverse', maxDistance: 28 },
        id
      );
    }
  } catch {
    // ignore
  }
}

export function setWindRush(active, intensity = 0.5, enabled = false) {
  if (typeof window === 'undefined') return;
  ensureBank();
  try {
    const howl = bank?.windRush;
    if (!howl) return;
    if (!enabled || !active) {
      if (howl.playing()) howl.stop();
      return;
    }
    const vol = Math.max(0.02, Math.min(0.28, intensity * 0.28));
    howl.volume(vol);
    if (!howl.playing()) howl.play();
  } catch {
    // ignore
  }
}

export function playSound(name, enabled = false, reduceScares = false) {
  if (!enabled) return;
  if (
    reduceScares &&
    (name === 'horrorStinger' || name === 'ghostScream' || name === 'heartbeat' || name === 'trapSnap')
  ) {
    return;
  }
  ensureBank();
  try {
    bank?.[name]?.play();
  } catch {
    // ignore before unlock
  }
}

export function syncAmbience(enabled, zone, reduceScares) {
  if (typeof window === 'undefined') return;
  ensureBank();
  try {
    Howler.mute(!enabled);
    if (typeof Howler.volume === 'function') {
      Howler.volume(reduceScares ? 0.45 : 1.0);
    }
    if (!enabled) {
      bank?.carnivalAmbience?.stop();
      bank?.horrorDrone?.stop();
      return;
    }
    if (zone === 'haunted') {
      bank?.carnivalAmbience?.stop();
      if (!bank?.horrorDrone?.playing()) {
        bank?.horrorDrone?.volume(reduceScares ? 0.04 : 0.09);
        bank?.horrorDrone?.play();
      }
    } else {
      bank?.horrorDrone?.stop();
      if (!bank?.carnivalAmbience?.playing()) {
        bank?.carnivalAmbience?.play();
      }
    }
  } catch {
    // ignore
  }
}

export function setGlobalMute(muted) {
  try {
    Howler.mute(muted);
  } catch {
    // ignore
  }
}
