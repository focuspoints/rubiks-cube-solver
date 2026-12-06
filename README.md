# rubiks-cube-solver

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/focuspoints/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/focuspoints/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A solver for make.fun's `rubiks-cube-solver-01` contest: one run answers a set of ten scrambled 3×3×3 cubes with a
half-turn-metric move string per instance, as short as the search budget allows.

## How it works

`main.ts` reads every instance directory under `$MAKEFUN_INPUT_DIR` (default `/input`), solves
`<id>/cube.txt` — 54 Kociemba facelets — and writes `<id>/solution.txt` under `$MAKEFUN_OUTPUT_DIR` (default
`/output`): space-separated moves such as `R2 U' F`, then a newline.

The solver is Chen Shuang's **min2phase**, the two-phase algorithm of Herbert Kociemba's Cube Explorer, ported to
JavaScript by its author. `min2phase.cjs` is an unmodified copy of the upstream JS port, used under the MIT option of
its MIT OR GPL-3.0 licence; the copyright line and licence text are in `NOTICE`, and `LICENSE` (make.fun's, MIT) covers
the entry itself.

Each cube gets two searches, both bounded by work counts rather than the clock:

1. a fallback `solution(facelets, 22, probeMax 1e9, probeMin 0)`, which always answers (at most 22 moves), so no
   instance is ever left empty;
2. a fixed-budget improvement `solution(facelets, 21, probeMax 60000, probeMin 40000)`, which keeps probing past its
   first hit to find a strictly shorter solution.

The shorter of the two is written. No clock, PRNG or other ambient state feeds into the search, so repeated runs write
byte-identical output.

## Results and requirements

Runs on Node 22 with no dependencies and no network. On the ten practice cubes it solves all of them with lengths
19, 16, 19, 16, 19, 15, 19, 18, 19, 16 — an official-scorer score of **787974** in about 14 s on one core, against the
house baseline's 585405 (lengths 22, 22, 22, 22, 20, 22, 22, 22, 22, 21).

Local run:

```sh
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```
