# How it works, in plain words

This file explains what the page computes and how it was checked, for someone who knows neurons
but not numerical methods. Each technical term is defined in a short parenthesis the first time
it appears. The exact equations and every unit are in `MODEL.md`. The numbers are in
`VALIDATION.md`.

## What you see on the page

A real neuron's shape, drawn in 3D and coloured by its membrane voltage (the electrical
potential of the inside of the cell relative to the outside, in millivolts). You place an
electrode (here, a point where a steady current is pushed into the cell), press Run, and watch
the voltage change everywhere in the cell over a tenth of a second. Recording points draw the
voltage at chosen places as traces (voltage plotted against time).

Nothing is played back from a recording. The voltages are computed while you watch, in your own
browser, by the files in `sim/`.

## The cell is cut into compartments

Voltage is different in different parts of a neuron, so the cell is cut into many short pieces
called compartments (stretches of dendrite or axon short enough that the voltage is nearly the
same along each one). Each compartment has one voltage. The three real cells here have 319,
1,108 and 4,974 compartments.

How short is short enough? The page uses NEURON's "d_lambda rule" (a rule of thumb: no
compartment may be longer than one tenth of the length constant at 100 Hz, where the length
constant is the distance over which a voltage signal fades to about a third along that
dendrite). Thin branches get shorter compartments than thick ones.

## What happens in each compartment

Three things move charge onto or off a compartment's membrane:

1. **Channels in the membrane.** The page uses the Hodgkin–Huxley model (the 1952 description of
   the sodium, potassium and leak currents of the squid giant axon). Sodium channels open fast
   when the voltage rises and let positive charge in, which is the upstroke of a spike (a brief,
   all-or-nothing jump in voltage, also called an action potential). Potassium channels open
   more slowly and let positive charge out, which brings the voltage back down. The leak is a
   small steady current that pulls the voltage toward rest. How open each kind of channel is at a
   given moment is tracked by three numbers between 0 and 1 called gates (m and h for sodium, n
   for potassium).
2. **Current along the inside of the cell.** If one compartment is at a higher voltage than its
   neighbour, current flows between them through the cytoplasm. How easily depends on the axial
   resistance (the resistance of the cell's interior along its length: high for thin branches,
   low for thick ones).
3. **The electrode**, if it sits on that compartment and is switched on.

The membrane also stores charge, like a small capacitor (a device that holds charge in
proportion to voltage). Putting these together gives the cable equation (the rule that says how
fast each compartment's voltage changes, given its channels, its neighbours and any injected
current). "Passive" membrane means membrane with only the leak: no sodium or potassium channels,
so no spikes of its own.

## Stepping forward in time

The computer cannot follow time continuously. It moves in small time steps (here 0.025 ms, a
fortieth of a millisecond) and at each step works out the voltages a moment later.

The method used is the implicit Euler method (a way of taking a time step in which the new
voltages are found by solving equations that involve the new voltages themselves, which keeps
the calculation stable however stiff the cell is). "Stable" here means small errors do not blow
up. Its price is accuracy: it is a first-order method (a method whose error is proportional to
the time step, so halving the step halves the error).

Each step needs one equation per compartment, all linked to their neighbours. Because a neuron
is a tree with no loops, these equations can be solved exactly in two passes, tips to soma and
back, by the Hines method (an ordering of the compartments, parent before child, that makes this
possible). The work grows only in proportion to the number of compartments, which is why a cell
of several thousand compartments runs in a browser.

This is the same scheme NEURON (the standard research simulator for neurons with detailed
shapes) uses by default. That was a deliberate choice, explained in the next section.

## Where the shape comes from

Cell shapes come as SWC files (a plain text format in which each line is one measured point of
the neuron: its position, its radius and which point it hangs from). The three cells are from
NeuroMorpho.Org (a public database of traced neuron shapes). `CELLS.md` gives their sources, the
licence and the citations the database asks for.

