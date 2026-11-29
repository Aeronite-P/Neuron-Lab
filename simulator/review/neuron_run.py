"""Review: reference runs in NEURON.

A copy of validation/neuron_ref.py changed in three ways: it reads and writes under review/out,
it accepts several current electrodes per run, and a run that raises an error is recorded as an
error instead of stopping everything. The NEURON settings are the same: fixed step, secondorder = 0,
h.dt as given, hh rate tables off, exactly round(tstop / dt) calls of fadvance().

Run:  .venv/bin/python review/neuron_run.py
"""
import json
import os
import sys
import time

import numpy as np
from neuron import h

h.load_file("stdlib.hoc")

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
NOUT = os.path.join(OUT, "neuron")


def build(cell):
    secs = []
    for s in cell["sections"]:
        sec = h.Section(name="sec%d" % s["id"])
        if s["parent"] >= 0:
            sec.connect(secs[s["parent"]](s["parentx"]), 0)
        h.pt3dclear(sec=sec)
        for x, y, z, d in s["pts"]:
            h.pt3dadd(x, y, z, d, sec=sec)
        if s["parent"] >= 0 and s["parentx"] == 0.5:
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


def geometry(cell, secs):
    """Largest relative difference between this simulator's exported areas / axial resistances and NEURON's."""
    rel = lambda a, b: abs(a - b) / max(abs(a), abs(b)) if max(abs(a), abs(b)) > 0 else 0.0
    amax = rmax = lmax = 0.0
    nseg_rule_diff = 0
    for s, sec in zip(cell["sections"], secs):
        lmax = max(lmax, rel(s["L"], sec.L))
        for k, seg in enumerate(sec):
            amax = max(amax, rel(s["area"][k], seg.area()))
            if not (s["parent"] < 0 and k == 0):
                rmax = max(rmax, rel(s["ri"][k], seg.ri()))
        rmax = max(rmax, rel(s["riEnd"], sec(1).ri()))
        rule = cell["dLambdaRule"]
        if rule and s["id"] > 0:
            n = int((sec.L / (rule["dLambda"] * h.lambda_f(rule["freq"], sec=sec)) + 0.9) / 2) * 2 + 1
            if n != s["nseg"]:
                nseg_rule_diff += 1
    return {"areaRel": amax, "riRel": rmax, "lengthRel": lmax, "nsegRuleDiff": nseg_rule_diff}


def run(r, cell):
    secs = build(cell)
    geo = geometry(cell, secs)
    for s, sec in zip(cell["sections"], secs):
        if s["mech"]["mech"] == "hh":
            for seg in sec:
                seg.hh.gnabar *= 1 - r["blockNa"]
                seg.hh.gkbar *= 1 - r["blockK"]
    at = lambda p: secs[p["sec"]]((p["seg"] + 0.5) / p["nseg"])
    h.celsius = r["celsius"]
    h.secondorder = 0
    h.usetable_hh = 0
    ics = []
    for s in r["stims"]:
        ic = h.IClamp(at(s))
        ic.delay = s["delay"]
        ic.dur = s["dur"]
        ic.amp = s["amp"]
        ics.append(ic)
    cv = h.CVode()
    cv.active(0)
    h.dt = r["dt"]
    tv = h.Vector().record(h._ref_t)
    vs = [h.Vector().record(at(p)._ref_v) for p in r["record"]]
    h.finitialize(r["vInit"])
    n = int(round(r["tstop"] / r["dt"]))
    for _ in range(n):
        h.fadvance()
    info = {"dt": float(h.dt), "steps": n, "dtKept": bool(h.dt == r["dt"]), "samples": int(len(tv)), "geometry": geo}
    arr = np.vstack([tv.as_numpy().copy()] + [v.as_numpy().copy() for v in vs]).astype("<f8")
    info.update(t_end=float(h.t), tables=bool(h.usetable_hh), celsius=float(h.celsius))
    del ics
    return arr, info


def main():
    os.makedirs(NOUT, exist_ok=True)
    with open(os.path.join(OUT, "runs.json")) as f:
        todo = json.load(f)
    only = set(sys.argv[1:])
    index_path = os.path.join(NOUT, "index.json")
    index = {"runs": {}}
    if only and os.path.exists(index_path):
        with open(index_path) as f:
            index = json.load(f)
    index["versions"] = {"neuron": h.nrnversion(), "numpy": np.__version__}
    t00 = time.time()
    for r in todo["runs"]:
        if only and r["id"] not in only:
            continue
        with open(os.path.join(OUT, "cells", r["cell"] + ".json")) as f:
            cell = json.load(f)
        t0 = time.time()
        try:
            arr, info = run(r, cell)
            fname = r["file"] + ".f64"
            arr.tofile(os.path.join(NOUT, fname))
            info.update(file=fname, rows=int(arr.shape[0]), n=int(arr.shape[1]))
        except Exception as e:  # recorded, not hidden
            info = {"error": "%s: %s" % (type(e).__name__, e)}
        info["seconds"] = round(time.time() - t0, 3)
        index["runs"][r["id"]] = info
        with open(index_path, "w") as f:   # after every run, so that a crash leaves what was done
            json.dump(index, f)
    with open(index_path, "w") as f:
        json.dump(index, f, indent=1)
    nerr = sum(1 for v in index["runs"].values() if "error" in v)
    print("neuron_run: %d runs, %d errors, %.1f s, %s" % (len(index["runs"]), nerr, time.time() - t00, h.nrnversion()))


if __name__ == "__main__":
    main()
