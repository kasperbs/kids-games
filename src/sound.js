// The voice clips and the small sound effects, shared by every game.

import { clips } from './data.js';

const ctx = new (window.AudioContext || window.webkitAudioContext)();
// Keeps the voice audible when an iPad or iPhone is switched to silent.
if (navigator.audioSession) navigator.audioSession.type = 'playback';

const buffers = {};

const TRIES = 3; // a dropped connection should not cost a voice line

// Resolves when every clip has been fetched. A clip that keeps failing is skipped.
export const loaded = Promise.all(Object.keys(clips).map(async (id) => {
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    try {
      const file = await fetch(`audio/${id}.m4a`);
      if (!file.ok) throw new Error(`HTTP ${file.status}`);
      buffers[id] = await ctx.decodeAudioData(await file.arrayBuffer());
      return;
    } catch (problem) {
      if (attempt === TRIES) console.warn(`Sound "${id}" could not be loaded:`, problem);
      else await new Promise((done) => setTimeout(done, 400 * attempt));
    }
  }
}));

// Browsers keep sound off until the page is touched. Call this from a tap.
export function wake() {
  if (ctx.state !== 'running') ctx.resume();
}

let speaking = 0;
let stopSpeaking = null;

export function hush() {
  speaking++;
  stopSpeaking?.();
}

// Says the clips one after another. A newer call cuts an older one short.
// Resolves true when it said everything, false when it was cut short.
export async function say(...ids) {
  hush();
  const mine = speaking;
  for (const id of ids) {
    const buffer = buffers[id];
    if (!buffer) continue;
    await new Promise((done) => {
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      // The timer is a safety net for when the browser has paused the sound.
      const timer = setTimeout(done, (buffer.duration + 1) * 1000);
      stopSpeaking = () => {
        clearTimeout(timer);
        source.onended = null;
        try { source.stop(); } catch { /* already stopped */ }
        done();
      };
      source.onended = stopSpeaking;
      source.start();
    });
    if (mine !== speaking) return false;
    await new Promise((done) => setTimeout(done, 120));
    if (mine !== speaking) return false;
  }
  return true;
}

function tone(frequency, delay, length, volume = 0.07) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

export const bop = () => tone(196, 0, 0.16);
export const tick = () => tone(523, 0, 0.09, 0.05);
export const crunch = () => { tone(330, 0, 0.05); tone(250, 0.06, 0.06); tone(290, 0.13, 0.06); };
export const chime = () => { tone(659, 0, 0.3); tone(880, 0.12, 0.3); tone(1047, 0.24, 0.45); };
export const fanfare = () => {
  [523, 659, 784, 1047].forEach((note, i) => tone(note, i * 0.13, 0.35));
  tone(784, 0.62, 0.2);
  tone(1047, 0.78, 0.8);
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden) ctx.suspend(); else ctx.resume();
});
