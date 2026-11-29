"""Review: NEURON's own SWC importer (Import3D) against this simulator's SWC reader, on the review's SWC files.

For each case in review/out/import3d_todo.json, Import3D reads the SWC text (after the one repair the
project's own check applies: radii below 0.01 um raised to 0.01 um), NEURON picks compartment counts with
its own d_lambda rule, hh goes in everywhere, the case's soma current is applied, and the soma voltage is
recorded, plus the middle of every section that can be matched to one of this simulator's sections (same
last 3D point and same compartment count).

Each case runs in its own Python process. Only cases that passed review/screen.js are in the to-do list.
After each one the crash guard (review/guard.py) checks the exit code and the macOS crash reports; on
any sign of a crash the whole review stops and nothing more is run in NEURON.

Writes review/out/import3d/<id>.json and <id>.f64.
Run:  .venv/bin/python review/import3d_cases.py            (all cases)
      .venv/bin/python review/import3d_cases.py --one ID   (one case, in this process)
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
IOUT = os.path.join(OUT, "import3d")
MIN_RADIUS = 0.01
safe = lambda s: "".join(ch if (ch.isalnum() or ch in ".-") else "_" for ch in s)


def repaired_copy(src, dst):
    n = 0
    with open(src) as f, open(dst, "w") as g:
        for line in f:
            s = line.strip()
            if s and not s.startswith("#"):
                p = s.split()
                try:
                    if len(p) >= 7 and not (float(p[5]) >= MIN_RADIUS):
                        p[5] = repr(MIN_RADIUS)
                        n += 1
                        line = " ".join(p) + "\n"
                except ValueError:
                    pass
            g.write(line)
    return n


def one(case_id):
    import numpy as np
    from neuron import h

    h.load_file("stdlib.hoc")
    h.load_file("import3d.hoc")
    with open(os.path.join(OUT, "import3d_todo.json")) as f:
        c = [x for x in json.load(f) if x["id"] == case_id][0]
    src = os.path.join(OUT, c["swc"])
    dst = os.path.join(IOUT, safe(case_id) + ".repaired.swc")
    raised = repaired_copy(src, dst)

    class Cell:
        pass

    reader = h.Import3d_SWC_read()
    reader.quiet = 1
    reader.input(dst)
    gui = h.Import3d_GUI(reader, False)
    cell = Cell()
    gui.instantiate(cell)
    secs = list(cell.all)
    rule = c["rule"]
    for sec in secs:
        sec.Ra = c["Ra"]
        sec.cm = c["cm"]
        if rule["rule"] == "d_lambda":
            sec.nseg = int((sec.L / (rule["dLambda"] * h.lambda_f(rule["freq"], sec=sec)) + 0.9) / 2) * 2 + 1
        sec.insert("hh")
    somas = list(cell.soma) if hasattr(cell, "soma") else []
    soma = somas[0] if somas else secs[0]
    soma_names = set(s.name() for s in somas)

    def describe(sec):
        n = int(h.n3d(sec=sec))
        sref = h.SectionRef(sec=sec)
        par = None
        px = None
        if sref.has_parent():
            pseg = sec.parentseg()
            par = pseg.sec.name().split(".")[-1]
            px = float(pseg.x)
        return {
            "name": sec.name().split(".")[-1], "L": float(sec.L), "nseg": int(sec.nseg), "n3d": n,
            "area": float(sum(seg.area() for seg in sec)), "parent": par, "parentx": px,
            "first": [h.x3d(0, sec=sec), h.y3d(0, sec=sec), h.z3d(0, sec=sec), h.diam3d(0, sec=sec)] if n else None,
            "last": [h.x3d(n - 1, sec=sec), h.y3d(n - 1, sec=sec), h.z3d(n - 1, sec=sec), h.diam3d(n - 1, sec=sec)] if n else None,
        }

    info = {
        "id": case_id, "radiiRaised": raised, "readerErr": int(reader.err),
        "sectionsNeuron": len(secs), "somaSectionsNeuron": len(somas),
        "compartmentsNeuron": int(sum(s.nseg for s in secs)),
        "totalAreaNeuron": float(sum(seg.area() for s in secs for seg in s)),
        "somaAreaNeuron": float(sum(seg.area() for s in somas for seg in s)),
        "neuriteLengthNeuron": float(sum(s.L for s in secs if s.name() not in soma_names)),
        "neuron": [describe(s) for s in secs],
    }
    mine = c["sections"]
    matched = []
    if mine:
        by_end = {}
        for sec in secs:
            n = int(h.n3d(sec=sec))
            by_end[(h.x3d(n - 1, sec=sec), h.y3d(n - 1, sec=sec), h.z3d(n - 1, sec=sec))] = sec
        rel = lambda a, b: abs(a - b) / max(abs(a), abs(b))
        max_len = max_area = 0.0
        unmatched = 0
        for s in mine:
            sec = soma if s["id"] == 0 else by_end.get(tuple(s["last"]))
            if sec is None:
                unmatched += 1
                continue
            if s["id"] > 0:
                max_len = max(max_len, rel(sec.L, s["L"]))
            max_area = max(max_area, rel(sum(seg.area() for seg in sec), s["area"]))
            if sec.nseg == s["nseg"]:
                matched.append((s["id"], sec))
        info.update(
            sectionsThis=len(mine), compartmentsThis=int(sum(s["nseg"] for s in mine)),
            totalAreaThis=float(sum(s["area"] for s in mine)), neuriteLengthThis=float(sum(s["L"] for s in mine if s["id"] > 0)),
            somaAreaThis=float(mine[0]["area"]),
            unmatchedSections=unmatched, maxRelDiffMatchedLength=max_len, maxRelDiffMatchedArea=max_area,
        )
    # the run: soma current, soma voltage (and matched section middles)
    h.celsius = c["celsius"]
    h.secondorder = 0
    h.usetable_hh = 0
    ic = None
    if c["stim"]:
        ic = h.IClamp(soma(0.5))
        ic.delay, ic.dur, ic.amp = c["stim"]["delay"], c["stim"]["dur"], c["stim"]["amp"]
    h.CVode().active(0)
    h.dt = c["dt"]
    sites = [(0, soma)] + [(i, s) for i, s in matched if i != 0]
    tv = h.Vector().record(h._ref_t)
    vs = [h.Vector().record(s(0.5)._ref_v) for _, s in sites]
    h.finitialize(c["vInit"])
    for _ in range(int(round(c["tstop"] / c["dt"]))):
        h.fadvance()
    arr = np.vstack([tv.as_numpy().copy()] + [v.as_numpy().copy() for v in vs]).astype("<f8")
    fname = safe(case_id) + ".f64"
    arr.tofile(os.path.join(IOUT, fname))
    info.update(ran=True, file=fname, rows=int(arr.shape[0]), n=int(arr.shape[1]), siteSections=[i for i, _ in sites])
    with open(os.path.join(IOUT, safe(case_id) + ".json"), "w") as f:
        json.dump(info, f, indent=1)


def main():
    os.makedirs(IOUT, exist_ok=True)
    if len(sys.argv) >= 3 and sys.argv[1] == "--one":
        one(sys.argv[2])
        return
    with open(os.path.join(OUT, "import3d_todo.json")) as f:
        todo = json.load(f)
    import guard   # review/guard.py, in the same folder
    bad = 0
    for c in todo:
        if guard.aborted():
            break
        before = guard.crash_count()
        out = os.path.join(IOUT, safe(c["id"]) + ".json")
        if os.path.exists(out):
            os.remove(out)
        try:
            p = subprocess.run([sys.executable, os.path.abspath(__file__), "--one", c["id"]], capture_output=True, text=True, timeout=300)
            code, text = p.returncode, (p.stdout + p.stderr)
        except subprocess.TimeoutExpired:
            code, text = -999, "timed out after 300 s"
        after = guard.crash_count()
        if code < 0 or after > before:
            guard.abort("NEURON's importer on case %s" % c["id"], "exit code %d, crash reports %d -> %d" % (code, before, after))
            with open(out, "w") as f:
                json.dump({"id": c["id"], "ran": False, "crashed": True, "exitCode": code, "output": [l for l in text.splitlines() if l.strip()][-12:]}, f, indent=1)
            print("import3d_cases: STOP after case %s (exit code %d, crash reports %d -> %d)" % (c["id"], code, before, after))
            sys.exit(99)
        if not os.path.exists(out):
            bad += 1
            lines = [l for l in text.splitlines() if l.strip() and "DISPLAY" not in l and "No graphics" not in l]
            with open(out, "w") as f:
                json.dump({"id": c["id"], "ran": False, "exitCode": code, "output": lines[-12:]}, f, indent=1)
        else:
            # keep anything NEURON printed (its reader reports problems on stdout)
            lines = [l for l in text.splitlines() if l.strip() and "DISPLAY" not in l and "No graphics" not in l]
            with open(out) as f:
                info = json.load(f)
            info["output"] = lines[-8:]
            with open(out, "w") as f:
                json.dump(info, f, indent=1)
    print("import3d_cases: %d cases, %d could not be built or run by NEURON's importer" % (len(todo), bad))


if __name__ == "__main__":
    main()
