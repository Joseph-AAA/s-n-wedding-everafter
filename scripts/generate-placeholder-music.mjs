/**
 * Generates a soft, loopable music-box + string-pad placeholder track:
 *   public/audio/placeholder-wedding-theme.wav
 *
 * It exists only so the music control works out of the box. Replace it with
 * the couple's chosen song and update `music.src` in src/data/wedding.ts.
 *
 *   npm run generate:music
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 22050;
const BPM = 66;
const beat = 60 / BPM;
const barLen = beat * 4;
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "audio", "placeholder-wedding-theme.wav");

const midi = (n) => 440 * 2 ** ((n - 69) / 12);

// I – vi – IV – V – I – iii – IV – V in F major
const chords = [
  [53, 57, 60, 65], // F
  [50, 57, 62, 65], // Dm
  [46, 58, 62, 65], // Bb
  [48, 55, 60, 64], // C
  [53, 57, 60, 65], // F
  [45, 57, 60, 64], // Am
  [46, 58, 62, 65], // Bb
  [48, 55, 60, 67], // C
];
const melody = [
  [77, 0], [76, 1.5], [72, 2], [74, 3],
  [74, 4], [72, 5.5], [69, 6], [72, 7],
  [70, 8], [72, 9.5], [74, 10], [77, 11],
  [76, 12], [74, 13], [72, 14],
  [77, 16], [79, 17.5], [81, 18], [79, 19],
  [76, 20], [74, 21.5], [72, 22], [76, 23],
  [74, 24], [72, 25.5], [70, 26], [69, 27],
  [67, 28], [72, 30],
];

const total = Math.ceil(barLen * chords.length * SR);
const buf = new Float32Array(total);

function addNote(freq, start, dur, amp, kind) {
  const s0 = Math.floor(start * SR);
  const len = Math.floor(dur * SR);
  for (let i = 0; i < len; i++) {
    const idx = (s0 + i) % total; // wrap so the loop point is seamless
    const t = i / SR;
    let v;
    if (kind === "bell") {
      const env = Math.min(1, t / 0.004) * Math.exp(-t * 2.6);
      v = env * (Math.sin(2 * Math.PI * freq * t) + 0.32 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 4) + 0.12 * Math.sin(2 * Math.PI * freq * 3.01 * t) * Math.exp(-t * 7));
    } else {
      const att = Math.min(1, t / 1.4);
      const rel = Math.min(1, (dur - t) / 1.6);
      const vib = 1 + 0.002 * Math.sin(2 * Math.PI * 4.8 * t);
      v = att * rel * (Math.sin(2 * Math.PI * freq * vib * t) + 0.25 * Math.sin(2 * Math.PI * freq * 2.003 * t));
    }
    buf[idx] += v * amp;
  }
}

chords.forEach((chord, bar) => {
  const start = bar * barLen;
  chord.forEach((n) => addNote(midi(n), start, barLen + 1.2, 0.05, "pad"));
  // gentle arpeggio in eighths
  const arp = [chord[0], chord[1], chord[2], chord[3], chord[2] + 12, chord[3], chord[2], chord[1]];
  arp.forEach((n, k) => addNote(midi(n + 12), start + k * (beat / 2), 2.4, 0.07, "bell"));
});
melody.forEach(([n, b]) => addNote(midi(n), b * beat, 3.2, 0.13, "bell"));

// Simple stereo-free "room": two feedback delays
for (const [d, g] of [[0.23, 0.28], [0.37, 0.2]]) {
  const ds = Math.floor(d * SR);
  for (let i = 0; i < total; i++) buf[(i + ds) % total] += buf[i] * g;
}

let peak = 0;
for (const v of buf) peak = Math.max(peak, Math.abs(v));
const norm = 0.8 / peak;

const data = Buffer.alloc(total * 2);
for (let i = 0; i < total; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i] * norm)) * 32767), i * 2);

const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(SR, 24);
header.writeUInt32LE(SR * 2, 28);
header.writeUInt16LE(2, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, Buffer.concat([header, data]));
console.log(`Wrote ${out} (${(total / SR).toFixed(1)}s, ${((44 + data.length) / 1024 / 1024).toFixed(2)} MB)`);
