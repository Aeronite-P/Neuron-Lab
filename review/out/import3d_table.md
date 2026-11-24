| Case | What | Sections (this / NEURON) | Compartments (this / NEURON) | Sections not matched | Total membrane area: relative difference | Neurite length: relative difference | Sites compared | Spikes (this / NEURON) | max \|ΔV\| (mV) | max \|Δt_spike\| (ms) | Verdict (Tight marks) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| S01 | star: eight dendrites of different radius on a one-sample soma | 9 / 9 | 41 / 41 | 0 | 0 | 0 | 9 | 1 1 1 1 1 .. (9) / 1 1 1 1 1 .. (9) | 2.9e-11 | 2.8e-13 | PASS |
| S02 | binary tree five levels deep (31 dendritic sections) | 32 / 32 | 94 / 94 | 0 | 0 | 0 | 32 | 4 4 4 4 4 .. (32) / 4 4 4 4 4 .. (32) | 2.4e-10 | 1.9e-12 | PASS |
| S03 | one unbranched run whose type changes 3, 4, 3, 2 (four sections in a row) | 5 / 5 | 21 / 21 | 0 | 0 | 0 | 5 | 4 4 4 4 4 / 4 4 4 4 4 | 2.7e-10 | 2.8e-12 | PASS |
| S04 | dendrite with radii 0.005, 0 and -1 um (all raised to 0.01) and one of 0.0100001 | 2 / 2 | 44 / 44 | 0 | 1.5e-16 | 0 | 2 | 5 5 / 5 5 | 2.6e-10 | 3.5e-12 | PASS |
| S05 | soma of radius 100 um with a 0.1 um wide dendrite 2 mm long and a 20 um wide one | 3 / 3 | 229 / 229 | 0 | 0 | 0 | 3 | 4 4 4 / 4 4 4 | 2.4e-10 | 4.3e-12 | PASS |
| S06 | a sample repeated at the same place with the same radius, mid-dendrite | 2 / 2 | 10 / 10 | 0 | 0 | 0 | 2 | 4 4 / 4 4 | 3.0e-10 | 2.5e-12 | PASS |
| S07 | a sample repeated at the same place with a different radius (a step in diameter), mid-dendrite | 2 / 2 | 10 / 12 | 0 | 0.119 | 0 | 1 | 4 / 4 | 87.4 | 1.78 | **FAIL** |
| S08 | a branch whose first sample sits on the branch point but has its own, smaller radius | 4 / 4 | 18 / 20 | 0 | 0.0925 | 0 | 3 | 4 4 4 / 4 4 4 | 95.5 | 1.22 | **FAIL** |
| S09a | a section only 0.0001 um long (type change) between two long ones | 4 / 4 | 12 / 12 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 1.6e-9 | 3.2e-12 | PASS |
| S09b | a section only 1e-7 um long and 20 um wide (type change) between two long ones | 4 / 4 | 10 / 10 | 0 | 3.0e-16 | 1.4e-16 | 4 | 1 1 1 1 / 1 1 1 1 | 1.9e-5 | 6.9e-8 | PASS |
| S09c | two branches each only 2e-9 um long and 50 um wide on the end of a trunk, each carrying a long dendrite | 6 / 6 | 12 / 12 | 0 | 1.9e-16 | 0 | 6 | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 1.1e-5 | 0 | PASS |
| S09d | two branches each only 2e-9 um long and 2000 um wide on the end of a trunk, each carrying a long dendrite (a shape with no physical meaning) | 6 / 6 | 8 / 8 | 0 | 0 | 0 | 6 | 0 0 0 0 0 0 / 0 0 0 0 0 0 | 8.4e-6 | 0 | PASS |
| S10 | the first dendrite sample on the soma is itself a branch point (two children) | 4 / 4 | 16 / 16 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 3.6e-10 | 2.8e-12 | PASS |
| S11 | a dendrite that is one lone sample on the soma | 3 / 3 | 9 / 9 | 0 | 0 | 0 | 3 | 4 4 4 / 4 4 4 | 2.4e-10 | 1.9e-12 | PASS |
| S12 | soma given as a chain of 2 samples; one dendrite on each | 3 / 3 | 13 / 13 | 0 | 0.0326 | 0.0465 | 3 | 4 4 4 / 4 4 4 | 71.7 | 0.497 | **FAIL** |
| S13 | soma given as a chain of 5 samples of varying radius; dendrites on the first, the middle and the last | 4 / 4 | 28 / 28 | 0 | 0.0107 | 0.0144 | 4 | 3 3 3 3 / 3 3 3 3 | 26.9 | 0.138 | **FAIL** |
| S14 | three-sample soma in the NeuroMorpho form, three neurites on the root | 4 / 4 | 26 / 26 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 3.1e-10 | 3.1e-12 | PASS |
| S15 | three-sample soma whose two side samples have a smaller radius than the root | 2 / 3 | 6 / 7 | 0 | 0.0798 | 0 | 2 | 4 4 / 4 4 | 83.2 | 1.16 | **FAIL** |
| S16 | three-sample soma with a dendrite hanging from a side sample | 3 / 4 | 11 / 14 | 0 | 0.00444 | 0.00829 | 2 | 4 4 / 4 4 | 13.5 | 0.0642 | **FAIL** |
| S17 | three-sample soma whose side samples are two radii away (soma length is twice its diameter) | 2 / 3 | 6 / 7 | 0 | 0.315 | 0 | 2 | 4 4 / 4 4 | 107 | 6.06 | **FAIL** |
| S18 | the fork cell with its samples listed breadth-first (same shape as the fork, different line order) | 4 / 7 | 28 / 33 | 0 | 0 | 0 | 3 | 4 4 4 / 4 4 4 | 0.587 | 0.00266 | **FAIL** |
| S18b | binary tree three levels deep with its samples listed breadth-first | 8 / 14 | 22 / 28 | 0 | 1.2e-16 | 0 | 8 | 4 4 4 4 4 .. (8) / 4 4 4 4 4 .. (8) | 0.091 | 5.2e-4 | **FAIL** |
| S19 | the fork cell with its lines shuffled (ids kept, parents still have smaller ids) | 4 / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (sample 8: parent 3 comes later in the file; sample 4: parent 3 comes later in the file). This simulator: reads it |
| S20 | a dendrite with a stretch marked type 1 (soma) in the middle, and stretches of type 0, 5 and 7 | 7 / 7 | 27 / 27 | 0 | 0.0508 | 0.127 | 7 | 1 1 1 1 1 .. (7) / 1 1 1 1 1 .. (7) | 26.9 | 0.101 | **FAIL** |
| S21 | five branches on one branch point | 7 / 7 | 37 / 37 | 0 | 0 | 0 | 7 | 4 4 4 4 4 .. (7) / 4 4 4 4 4 .. (7) | 2.3e-10 | 2.1e-12 | PASS |
| S22 | file with Windows line ends, tabs, blank lines, a comment in the middle, numbers like 1e1 and +5.0 | 2 / 2 | 12 / 12 | 0 | 0 | 0 | 2 | 4 4 / 4 4 | 2.7e-10 | 3.0e-12 | PASS |
| S23 | file with a second tree that is not connected to the soma | 2 / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (2 roots (parent -1), not exactly one). This simulator: reads it |
| S24 | coordinates far from the origin with more digits than single precision holds | 4 / 4 | 18 / 18 | 0 | 0 | 0 | 4 | 4 4 4 4 / 4 4 4 4 | 2.3e-10 | 2.1e-12 | PASS |
| S25 | dendrite of 400 samples 0.05 um apart (many tiny pieces) with a radius that wobbles | 2 / 2 | 12 / 12 | 0 | 1.9e-16 | 0 | 2 | 4 4 / 4 4 | 1.9e-10 | 1.9e-12 | PASS |
| S26 | soma given as a chain of 2 samples that are 0.001 um apart (a soma with almost no length) | 2 / 2 | 10 / 10 | 0 | 0.0333 | 0.0333 | 2 | 5 5 / 5 5 | 56.9 | 0.508 | **FAIL** |
| S27 | one-sample soma of radius 0.05 um with a 5 um wide dendrite | 2 / 2 | 10 / 10 | 0 | 0 | 0 | 2 | 5 5 / 5 5 | 1.4e-10 | 2.5e-12 | PASS |
| S28 | one-sample soma away from the origin with the numbers of the real cell MA349-dSAC (x 19.8, radius 6.7964) and one dendrite | 2 / 2 | 10 / 10 | 0 | 1.7e-8 | 0 | 2 | 4 4 / 4 4 | 4.9e-5 | 2.6e-7 | PASS |
| S29 | three-sample NeuroMorpho soma 5 mm from the origin (x 5000.3, radius 5.1234) and one dendrite | 2 / 2 | 10 / 10 | 0 | 7.1e-6 | 0 | 2 | 4 4 / 4 4 | 0.0175 | 9.3e-5 | **FAIL** |
| S29b | one-sample soma 8.6 mm from the origin (x 8585.12, radius 3.0268) and one dendrite | 2 / 2 | 12 / 12 | 0 | 1.8e-5 | 0 | 2 | 4 4 / 4 4 | 0.05 | 2.6e-4 | **FAIL** |
| S30.0 | random tree 1 (21 samples), Ra 250, cm 1.5, 22 C | 4 / 4 | 36 / 36 | 0 | 0 | 0 | 4 | 1 1 1 1 / 1 1 1 1 | 2.7e-11 | 9.1e-14 | PASS |
| S30.1 | random tree 2 (57 samples), Ra 35.4, cm 0.7, 6.3 C | 5 / 5 | 29 / 29 | 0 | 0 | 0 | 5 | 6 6 6 6 6 / 6 6 6 6 6 | 2.5e-10 | 3.7e-12 | PASS |
| S30.2 | random tree 3 (28 samples), Ra 100, cm 1, 12 C | 4 / 4 | 18 / 18 | 0 | 0 | 0 | 4 | 9 9 9 9 / 9 9 9 9 | 4.1e-10 | 3.0e-12 | PASS |
| S30.3 | random tree 4 (58 samples), Ra 100, cm 0.7, 30 C | 6 / 6 | 42 / 42 | 0 | 0 | 0 | 6 | 1 2 2 2 2 2 / 1 2 2 2 2 2 | 2.3e-10 | 5.3e-13 | PASS |
| S30.4 | random tree 5 (9 samples), Ra 35.4, cm 0.7, 12 C | 2 / 2 | 2 / 2 | 0 | 0 | 0 | 2 | 12 12 / 12 12 | 8.9e-10 | 2.7e-12 | PASS |
| S30.5 | random tree 6 (25 samples), Ra 100, cm 1.5, 22 C | 5 / 5 | 25 / 25 | 0 | 0 | 0 | 5 | 1 1 3 2 2 / 1 1 3 2 2 | 8.9e-11 | 7.9e-13 | PASS |
| S30.6 | random tree 7 (33 samples), Ra 100, cm 0.7, 30 C | 4 / 4 | 28 / 28 | 0 | 0 | 0 | 4 | 1 1 1 1 / 1 1 1 1 | 7.6e-11 | 4.6e-14 | PASS |
| S30.7 | random tree 8 (85 samples), Ra 250, cm 0.7, 6.3 C | 6 / 6 | 160 / 160 | 0 | 1.3e-16 | 0 | 6 | 1 1 1 1 1 1 / 1 1 1 1 1 1 | 3.6e-11 | 7.4e-13 | PASS |
| S30.8 | random tree 9 (105 samples), Ra 250, cm 1.5, 22 C | 13 / 13 | 269 / 269 | 0 | 1.4e-16 | 0 | 13 | 1 1 1 2 1 .. (13) / 1 1 1 2 1 .. (13) | 5.2e-11 | 7.0e-13 | PASS |
| S30.9 | random tree 10 (112 samples), Ra 150, cm 1, 12 C | 14 / 14 | 196 / 196 | 0 | 0 | 0 | 14 | 9 9 9 9 9 .. (14) / 9 9 9 9 9 .. (14) | 5.1e-10 | 5.5e-12 | PASS |
| S30.10 | random tree 11 (73 samples), Ra 100, cm 1.5, 30 C | 7 / 7 | 103 / 103 | 0 | 1.4e-16 | 0 | 7 | 1 1 1 1 0 .. (7) / 1 1 1 1 0 .. (7) | 3.2e-11 | 2.0e-13 | PASS |
| S30.11 | random tree 12 (27 samples), Ra 250, cm 1.5, 30 C | 5 / 5 | 27 / 27 | 0 | 0 | 0 | 5 | 1 1 1 1 1 / 1 1 1 1 1 | 2.3e-11 | 1.5e-13 | PASS |
| X01 | the root is a dendrite sample (no soma) | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (the root is of type 3, not 1; the project's reader refuses it: SWC: the root is not a soma sample (type 1). Cells without a soma are not supported.). This simulator: SWC: the root is not a soma sample (type 1). Cells without a soma are not supported. |
| X02 | branched soma: four soma samples, root with three soma children | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (the project's reader refuses it: SWC: the soma is a branched set of 4 samples, which is not supported). This simulator: SWC: the soma is a branched set of 4 samples, which is not supported |
| X03 | soma of five samples in a line with the root in the middle | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (the project's reader refuses it: SWC: the soma is a branched set of 5 samples, which is not supported). This simulator: SWC: the soma is a branched set of 5 samples, which is not supported |
| X04 | a sample names a parent that is not in the file | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (sample 3: parent 9 is not in the file; sample 3: parent id 9 is not smaller). This simulator: SWC: sample 3 names a parent (9) that is not in the file |
| X05 | two soma samples at the same position | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (sample 2: a one-sample section of zero length (it sits on its parent 1); the project's reader refuses it: SWC: the soma samples all sit at one position). This simulator: SWC: the soma samples all sit at one position |
| X06 | root written with parent 0 instead of -1 | refused / not given | | | | | | | | | NOT GIVEN TO NEURON: could crash it (0 roots (parent -1), not exactly one; sample 1: parent 0 is not in the file). This simulator: SWC: sample 1 names a parent (0) that is not in the file |

Tally: 31 PASS, 13 FAIL, 8 NOT GIVEN TO NEURON (of 52 files).
