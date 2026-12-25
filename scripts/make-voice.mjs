#!/usr/bin/env node
// Makes one sound file per spoken line: audio/<clip id>.m4a.
// The lines come from src/data.js. Only new and changed lines are spoken
// again; audio/clips.json remembers what each file says.
//
//   node scripts/make-voice.mjs            new and changed lines
//   node scripts/make-voice.mjs --all      every line again
//   node scripts/make-voice.mjs voice.wav  every line, in the voice of that recording
//
// The voice is Røst, an open Danish voice model that runs on this computer
// (see scripts/roest.py). One-time setup, about 4 GB of downloads:
//
//   uv venv --python 3.11 .venv
//   uv pip install --python .venv/bin/python -r scripts/requirements-voice.txt

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { clips } from '../src/data.js';

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const python = here('../.venv/bin/python');
const audioDir = here('../audio/');
const newDir = here('../audio.new/');
const notes = `${audioDir}clips.json`;

if (!existsSync(python)) {
  console.error('The voice model is not set up. See the top of scripts/make-voice.mjs.');
  process.exit(1);
}

const args = process.argv.slice(2);
const voice = args.find((arg) => arg !== '--all');
const everything = args.length > 0;
const said = existsSync(notes) ? JSON.parse(readFileSync(notes, 'utf8')) : {};
const todo = Object.fromEntries(Object.entries(clips).filter(([id, text]) =>
  everything || said[id] !== text || !existsSync(`${audioDir}${id}.m4a`)));

// New files are made in audio.new/ first, so a failed run leaves audio/ as it was.
rmSync(newDir, { recursive: true, force: true });
if (Object.keys(todo).length) {
  mkdirSync(newDir);
  execFileSync(python, [here('roest.py'), newDir, ...(voice ? [voice] : [])], {
    input: JSON.stringify(todo),
    stdio: ['pipe', 'inherit', 'inherit'],
    env: { ...process.env, HF_HUB_DISABLE_TELEMETRY: '1' },
  });
  mkdirSync(audioDir, { recursive: true });
  for (const id of Object.keys(todo)) {
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '64000', `${newDir}${id}.wav`, `${newDir}${id}.m4a`]);
    renameSync(`${newDir}${id}.m4a`, `${audioDir}${id}.m4a`);
  }
  rmSync(newDir, { recursive: true });
}

// Files for lines that no longer exist are removed.
for (const file of readdirSync(audioDir)) {
  if (file.endsWith('.m4a') && !(file.slice(0, -4) in clips)) rmSync(`${audioDir}${file}`);
}
writeFileSync(notes, `${JSON.stringify(clips, null, 2)}\n`);
console.log(`\n${Object.keys(todo).length} sound files made, ${Object.keys(clips).length} in audio/`);