Reading such a file involves choices: how to treat the cell body, where each branch starts, what
to do with a point whose radius is recorded as zero. The reader follows NEURON's own importer's
rules for the common cases, and a test confirms that NEURON, reading the same three files
itself, builds the same cell. For two unusual kinds of file (a cell body drawn as a chain of
points, and files listed in an unusual order) the two readers still differ, and that is stated.

## How it was checked

The aim was not to show the page looks right. It was to show, with numbers, that the code
computes what it should. Two different questions were kept apart.

**Does the method give the right answer?** For two simple cases the exact answer is known as a
formula: a single passive compartment, and a passive cylinder (the textbook "cable"). The
simulator was compared with those formulas. It was also run with the time step halved again and
again, to confirm the error halves each time, as it should for a first-order method.

**Does this code solve the same equations as NEURON?** Both programs were given the same cell,
cut into the same compartments, with the same time step, and their voltages were compared at
every step: from a single compartment, to a ball and stick (a soma with one dendrite), to a
fork, to the three real cells, with different current strengths, with each channel type
blocked, and at different temperatures. Before any voltage was compared, every compartment's
membrane area and axial resistance were compared too.

The pass marks (called thresholds in the plan) were written down and committed before any
comparison was run, in `VALIDATION_PLAN.md`. They were not changed afterwards.

One setting needs explaining. NEURON normally looks up the channel rates in a lookup table (a
list of precomputed values, used to save time, with a small rounding error of its own) instead
of computing them exactly. This simulator computes them exactly. For the main comparison
NEURON's tables were switched off, so that the comparison measures the two programs and not the
table. The comparison with tables left on was done separately.

## What the results say

- With the same settings, the two programs agree to about a billionth of a millivolt on every
  cell tested. The pass mark was a thousandth of a millivolt.
- Against the exact formulas, the error at the usual time step is under a tenth of a percent of
  the voltage change, and it halves when the time step is halved.
- Four controls put a small mistake into the simulator on purpose (for example, a leak
  potential wrong by a hundredth of a millivolt). The comparison caught all four. This matters
  because a test that cannot fail proves nothing.
- The page's code, run in a real browser, gives the same numbers as the same code run outside
  the browser.

## What failed

Two planned tests failed, one failure was found and fixed, and a separate review found more.

- **Lookup tables on (tests N2 and N3).** Against NEURON as most people run it, spike times
  drift apart by 0.03 to 0.07 ms over a tenth of a second, more than the one time step the plan
  allowed. The same drift appears between NEURON and itself when only its tables are switched on
  or off, so it comes from NEURON's table, but the estimate made beforehand was too small and
  the tests are recorded as failed.
- **Geometry on the real cells, first run.** Compartment areas differed from NEURON's by a few
  parts in a hundred million, against a pass mark of one part in a billion. The cause was a
  difference in how the two programs round numbers when measuring lengths. It was fixed and
  everything was rerun. Both the failure and the fix are in the record.
- **The attempt to break it.** A separate AI agent tried hundreds of unusual cases. It found a
  difference in how the two programs add up time (which mattered only when a current switched
  exactly halfway through a time step), a case where absurd currents gave "not a number" and
  the judge would have let it pass, and four ways of reading cell files that differed from
  NEURON's. Those were fixed. It also found settings where the cell itself magnifies the
  smallest rounding difference until whole spikes differ. NEURON does the same against itself
  there, so that is a limit of what any comparison can show, and it is now part of the stated
  conditions.

## What can and cannot be said

**Can be said:** the simulator runs entirely in the browser and agrees with NEURON 9.0.2 to
within the numbers in `VALIDATION.md` on these cells under these conditions.

**Cannot be said:**

- That it is the only or the earliest tool of its kind. Others exist and are named in the README.
- That it matches NEURON under conditions that were not tested.
- That it is a realistic model of these particular cells. The shapes are real; the channels are
  the squid's, the same everywhere on the cell, and real neurons have many more kinds.
- Anything about health or medicine. It is a teaching tool.
