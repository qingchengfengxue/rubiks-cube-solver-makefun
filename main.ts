// Deterministic 3x3 solver for make.fun rubiks-cube-solver-01.
// Primary: min2phase's two-phase search with a fixed maxDepth and probe budget
// (node/probe counts, never the clock) to find short solutions.
// Fallback: the kit's two-phase solver with a fixed node budget.
// Every decision is made from fixed budgets and cube bytes, so two runs write
// byte-identical answers.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const require = createRequire(import.meta.url);
const min2phase = require('./min2phase.js');

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MOVE = /^(?:[URFDLB]|[URFDLB]2|[URFDLB]')$/;
const tokens = (s) => (typeof s === 'string' ? s.trim().split(/\s+/).filter(Boolean) : []);
const valid = (s) => tokens(s).length > 0 && tokens(s).every((t) => MOVE.test(t));
const len = (s) => tokens(s).length;

min2phase.initFull();
initTables();

for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  let best = '';

  // min2phase: try shallower first; a bounded probe count keeps runtime fixed.
  for (const [depth, probe] of [[18, 20000], [19, 1000000], [21, 1]]) {
    const s = new min2phase.Search().solution(facelets, depth, probe);
    if (valid(s) && (!best || len(s) < len(best))) best = s;
    if (best && len(best) <= 16) break;
  }

  // Guaranteed fallback from the kit's solver if min2phase never answered.
  if (!best) {
    const cube = Cube.fromFacelets(facelets);
    best = (solve(cube, { maxLength: 22, first: true }).moves ?? []).map(moveName).join(' ');
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), tokens(best).join(' ') + '\n');
}
