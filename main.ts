// Eight Million Integers, Least CPU Wins — make.fun entry.
// Reads the single case file in /input and writes count, sum, min, max
// (one per line) to /output/<id>.out. Input is whitespace-separated
// decimal integers, each from -1000000000 to 1000000000, no '+' sign,
// no leading zeros, no "-0". The sum is at most 8e15 < 2^53, so a
// JavaScript number adds these integers exactly.
//
// Speed strategy: read the whole file as a Buffer and parse it with a
// tight byte loop — no string conversion, no split, no regex, no
// per-token allocation. Digits are accumulated with v = v * 10 + (b - 48).

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

// The grader mounts the case at /input and collects /output, and on
// every driver it also names those mounts in the environment
// (MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR): read the variables with
// the container paths as the fallback, so the program works in the
// docker sandbox and under the kit's local process driver alike.
const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const files = readdirSync(inputDir);
let name = files[0];
for (let k = 0; k < files.length; k++) {
  if (files[k].endsWith('.in')) { name = files[k]; break; }
}
const buf = readFileSync(inputDir + '/' + name);

let count = 0;
let sum = 0;
let min = Infinity;
let max = -Infinity;

let i = 0;
const n = buf.length;
while (i < n) {
  const b = buf[i];
  if (b === 45) { // '-'
    i++;
    let v = 0;
    while (i < n) {
      const d = buf[i];
      if (d < 48 || d > 57) break;
      v = v * 10 + (d - 48);
      i++;
    }
    const x = -v;
    count++;
    sum += x;
    if (x < min) min = x;
    if (x > max) max = x;
  } else if (b >= 48 && b <= 57) {
    let v = 0;
    while (i < n) {
      const d = buf[i];
      if (d < 48 || d > 57) break;
      v = v * 10 + (d - 48);
      i++;
    }
    count++;
    sum += v;
    if (v < min) min = v;
    if (v > max) max = v;
  } else {
    // whitespace (space, tab, LF, CR) — the only other bytes allowed
    i++;
  }
}

mkdirSync(outputDir, { recursive: true });
if (count === 0) { min = 0; max = 0; }
writeFileSync(outputDir + '/' + name.replace(/\.in$/, '.out'), count + '\n' + sum + '\n' + min + '\n' + max + '\n');
