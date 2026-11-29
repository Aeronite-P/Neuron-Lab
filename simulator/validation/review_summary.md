The brief asked for a fresh-context review that tries to find a case where the two simulators disagree. It was done by a separate AI agent, not a person (see `DISCLOSURE.md`). The agent was told to break the claim, could write only in `review/`, and was not told what the builder expected. Its full report is `review/REVIEW.md`, committed exactly as it delivered it. `./review/run.sh` reruns its cases.

**What it found (22 November 2026, before any fix).** It ran 389 same-compartment cases in both programs and 44 SWC files through both readers. 103 runs disagreed by more than the Tight marks, and 13 files were read differently from NEURON's importer. Grouped by cause:

1. **A current switching on or off exactly at the middle of a time step** (for example 0.2 nA from 10.0125 ms at dt 0.025 ms): up to 24 mV, every spike one step apart. Cause: this simulator worked out the middle of step k as (k + ½)·dt; NEURON keeps a running sum of half-steps, and the rounding of the two lands on opposite sides of such a tie. The validation never tested it, because all its switch times (10 and 60 ms) fall on step boundaries.
2. **Settings that magnify rounding:** a strong current held on at 16 to 23 °C for 300 ms, on simple cells and on two of the real cells. Differences grow from 10⁻⁹ mV to whole spikes (up to 111 mV, one spike more or fewer). NEURON nudged by 10⁻⁹ mV differs from itself just as much, so neither program is wrong, but agreement to 0.001 mV is impossible there.
3. **Currents within about one part in a billion of a firing threshold:** one program fires, the other does not (up to 0.29 mV). At one part in a million away, they agree.
4. **Absurd currents (100 nA or more into one compartment):** this simulator's channel rates overflowed to NaN (not a number) below about −14,000 mV, and **the project's own judge would have scored a NaN trace as a pass**, because `d > m` is false for NaN.
5. **Reading SWC files:** coincident points with different radii (a step in diameter) were merged; three-sample somas were accepted without NeuroMorpho's conditions; a dendrite after a stretch of soma-type samples took the wrong first diameter; soma end points were rounded differently (the cause of the "few parts in 10⁸" difference on the largest cell that this file previously left unexplained); chain-shaped somas and files written breadth-first are split into sections differently.
6. **NEURON itself crashed** (segmentation fault) instead of reporting an error, on one well-formed file whose lines are not in tree order (case S19). Earlier attempts crashed it on similar files. These crashes showed on the owner's screen. Afterwards every file was screened before NEURON saw it, and every NEURON run was guarded so that the review would stop at the first new crash. None occurred.

It also found sentences in this file and in `MODEL.md` that claimed more than the tests showed. They have been corrected.

**What was changed in response** (all in git, after the review's report was committed unchanged):

- **Time is now kept as NEURON keeps it**, as a running sum of half-steps (`sim/solver.js`). Finding 1 is gone: every case with a switch on a step middle now agrees.
- **`exp` is capped as in NEURON's model code** (`sim/hh.js`). Absurd currents no longer produce NaN; up to 10,000 nA the programs now agree.
- **The judge counts NaN as an infinite difference** (`validation/judge.js`).
- **The reader follows NEURON's importer in four more places** (`sim/swc.js`): a repeated point with a different diameter is kept as a step; a three-sample soma is a sphere only under NeuroMorpho's conditions, and otherwise the file is refused; a branch on a soma-type sample takes its own first diameter; soma end points are rounded as NEURON rounds them.
- **The claim's conditions now say what findings 2 and 3 showed** (see "What can be claimed").

The fixes changed no result in groups A to D, R or N beyond the last digits. The largest same-settings difference went from 5.2 × 10⁻⁹ to 5.0 × 10⁻⁹ mV.

**After the fixes, the same review cases** (`./review/run.sh`, 23 November 2026): 362 of 386 same-compartment runs pass and 24 fail. Every remaining failure is of kind 2, kind 3, or a current of 10 million nA, where the voltage reaches millions of millivolts and the difference is rounding in the last digit. On the reader: 36 of 41 files that both programs accept now agree. The 5 that do not are chain-shaped somas (3) and files written breadth-first (2). Both are known differences, listed in `MODEL.md` and the README. 9 files are refused by this simulator (6 malformed files, and 3 three-sample somas that break NeuroMorpho's convention). 2 were not given to NEURON because they could crash it.

**What the review did not test:** NEURON with tables on (beyond group N) or its second-order method; recording or injecting exactly at a section's end or at a branch point; contour somas; other real cells; and the page itself in a browser. Group W and `tools/page_test.js` cover the browser.
