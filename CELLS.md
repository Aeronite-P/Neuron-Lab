# The three real cells

Chosen on 22 November 2026, **before any result for these cells existed**. At the time of this
commit the files had only been loaded and counted. No simulation of them had been run.

All three come from [NeuroMorpho.Org](https://neuromorpho.org) (version 8.8, released
20 November 2026), in its standardised SWC form (the "CNG version"). The files in `cells/` are
exactly as downloaded; the checksums below let anyone confirm that.

## Licence and required citations

NeuroMorpho.Org's terms of use (<https://neuromorpho.org/useterm.jsp>, read 22 November 2026) say
its content "is licensed under a Creative Commons Attribution 4.0 International License", and ask
that any use include "each and all three citations":

1. the original paper or papers that describe the reconstruction (listed per cell below);
2. the complete name: **NeuroMorpho.Org (RRID:SCR_002145)**;
3. Tecuatl C, Ljungquist B, Ascoli GA (2024) Accelerating the continuous community sharing of
   digital neuromorphology data. *FASEB BioAdvances* 6(7):207–221. doi:10.1096/fba.2024-00048

Optionally, a reconstruction may also be named by its NeuroMorpho.Org ID. The IDs are given below.

The terms also say that browsing and using the data is at the user's own risk.

## The cells

Compartments are counted under the plan's settings (Ra = 100 Ω·cm, cm = 1 µF/cm², d_lambda rule,
0.1 at 100 Hz). "Nodes" adds the zero-area junction points at branch points.

| | R1, smallest | R2, middle | R3, largest |
|---|---|---|---|
| Name | `cnic_001` | `c91662` | `MA349-dSAC` |
| NeuroMorpho.Org ID | NMO_00001 (neuron_id 1) | NMO_00227 (neuron_id 227) | NMO_06222 (neuron_id 6222) |
| Archive | Wearne_Hof | Amaral | Nusser |
| Animal | rhesus monkey | rat (Sprague-Dawley) | rat (Wistar) |
| Region | prefrontal neocortex, layer 3 | hippocampus, CA1 | main olfactory bulb |
| Cell type | pyramidal cell | pyramidal cell | deep short-axon cell (interneuron) |
| What was traced | dendrites and soma, no axon | dendrites, soma and part of the axon | dendrites, soma and axon |
| Samples in the file | 1,274 | 1,510 | 35,190 |
| Sections | 99 | 194 | 3,678 |
| **Compartments** | **319** | **1,108** | **4,974** |
| Nodes | 365 | 1,202 | 6,811 |
| Total neurite length | 4,844 µm | 15,328 µm | 32,732 µm |
| Membrane area | 8,904 µm² | 19,506 µm² | 48,050 µm² |
| Soma in the file | three samples | three samples | three samples |
| Soma as simulated | cylinder, length = diameter = 16.30 µm | cylinder, 17.74 µm | cylinder, 13.59 µm |
| Repairs made by the reader | 52 samples with radius 0 raised to 0.01 µm | none | 5 samples with radius below 0.01 µm raised to 0.01 µm |
| File | `cells/cnic_001.CNG.swc` | `cells/c91662.CNG.swc` | `cells/MA349-dSAC.CNG.swc` |

Original papers (citation 1 for each cell):

- **cnic_001**: Duan H, Wearne SL, Morrison JH, Hof PR (2002) Quantitative analysis of the dendritic
  morphology of corticocortical projection neurons in the macaque monkey association cortex.
  *Neuroscience* 114(2):349–359. doi:10.1016/S0306-4522(02)00305-6. And: Duan H, Wearne SL,
  Rocher AB, Macedo A, Morrison JH, Hof PR (2003) Age-related dendritic and spine changes in
  corticocortically projecting neurons in macaque monkeys. *Cerebral Cortex* 13(9):950–961.
  doi:10.1093/cercor/13.9.950
- **c91662**: Ishizuka N, Cowan WM, Amaral DG (1995) A quantitative analysis of the dendritic
  organization of pyramidal cells in the rat hippocampus. *Journal of Comparative Neurology*
  362(1):17–45. doi:10.1002/cne.903620103
- **MA349-dSAC**: Eyre MD, Antal M, Nusser Z (2008) Distinct deep short-axon cell subtypes of the
  main olfactory bulb provide novel intrabulbar and extrabulbar GABAergic connections. *Journal of
  Neuroscience* 28(33):8217–8229. doi:10.1523/JNEUROSCI.2490-08.2008

