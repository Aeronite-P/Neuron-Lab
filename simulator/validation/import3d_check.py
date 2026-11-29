"""Added later (not in VALIDATION_PLAN.md): NEURON reads the SWC files itself.

In the planned tests NEURON builds each cell from sections this simulator wrote out. That shows
the two solve the same compartments the same way, but not that this simulator's reading of an SWC
file is the one a NEURON user would get. Here NEURON's own importer (Import3D) reads each real
cell's file, NEURON picks its own compartment counts with its own d_lambda rule, and case R.3
(all active, soma, twice threshold) is run on that cell.

The only thing passed from this simulator is (a) the stimulus and recording places, matched to
NEURON's sections by the 3D position of each section's last point, and (b) the same repair the
reader makes: radii below 0.01 um are raised to 0.01 um before NEURON reads the file, because
NEURON cannot build a section of zero diameter.

Writes validation/out/neuron/import3d.json and one trace file per cell.
Run:  .venv/bin/python validation/import3d_check.py
"""
import json
import os

import numpy as np
from neuron import h

h.load_file("stdlib.hoc")
h.load_file("import3d.hoc")

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
NOUT = os.path.join(OUT, "neuron")
MIN_RADIUS = 0.01


class Cell:
    pass


def repaired_copy(src, dst):
    """The SWC file with radii below MIN_RADIUS raised to it. Everything else is copied as is."""
    n = 0
    with open(src) as f, open(dst, "w") as g:
        for line in f:
            s = line.strip()
            if s and not s.startswith("#"):
                p = s.split()
                if float(p[5]) < MIN_RADIUS:
                    p[5] = repr(MIN_RADIUS)
                    n += 1
                    line = " ".join(p) + "\n"
            g.write(line)
    return n


def last_point(sec):
    k = int(h.n3d(sec=sec)) - 1
    return (h.x3d(k, sec=sec), h.y3d(k, sec=sec), h.z3d(k, sec=sec))


def main():
    with open(os.path.join(HERE, "cases.json")) as f:
        spec = json.load(f)
    with open(os.path.join(OUT, "runs.json")) as f:
        runs = {r["id"]: r for r in json.load(f)["runs"]}
    os.makedirs(os.path.join(OUT, "import3d"), exist_ok=True)
    report = {}
    for rc in spec["realCells"]["cells"]:
        run = runs[rc["id"] + ".3"]
        with open(os.path.join(OUT, "cells", run["cell"] + ".json")) as f:
            mine = json.load(f)
        src = os.path.join(HERE, "..", spec["cells"][rc["cell"]]["file"])
        dst = os.path.join(OUT, "import3d", rc["cell"] + ".swc")
        raised = repaired_copy(src, dst)

        reader = h.Import3d_SWC_read()
        reader.quiet = 1
        reader.input(dst)
        gui = h.Import3d_GUI(reader, False)
        cell = Cell()
        gui.instantiate(cell)
        secs = list(cell.all)
        rule = mine["dLambdaRule"]
        for sec in secs:
            sec.Ra = mine["Ra"]
            sec.cm = mine["cm"]
            sec.nseg = int((sec.L / (rule["dLambda"] * h.lambda_f(rule["freq"], sec=sec)) + 0.9) / 2) * 2 + 1
            sec.insert("hh")
            sec.ena = mine["ena"]
            sec.ek = mine["ek"]

        # match sections by the position of their last 3D point
        by_end = {}
        clash = 0
        for sec in secs:
            key = last_point(sec)
            if key in by_end:
                clash += 1
            by_end[key] = sec
        matched, unmatched, nseg_diff = {}, 0, 0
        max_len, max_area = 0.0, 0.0
        rel = lambda a, b: abs(a - b) / max(abs(a), abs(b))
        for s in mine["sections"]:
            sec = by_end.get(tuple(s["pts"][-1][:3]))
            if s["id"] == 0:
                sec = cell.soma[0]   # the soma is drawn along a different axis; match it by name
            if sec is None:
                unmatched += 1
                continue
            matched[s["id"]] = sec
            if sec.nseg != s["nseg"]:
                nseg_diff += 1
            max_len = max(max_len, rel(sec.L, s["L"]))
            max_area = max(max_area, rel(sum(seg.area() for seg in sec), sum(s["area"])))
        total_mine = sum(sum(s["area"]) for s in mine["sections"])
        total_nrn = sum(seg.area() for sec in secs for seg in sec)
        entry = {
            "cell": rc["cell"], "radiiRaised": raised,
            "sectionsThis": len(mine["sections"]), "sectionsNeuron": len(secs),
            "somaSectionsNeuron": len(list(cell.soma)),
            "compartmentsThis": sum(s["nseg"] for s in mine["sections"]),
            "compartmentsNeuron": sum(sec.nseg for sec in secs),
            "unmatchedSections": unmatched, "endPointClashes": clash,
            "sectionsWithDifferentCompartmentCount": nseg_diff,
            "maxRelDiffSectionLength": max_len, "maxRelDiffSectionArea": max_area,
            "totalAreaThis_um2": total_mine, "totalAreaNeuron_um2": total_nrn,
            "relDiffTotalArea": rel(total_mine, total_nrn),
        }

        # the same run as R.3, on NEURON's own build, if every place can be found
        places = [run["stim"]] + run["record"]
        if all(p["sec"] in matched and matched[p["sec"]].nseg == p["nseg"] for p in places):
            at = lambda p: matched[p["sec"]]((p["seg"] + 0.5) / p["nseg"])
            h.celsius = run["celsius"]
            h.secondorder = 0
            h.usetable_hh = 0
            ic = h.IClamp(at(run["stim"]))
            ic.delay, ic.dur, ic.amp = run["stim"]["delay"], run["stim"]["dur"], run["stim"]["amp"]
            h.CVode().active(0)
            h.dt = run["dt"]
            tv = h.Vector().record(h._ref_t)
            vs = [h.Vector().record(at(p)._ref_v) for p in run["record"]]
            h.finitialize(run["vInit"])
            for _ in range(int(round(run["tstop"] / run["dt"]))):
                h.fadvance()
            arr = np.vstack([tv.as_numpy().copy()] + [v.as_numpy().copy() for v in vs]).astype("<f8")
            fname = "import3d_%s.f64" % rc["id"]
            arr.tofile(os.path.join(NOUT, fname))
            entry.update(ran=True, run=run["id"], file=fname, rows=int(arr.shape[0]), n=int(arr.shape[1]))
            del ic
        else:
            entry.update(ran=False, why="a stimulus or recording place could not be matched")
        report[rc["id"]] = entry
        print("import3d: %s  sections %d / %d  compartments %d / %d  unmatched %d  area diff %.1e  ran %s" % (
            rc["cell"], entry["sectionsThis"], entry["sectionsNeuron"], entry["compartmentsThis"],
            entry["compartmentsNeuron"], unmatched, entry["relDiffTotalArea"], entry["ran"]))
        cell = None
        secs = matched = by_end = None
    with open(os.path.join(NOUT, "import3d.json"), "w") as f:
        json.dump(report, f, indent=1)


if __name__ == "__main__":
    main()
