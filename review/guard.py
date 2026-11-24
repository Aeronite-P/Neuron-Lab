"""Crash guard for every NEURON process the review starts. Does not import NEURON.

    python review/guard.py LABEL -- COMMAND ...

Before and after COMMAND it counts the files Python-*.ips in ~/Library/Logs/DiagnosticReports and in
~/Library/Logs/DiagnosticReports/Retired (read only; nothing there is changed or deleted). If the count
rises, or COMMAND exits with a negative code (killed by a signal, e.g. -11 for a segfault), it writes
review/out/ABORTED.txt and exits with code 99. While ABORTED.txt exists it refuses to start anything.
Each call is logged in review/out/guard_log.json.

review/import3d_cases.py also uses crash_count() and abort() around each of its own subprocesses.
"""
import glob
import json
import os
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
ABORT = os.path.join(OUT, "ABORTED.txt")
LOG = os.path.join(OUT, "guard_log.json")
REPORTS = [os.path.expanduser("~/Library/Logs/DiagnosticReports"), os.path.expanduser("~/Library/Logs/DiagnosticReports/Retired")]


def crash_count():
    return sum(len(glob.glob(os.path.join(d, "Python-*.ips"))) for d in REPORTS)


def readable():
    return {d: os.access(d, os.R_OK) for d in REPORTS}


def aborted():
    return os.path.exists(ABORT)


def abort(label, why):
    os.makedirs(OUT, exist_ok=True)
    with open(ABORT, "w") as f:
        f.write("Review stopped by the crash guard at %s during %s: %s\nNothing more was run in NEURON.\n" % (time.strftime("%Y-%m-%d %H:%M:%S"), label, why))


def log(entry):
    os.makedirs(OUT, exist_ok=True)
    data = []
    if os.path.exists(LOG):
        with open(LOG) as f:
            data = json.load(f)
    data.append(entry)
    with open(LOG, "w") as f:
        json.dump(data, f, indent=1)


def main():
    if "--" not in sys.argv:
        sys.exit("usage: guard.py LABEL -- COMMAND ...")
    k = sys.argv.index("--")
    label, cmd = " ".join(sys.argv[1:k]), sys.argv[k + 1:]
    if aborted():
        print("guard: not running %s, the review was already stopped (see review/out/ABORTED.txt)" % label)
        sys.exit(99)
    before = crash_count()
    t0 = time.time()
    code = subprocess.call(cmd)
    after = crash_count()
    entry = {"label": label, "command": cmd, "exitCode": code, "crashReportsBefore": before, "crashReportsAfter": after,
             "seconds": round(time.time() - t0, 1), "reportFoldersReadable": readable()}
    log(entry)
    if code < 0 or after > before:
        abort(label, "exit code %d, crash reports %d -> %d" % (code, before, after))
        print("guard: STOP. %s exited with code %d; crash reports %d -> %d. Nothing more will run in NEURON." % (label, code, before, after))
        sys.exit(99)
    if aborted():   # a guarded child (import3d_cases.py) stopped itself
        print("guard: %s stopped itself after a crash; nothing more will run in NEURON." % label)
        sys.exit(99)
    sys.exit(code)


if __name__ == "__main__":
    main()
