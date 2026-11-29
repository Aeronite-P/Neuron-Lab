"""Reference runs in NEURON.

Reads validation/out/runs.json and validation/out/cells/*.json (written by export.js) and writes
  validation/out/neuron/<run>.f64      float64 rows: time, then the voltage at each recorded site
  validation/out/neuron/index.json     one entry per run, plus the versions used
  validation/out/neuron/geom_<cell>.json   NEURON's own areas, axial resistances and d_lambda counts

Each cell is built from the exported sections (3D points, compartments per section). Nothing is
re-derived from an SWC file here.

Settings for every fixed-step run: the default first-order implicit method (secondorder = 0),
h.dt as given, the hh rate tables off unless the run says "tables", and exactly
round(tstop / dt) calls of fadvance().

Run:  .venv/bin/python validation/neuron_ref.py
"""
import json
import os
import platform
import sys
import time

import numpy as np
from neuron import h

h.load_file("stdlib.hoc")  # for lambda_f, used only in the d_lambda cross-check

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
NOUT = os.path.join(OUT, "neuron")


def build(cell):
    """NEURON sections for an exported cell. Returns the list of sections, in the file's order."""
    secs = []
    for s in cell["sections"]:
        sec = h.Section(name="sec%d" % s["id"])
        if s["parent"] >= 0:
            sec.connect(secs[s["parent"]](s["parentx"]), 0)
        h.pt3dclear(sec=sec)
        for x, y, z, d in s["pts"]:
            h.pt3dadd(x, y, z, d, sec=sec)
        if s["parent"] >= 0 and s["parentx"] == 0.5:
            # joined to the middle of the soma by a wire of no resistance: tell NEURON not to move the
            # section's 3D points to the soma's middle (what its own SWC importer does)
            p = cell["sections"][s["parent"]]["pts"]
            h.pt3dstyle(1, (p[0][0] + p[-1][0]) / 2, (p[0][1] + p[-1][1]) / 2, (p[0][2] + p[-1][2]) / 2, sec=sec)
        sec.Ra = cell["Ra"]
        sec.cm = cell["cm"]
        sec.nseg = s["nseg"]
        m = s["mech"]
        if m["mech"] == "hh":
            sec.insert("hh")
            for seg in sec:
                seg.hh.gnabar = m["gnabar"]
                seg.hh.gkbar = m["gkbar"]
                seg.hh.gl = m["gl"]
                seg.hh.el = m["el"]
            sec.ena = cell["ena"]
            sec.ek = cell["ek"]
        elif m["mech"] == "pas":
            sec.insert("pas")
            for seg in sec:
                seg.pas.g = m["g"]
                seg.pas.e = m["e"]
        else:
            raise ValueError("unknown mechanism " + m["mech"])
        secs.append(sec)
    return secs


def geometry(cell):
    """NEURON's own numbers for the geometry test."""
    secs = build(cell)
    out = []
    for s, sec in zip(cell["sections"], secs):
        rule = cell["dLambdaRule"]
        nseg_rule = None
        if rule:
            nseg_rule = int((sec.L / (rule["dLambda"] * h.lambda_f(rule["freq"], sec=sec)) + 0.9) / 2) * 2 + 1
        out.append({
            "id": s["id"], "nseg": sec.nseg, "L": sec.L,
            "area": [seg.area() for seg in sec],
            "ri": [seg.ri() for seg in sec],
            "riEnd": sec(1).ri(),
            "nseg_d_lambda": nseg_rule,
        })
    return out


def run(r, cell):
    secs = build(cell)
    for s, sec in zip(cell["sections"], secs):
        if s["mech"]["mech"] == "hh":
            for seg in sec:
                seg.hh.gnabar *= 1 - r["blockNa"]
                seg.hh.gkbar *= 1 - r["blockK"]
    at = lambda p: secs[p["sec"]]((p["seg"] + 0.5) / p["nseg"])
    h.celsius = r["celsius"]
    h.secondorder = 0
    h.usetable_hh = 1 if r["tables"] else 0
    ic = None
    if r["stim"]:
        ic = h.IClamp(at(r["stim"]))
        ic.delay = r["stim"]["delay"]
        ic.dur = r["stim"]["dur"]
        ic.amp = r["stim"]["amp"]
    cv = h.CVode()
    info = {"method": r["method"]}
    if r["method"] == "fixed":
        cv.active(0)
        h.dt = r["dt"]
        tv = h.Vector().record(h._ref_t)
        vs = [h.Vector().record(at(p)._ref_v) for p in r["record"]]
        h.finitialize(r["vInit"])
        n = int(round(r["tstop"] / r["dt"]))
        for _ in range(n):
            h.fadvance()
        assert h.dt == r["dt"], "NEURON changed dt"
        assert len(tv) == n + 1, "unexpected number of samples"
        info.update(dt=h.dt, steps=n)
    elif r["method"] == "cvode":
        # variable-step reference: tight absolute tolerance, recorded on a fine fixed grid
        cv.active(1)
        cv.rtol(0)
        cv.atol(r["atol"])
        tv = h.Vector().record(h._ref_t, r["recordDt"])
        vs = [h.Vector().record(at(p)._ref_v, r["recordDt"]) for p in r["record"]]
        h.finitialize(r["vInit"])
        if r["stim"]:
            # make the integrator stop and restart exactly where the current switches
            cv.event(r["stim"]["delay"], cv.re_init)
            cv.event(r["stim"]["delay"] + r["stim"]["dur"], cv.re_init)
        cv.solve(r["tstop"])
        info.update(atol=r["atol"], recordDt=r["recordDt"])
        cv.active(0)
    else:
        raise ValueError("unknown method " + r["method"])
    arr = np.vstack([tv.as_numpy().copy()] + [v.as_numpy().copy() for v in vs]).astype("<f8")
    info.update(t_end=float(h.t), tables=bool(h.usetable_hh), celsius=float(h.celsius))
    del ic
    return arr, info


def main():
    os.makedirs(NOUT, exist_ok=True)
    with open(os.path.join(OUT, "runs.json")) as f:
        todo = json.load(f)
    only = set(sys.argv[1:])
    cells = {}
    for name in todo["cells"]:
        with open(os.path.join(OUT, "cells", name + ".json")) as f:
            cells[name] = json.load(f)
        with open(os.path.join(NOUT, "geom_%s.json" % name), "w") as f:
            json.dump({"cell": name, "sections": geometry(cells[name])}, f)
    index_path = os.path.join(NOUT, "index.json")
    index = {"runs": {}}
    if only and os.path.exists(index_path):
        with open(index_path) as f:
            index = json.load(f)
    index["versions"] = {
        "neuron": h.nrnversion(), "python": platform.python_version(), "numpy": np.__version__,
        "machine": platform.machine(), "system": platform.platform(),
    }
    for r in todo["runs"]:
        if only and r["id"] not in only:
            continue
        t0 = time.time()
        arr, info = run(r, cells[r["cell"]])
        fname = r["file"] + ".f64"
        arr.tofile(os.path.join(NOUT, fname))
        info.update(file=fname, rows=int(arr.shape[0]), n=int(arr.shape[1]), seconds=round(time.time() - t0, 3))
        index["runs"][r["id"]] = info
        print("neuron: %-18s %-6s %7d samples x %d sites  %.2f s" % (r["id"], r["method"], arr.shape[1], arr.shape[0] - 1, info["seconds"]))
    with open(index_path, "w") as f:
        json.dump(index, f, indent=1)
    print("neuron: %s" % index["versions"]["neuron"])


if __name__ == "__main__":
    main()
