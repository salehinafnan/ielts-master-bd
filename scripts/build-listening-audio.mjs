#!/usr/bin/env node
/**
 * Records a Listening test from its script with the macOS text-to-speech
 * voices, and writes where each part starts back into the test file.
 *
 *   npm run build:listening-audio -- content/tests/listening-mock-1.json
 *
 * The test file needs an "audioBuild" block:
 *   "audioBuild": {
 *     "output": "public/audio/listening-mock-1.m4a",
 *     "rate": 165,                                  // words per minute
 *     "voices": { "Narrator": "Daniel", "Laura": "Moira", ... }
 *   }
 * and a "transcript" on every section: [{ "speaker", "text" } | { "pause": seconds }].
 *
 * This is a working draft recording. For the best practice material, replace
 * the file with one read by human voice actors, keeping the same script and
 * pauses, then update each section's "audioTimestampStart".
 *
 * Needs macOS (say, afconvert). Lines are cached between runs.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAMPLE_RATE = 22050;
const BYTES_PER_SECOND = SAMPLE_RATE * 2; // mono, 16-bit
const GAP_SAME_SPEAKER = 0.3;
const GAP_NEW_SPEAKER = 0.55;

const file = process.argv[2] ?? 'content/tests/listening-mock-1.json';
const testPath = path.resolve(root, file);
const test = JSON.parse(readFileSync(testPath, 'utf8'));
const build = test.audioBuild;
if (!build?.voices || !build?.output) {
  console.error(`${file} has no "audioBuild" block with "voices" and "output".`);
  process.exit(1);
}
if (process.platform !== 'darwin') {
  console.error('This script uses the macOS "say" and "afconvert" commands.');
  process.exit(1);
}

const cacheDir = path.join(os.tmpdir(), 'ielts-tts-cache');
mkdirSync(cacheDir, { recursive: true });

/** Make the script sound right without changing what students read. */
function forSpeech(text) {
  return text
    .replace(/\b([A-Z])(?:-([A-Z]))+\b/g, (m) => m.split('-').join(', '))
    .replace(/\bIELTS\b/g, 'eye-elts')
    .replace(/\bDr\b\.?/g, 'Doctor');
}

/** PCM samples of one spoken line, from the cache or freshly recorded. */
function render(voice, rate, text) {
  const key = createHash('sha1').update(`${voice}|${rate}|${text}`).digest('hex');
  const wav = path.join(cacheDir, `${key}.wav`);
  if (!existsSync(wav)) {
    execFileSync('say', ['-v', voice, '-r', String(rate), '--file-format=WAVE', `--data-format=LEI16@${SAMPLE_RATE}`, '-o', wav, text]);
  }
  return pcmData(readFileSync(wav));
}

/** The "data" chunk of a WAV file. */
function pcmData(buf) {
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const id = buf.toString('ascii', offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === 'data') return buf.subarray(offset + 8, offset + 8 + size);
    offset += 8 + size + (size % 2);
  }
  throw new Error('No audio data in WAV file');
}

function silence(seconds) {
  return Buffer.alloc(Math.round(seconds * SAMPLE_RATE) * 2);
}

function wavFile(pcm) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(BYTES_PER_SECOND, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

const rate = Number(build.rate) || 165;
const chunks = [];
let bytes = 0;
const push = (buf) => {
  chunks.push(buf);
  bytes += buf.length;
};

for (const section of test.content.sections) {
  if (!Array.isArray(section.transcript)) {
    console.error(`Part ${section.sectionNumber} has no transcript.`);
    process.exit(1);
  }
  section.audioTimestampStart = Math.round((bytes / BYTES_PER_SECOND) * 10) / 10;
  let lastSpeaker = null;
  for (const line of section.transcript) {
    if (line.pause) {
      push(silence(line.pause));
      lastSpeaker = null;
      continue;
    }
    const voice = build.voices[line.speaker];
    if (!voice) {
      console.error(`No voice set for speaker "${line.speaker}" in audioBuild.voices.`);
      process.exit(1);
    }
    if (lastSpeaker !== null) push(silence(lastSpeaker === line.speaker ? GAP_SAME_SPEAKER : GAP_NEW_SPEAKER));
    push(render(voice, line.rate ?? rate, forSpeech(line.text)));
    lastSpeaker = line.speaker;
  }
  push(silence(1));
  process.stdout.write(`Part ${section.sectionNumber} starts at ${section.audioTimestampStart}s\n`);
}

const work = path.join(os.tmpdir(), `ielts-listening-${process.pid}`);
mkdirSync(work, { recursive: true });
const wavPath = path.join(work, 'full.wav');
writeFileSync(wavPath, wavFile(Buffer.concat(chunks, bytes)));

const output = path.resolve(root, build.output);
mkdirSync(path.dirname(output), { recursive: true });
execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', String(build.bitrate ?? 40000), wavPath, output]);
rmSync(work, { recursive: true, force: true });

const publicDir = path.join(root, 'public');
if (output.startsWith(publicDir + path.sep)) {
  test.audioUrl = '/' + path.relative(publicDir, output).split(path.sep).join('/');
}
writeFileSync(testPath, JSON.stringify(test, null, 2) + '\n');

const seconds = bytes / BYTES_PER_SECOND;
console.log(`\nWrote ${path.relative(root, output)}: ${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} s`);
console.log(`Updated ${file} (audioUrl and audioTimestampStart). Now run npm run check:content and npm run build:seed.`);
