"""Review: how far off are spike times at dt = 0.025 ms, outside the three cases VALIDATION.md measured?

VALIDATION.md says "at dt = 0.025 ms the spike times of both are off by 0.0348 to 0.254 ms". That range comes
from three cases (C4, D2, R1.3; at most 4 spikes, 6.3 C). Here the same measurement (NEURON fixed step at
dt = 0.025 ms, tables off, against NEURON's variable-step method with absolute tolerance 1e-10) is made on a
one-compartment cell (the validation's cell "comp20") with more spikes or a higher temperature.
Only NEURON is used. Writes review/out/diag_accuracy.md.
Run:  .venv/bin/python review/diag_accuracy.py
"""
import os
import numpy as np
from neuron import h

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")


def spikes(t, v, th=-20.0):
    i = np.where((v[:-1] < th) & (v[1:] >= th))[0]
    return t[i] + (th - v[i]) / (v[i + 1] - v[i]) * (t[i + 1] - t[i])


def run(celsius, amp, dur, tstop, method):
    soma = h.Section(name="soma")
    soma.L = soma.diam = 20
    soma.Ra = 100
    soma.cm = 1
    soma.insert("hh")
    h.celsius = celsius
    h.usetable_hh = 0
    h.secondorder = 0
    ic = h.IClamp(soma(0.5))
    ic.delay, ic.dur, ic.amp = 10, dur, amp
    cv = h.CVode()
    if method == "fixed":
        cv.active(0)
        h.dt = 0.025
        tv = h.Vector().record(h._ref_t)
        vv = h.Vector().record(soma(0.5)._ref_v)
        h.finitialize(-65)
        for _ in range(int(round(tstop / 0.025))):
            h.fadvance()
    else:
        cv.active(1)
        cv.rtol(0)
        cv.atol(1e-10)
        tv = h.Vector().record(h._ref_t, 0.001)
        vv = h.Vector().record(soma(0.5)._ref_v, 0.001)
        h.finitialize(-65)
        cv.event(10, cv.re_init)
        cv.event(10 + dur, cv.re_init)
        cv.solve(tstop)
        cv.active(0)
    return spikes(tv.as_numpy().copy(), vv.as_numpy().copy())


rows = ["| Case | Spikes (fixed step / variable step) | Spike-time error of the first spike (ms) | of the last spike (ms) | largest (ms) |", "|---|---|---|---|---|"]
for what, celsius, amp, dur, tstop in [
    ("C4 of the validation: 0.2 nA, 6.3 C, 50 ms current, 100 ms", 6.3, 0.2, 50, 100),
    ("C5 of the validation: 0.2 nA, 16.3 C, 50 ms current, 100 ms", 16.3, 0.2, 50, 100),
    ("0.2 nA held on, 6.3 C, 300 ms", 6.3, 0.2, 1e9, 300),
    ("0.2 nA held on, 6.3 C, 2000 ms (the page's longest run)", 6.3, 0.2, 1e9, 2000),
    ("0.3 nA held on, 20 C, 300 ms", 20, 0.3, 1e9, 300),
]:
    a = run(celsius, amp, dur, tstop, "fixed")
    b = run(celsius, amp, dur, tstop, "cvode")
    if len(a) == len(b) and len(a):
        e = np.abs(a - b)
        rows.append("| %s | %d / %d | %.3g | %.3g | %.3g |" % (what, len(a), len(b), e[0], e[-1], e.max()))
    else:
        n = min(len(a), len(b))
        e = np.abs(a[:n] - b[:n])
        rows.append("| %s | %d / %d | %s | spike counts differ | %s over the first %d |" % (what, len(a), len(b), "%.3g" % e[0] if n else "n/a", "%.3g" % e.max() if n else "n/a", n))
with open(os.path.join(OUT, "diag_accuracy.md"), "w") as f:
    f.write("\n".join(rows) + "\n")
print("\n".join(rows))
