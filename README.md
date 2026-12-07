# Rubik's Cube solver (make.fun rubiks-cube-solver-01)

One program answers 10 scrambled 3x3 cubes in a single run, writing
`/output/<id>/solution.txt` for each instance.

## Approach

- Primary solver: `min2phase` (Chen Shuang, MIT), a two-phase solver.
  `main.ts` asks for a solution at depth 18 with a small fixed probe budget,
  then falls back to depth 19 with a larger budget, then depth 21.
  A solution is accepted only if every token is a legal half-turn-metric move.
- Fallback solver: the kit's own `two-phase` reference (cubejs, MIT), used only
  if min2phase returns no valid answer.
- Determinism: all search limits are fixed node/probe counts, never wall-clock
  time, so two executions write byte-identical files.

## Practice score

With the official practice set and checker:

- score 787,974 / 1,000,000 (10/10 answered)
- house baseline: 585,405

## Licences

- `LICENSE`: MIT (this entry's driver).
- `MIN2PHASE-LICENSE`: MIT, min2phase by Chen Shuang.
- `CUBEJS-NOTICE`: MIT notices for the kit's cubejs-derived two-phase baseline.
