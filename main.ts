// make.fun Rubik's Cube solver entry: Chen Shuang's min2phase two-phase solver (MIT, see NOTICE), driven with a fixed,
// deterministic probe budget. Every search is bounded by work counts (probe caps), never by the wall clock, so two runs
// on the same input write identical bytes.
//
// For each instance the program first takes a fallback solution and then runs a fixed-budget improvement search,
// keeping whichever answer is shorter:
//   1. solution(facelets, 22, probeMax 1e9, probeMin 0)        -> always answers (at most 22 moves)
//   2. solution(facelets, 21, probeMax 60000, probeMin 40000)  -> keeps probing after its first hit, so it can return
//                                                                 a strictly shorter solution within a bounded budget
// On the practice set this averages 788 points per instance (score 787974) in about 14 s on one core, against the house
// baseline's 585405. A local run:
//   MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const min2phase = require('./min2phase.cjs');

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Fallback search's depth cap: every cube has a two-phase solution this short, found immediately. */
const FALLBACK_DEPTH = 22;
/** Improvement search's depth cap. */
const IMPROVE_DEPTH = 21;
/** Improvement search's work caps in probes: stop trying after probeMax, stop probing for shorter after probeMin. */
const IMPROVE_PROBE_MAX = 60000;
const IMPROVE_PROBE_MIN = 40000;

/** The moves of a solver answer, or null when the answer is an Error string or empty of tokens. */
function movesOf(answer) {
  if (typeof answer !== 'string' || answer.startsWith('Error')) return null;
  const tokens = answer.trim().split(/\s+/).filter((token) => token.length > 0);
  return tokens.length === 0 ? null : tokens;
}

/** The shortest solution this program's fixed policy finds for a cube, as move tokens. */
function solve(facelets) {
  let best = movesOf(new min2phase.Search().solution(facelets, FALLBACK_DEPTH, 1e9, 0, 0));
  const shorter = movesOf(new min2phase.Search().solution(facelets, IMPROVE_DEPTH, IMPROVE_PROBE_MAX, IMPROVE_PROBE_MIN, 0));
  if (shorter !== null && (best === null || shorter.length <= best.length)) best = shorter;
  return best ?? [];
}

min2phase.initFull();

const ids = readdirSync(INPUT_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

for (const id of ids) {
  let moves = [];
  try {
    const facelets = readFileSync(join(INPUT_DIR, id, 'cube.txt'), 'utf8').trim();
    moves = solve(facelets);
  } catch {
    // An unreadable or unparseable instance still gets a well-formed (empty) answer rather than zeroing the whole run.
    moves = [];
  }
  mkdirSync(join(OUTPUT_DIR, id), { recursive: true });
  writeFileSync(join(OUTPUT_DIR, id, 'solution.txt'), moves.join(' ') + '\n');
}