Checksums (SHA-256):

    b429b5adc2d5c227e175445016f2c3dbb191f1024c8372bde357daad228b8142  cells/cnic_001.CNG.swc
    61924f6c5c52a28a158e5f163a8143de66b8f85f95346a23a024db429d3a16bd  cells/c91662.CNG.swc
    19f73279d951af85bb312350a89b92800f10469c1b6ce14f3b8b82b4af5eea85  cells/MA349-dSAC.CNG.swc

Download addresses, as the terms describe (archive and name):
`https://neuromorpho.org/dableFiles/<archive in lower case>/CNG version/<name>.CNG.swc`

## How they were chosen

The plan's criteria: from NeuroMorpho.Org in standardised form; loads without being refused; three
clearly different sizes (smallest under 500 compartments, largest over 3,000, middle in between).

Two criteria were **added at selection time**, before any result existed, and are stated here
because they are not in the plan:

- the cell's diameters must be measured (NeuroMorpho's "Diameter" attribute, not "No Diameter"),
  because a cell without measured diameters is not a real shape as far as the cable equation goes;
- the soma must be one sample or three samples, because for a soma given as a chain of samples
  this reader and NEURON's importer attach branches differently (see MODEL.md).

Every file that was downloaded and counted is listed, in the order tried. Nothing else was looked
at for the cells that were not chosen.

| Tried | ID | Outcome |
|---|---|---|
| `cnic_001` (Wearne_Hof) | 1 | 319 compartments. **Chosen as the smallest.** It is the first cell in the database. |
| `n400` (Turner) | 81 | Refused by the reader: the soma is a branched set of 22 samples. |
| `c91662` (Amaral) | 227 | 1,108 compartments. **Chosen as the middle cell.** |
| `Purkinje-slice-ageP35-4`, `Purkinje-slice-ageP43-6` (Dusart) | 10071, 10069 | 622 and 764 compartments. Too small for the largest. |
| `p19`, `p20` (Dendritica) | 891, 892 | Refused: branched somas of 29 and 36 samples. |
| `alxP`, `e4cb2a2`, `e4cb3a1` (Martone) | 861, 864, 865 | 952, 763 and 776 compartments. Too small. |
| `v_e_moto1`, `v_e_moto2` (Burke) | 604, 605 | 2,221 and 2,908 compartments. Under 3,000. |
| `BE71B`, `BE32B` (Kawaguchi) | 7482, 7452 | 1,937 and 2,496 compartments. Under 3,000. |

After those guesses failed to reach 3,000, the largest cell was chosen by a rule instead: list
every reconstruction in the database with 3,000 or more branches (215 of them, from the
morphometry search), go through them in order of database ID, and take the first that meets the
criteria.

| Tried, in ID order | ID | Outcome |
|---|---|---|
| `ca3c-N5-l71-spliced` (Turner) | 187 | Refused: branched soma of 11 samples. |
| `ca3b-N2-l51-spliced` (Turner) | 191 | Refused: branched soma of 30 samples. |
| `l56b-Dendrite-ca3pv-N4-Axon-spliced` (Turner) | 195 | Refused: branched soma of 9 samples. |
| `dCH-cobalt` (Borst) | 1890 | Refused: branched soma of 82 samples. Also no measured diameters. |
| `vCH-cobalt` (Borst) | 1900 | Loads (8,411 compartments), but no measured diameters and a chain soma. Rejected. |
| `Sven-080702-2final` (Gonzalez-Burgos) | 1913 | Loads (9,466 compartments), but no measured diameters. Rejected. |
| `MA349-dSAC` (Nusser) | 6222 | 4,974 compartments, measured diameters, three-sample soma. **Chosen as the largest.** |

What this shows about the reader's limits: of 20 files tried, 7 were refused because their soma is
a branched set of samples. That is a real gap, listed under "What this does not model".

## A caution about the smallest cell

In `cnic_001`, 52 of 1,274 samples have radius 0 in the file. A cable of zero diameter cannot
carry current, so the reader raises them to 0.01 µm (a 0.02 µm diameter) and reports it. Those
stretches are far thinner than any real dendrite. They are kept because the rule was fixed before
the cell was chosen, and because they make a harder numerical test (very large axial resistance
next to ordinary dendrite). They should not be read as anatomy.
