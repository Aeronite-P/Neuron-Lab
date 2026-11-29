#!/bin/sh
# Reruns the whole review from scratch. Uses only files in review/ plus the project's existing code
# (sim/, cells/, and NEURON 9.0.2 in .venv). Writes only under review/out/.
#   ./review/run.sh
#
# Safety (NEURON 9.0.2 segfaulted on this machine when one of its hoc errors was raised from Python):
#  - review/screen.js checks every case's SWC text first, without NEURON; a case that is not a clean,
#    well-formed SWC is never given to NEURON (out/screen.json says why).
#  - every NEURON process runs under review/guard.py. If it exits with a negative code or a new
#    Python-*.ips crash report appears, the guard writes out/ABORTED.txt and nothing more runs in
#    NEURON; the Node comparisons still report what was done.
cd "$(dirname "$0")/.."
quiet() { grep -v "DISPLAY\|No graphics\|out of range, returning\|No more errno" || true; }
nrn() {   # nrn LABEL SCRIPT : run a NEURON script under the crash guard, unless the review was stopped
  label=$1; shift
  if [ -f review/out/ABORTED.txt ]; then echo "  skipped (the review was stopped by the crash guard)"; return 0; fi
  .venv/bin/python review/guard.py "$label" -- .venv/bin/python "$@" 2>&1 | quiet | tail -2 | sed 's/^/  /'
}
set -e
rm -rf review/out
echo "review: looking for knife edges and sensitive settings (this simulator alone)"; node review/scan.js | sed 's/^/  /'
echo "review: running every case in this simulator";                                 node review/run_js.js | head -1 | sed 's/^/  /'
echo "review: screening every SWC before NEURON sees it (no NEURON)";                node review/screen.js | sed 's/^/  /'
set +e
echo "review: running the screened cases in NEURON (guarded)";                       nrn "same-compartment runs" review/neuron_run.py
echo "review: NEURON's own SWC importer on the screened SWC files (guarded)";        nrn "NEURON's importer" review/import3d_cases.py
echo "review: NEURON spike-time accuracy on longer trains (guarded)";                nrn "spike-time accuracy" review/diag_accuracy.py
echo "review: comparing (same compartments)";                                        node review/compare.js | head -3 | sed 's/^/  /'
echo "review: comparing (each program reading the SWC file itself)";                 node review/compare_import3d.js | head -1 | sed 's/^/  /'
echo "review: diagnoses";                                                            node review/diag.js > /dev/null 2>&1 || echo "  diagnoses incomplete (a NEURON trace is missing)"
if [ -f review/out/ABORTED.txt ]; then echo "review: STOPPED BY THE CRASH GUARD:"; sed 's/^/  /' review/out/ABORTED.txt; exit 99; fi
echo "review: done. Tables: review/out/table.md, review/out/import3d_table.md, review/out/diag.md, review/out/diag_accuracy.md; guard log: review/out/guard_log.json"
