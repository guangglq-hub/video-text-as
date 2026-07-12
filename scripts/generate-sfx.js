#!/usr/bin/env node
// Generate polished WAV sound effects — layered harmonics, ADSR, simulated room
import { writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('public/sfx', { recursive: true });

const SR = 44100;

function writeWav(filename, samples) {
  // Normalize to prevent clipping
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.9 / peak : 1;
  const buf = Buffer.alloc(44 + samples.length * 2);
  let off = 0;
  buf.write('RIFF', off); off += 4;
  buf.writeUInt32LE(36 + samples.length * 2, off); off += 4;
  buf.write('WAVE', off); off += 4;
  buf.write('fmt ', off); off += 4;
  buf.writeUInt32LE(16, off); off += 4;
  buf.writeUInt16LE(1, off); off += 2;
  buf.writeUInt16LE(1, off); off += 2;
  buf.writeUInt32LE(SR, off); off += 4;
  buf.writeUInt32LE(SR * 2, off); off += 4;
  buf.writeUInt16LE(2, off); off += 2;
  buf.writeUInt16LE(16, off); off += 2;
  buf.write('data', off); off += 4;
  buf.writeUInt32LE(samples.length * 2, off); off += 4;
  for (const s of samples) {
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(s * gain * 32767))), off);
    off += 2;
  }
  writeFileSync(`public/sfx/${filename}`, buf);
  const ms = (samples.length / SR * 1000).toFixed(0);
  console.log(`  public/sfx/${filename} (${ms}ms, peak=${(peak*100).toFixed(0)}%)`);
}

// Simple reverb: mix in delayed+decayed copies
function addRoom(samples, mix = 0.15, delay = 800, decay = 0.3) {
  const result = [...samples];
  const d = Math.floor(delay / 1000 * SR);
  for (let i = 0; i < samples.length; i++) {
    if (i + d < result.length) result[i + d] += samples[i] * mix;
  }
  // second reflection
  const d2 = Math.floor(delay * 1.6 / 1000 * SR);
  for (let i = 0; i < samples.length; i++) {
    if (i + d2 < result.length) result[i + d2] += samples[i] * mix * decay;
  }
  return result;
}

// ── pop: crisp UI pop — layered sine + fast decay (60ms) ──
{
  const dur = 0.06;
  const samples = [];
  for (let i = 0; i < SR * dur; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 70);
    const f1 = Math.sin(2 * Math.PI * 600 * t) * env * 0.5;
    const f2 = Math.sin(2 * Math.PI * 1200 * t) * (1 - Math.exp(-t * 200)) * Math.exp(-t * 50) * 0.35;
    const f3 = Math.sin(2 * Math.PI * 2400 * t) * (1 - Math.exp(-t * 300)) * Math.exp(-t * 40) * 0.15;
    samples.push(f1 + f2 + f3);
  }
  writeWav('pop.wav', addRoom(samples, 0.12, 500, 0.2));
}

// ── click: sharp UI click — very short, bright (8ms) ──
{
  const dur = 0.008;
  const samples = [];
  for (let i = 0; i < SR * dur; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 500);
    const f1 = Math.sin(2 * Math.PI * 2000 * t) * env * 0.6;
    const f2 = Math.sin(2 * Math.PI * 4000 * t) * env * 0.3;
    samples.push(f1 + f2);
  }
  writeWav('click.wav', samples);
}

// ── whoosh: smooth airy sweep (120ms) ──
{
  const dur = 0.12;
  const samples = [];
  for (let i = 0; i < SR * dur; i++) {
    const t = i / SR;
    const env = Math.sin(Math.PI * t / dur) * 0.7;
    const freq = 300 + Math.pow(t / dur, 0.5) * 3000;
    const f1 = Math.sin(2 * Math.PI * freq * t) * env * 0.5;
    // Noise component
    const noise = (Math.random() * 2 - 1);
    const noiseEnv = Math.sin(Math.PI * t / dur) * 0.15;
    // Bandpass-like via sine modulation
    const band = noise * Math.sin(2 * Math.PI * freq * 1.3 * t) * noiseEnv;
    samples.push(f1 + band);
  }
  writeWav('whoosh.wav', addRoom(samples, 0.1, 300, 0.15));
}

// ── impact: deep thump + high sparkle (120ms) ──
{
  const dur = 0.12;
  const samples = [];
  for (let i = 0; i < SR * dur; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 25);
    const sub = Math.sin(2 * Math.PI * 55 * t) * env * 0.9;
    const mid = Math.sin(2 * Math.PI * 150 * t) * Math.exp(-t * 40) * 0.4;
    const click = (Math.random() * 2 - 1) * Math.exp(-t * 80) * 0.2;
    // High sparkle on attack
    const sparkle = Math.sin(2 * Math.PI * 3000 * t) * Math.exp(-t * 120) * 0.15;
    samples.push(sub + mid + click + sparkle);
  }
  writeWav('impact.wav', addRoom(samples, 0.08, 600, 0.25));
}

// ── type: mechanical key click (12ms) ──
{
  const dur = 0.012;
  const samples = [];
  for (let i = 0; i < SR * dur; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 350);
    const f1 = Math.sin(2 * Math.PI * 1800 * t) * env * 0.45;
    const f2 = Math.sin(2 * Math.PI * 3500 * t) * env * 0.25;
    const noise = (Math.random() * 2 - 1) * Math.exp(-t * 250) * 0.15;
    samples.push(f1 + f2 + noise);
  }
  writeWav('type.wav', samples);
}

// ── ding: bell-like chime — layered harmonics, long decay (250ms) ──
{
  const dur = 0.25;
  const samples = [];
  for (let i = 0; i < SR * dur; i++) {
    const t = i / SR;
    const env = Math.exp(-t * 10);
    // Harmonic series like a bell
    const f1 = Math.sin(2 * Math.PI * 800 * t) * env * 0.4;
    const f2 = Math.sin(2 * Math.PI * 1600 * t) * env * 0.25;
    const f3 = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 15) * 0.15;
    const f4 = Math.sin(2 * Math.PI * 3200 * t) * Math.exp(-t * 20) * 0.08;
    // Slight pitch bend on attack
    const bend = 1 + (1 - Math.exp(-t * 50)) * 0.03;
    const f5 = Math.sin(2 * Math.PI * 1200 * bend * t) * env * 0.2;
    samples.push(f1 + f2 + f3 + f4 + f5);
  }
  writeWav('ding.wav', addRoom(samples, 0.2, 400, 0.4));
}

// ── swoosh: fast sharp slide — rising pitch (70ms) ──
{
  const dur = 0.07;
  const samples = [];
  for (let i = 0; i < SR * dur; i++) {
    const t = i / SR;
    const env = Math.sin(Math.PI * t / dur) * 0.6;
    const freq = 500 + Math.pow(t / dur, 0.3) * 5000;
    const f1 = Math.sin(2 * Math.PI * freq * t) * env * 0.55;
    const noise = (Math.random() * 2 - 1) * env * 0.08;
    samples.push(f1 + noise);
  }
  writeWav('swoosh.wav', samples);
}

console.log('\nDone! 7 polished SFX → public/sfx/');
