#!/bin/sh
# One command that regenerates every number and figure in VALIDATION.md from scratch.
# Needs Node and Python 3.9 to 3.13. The network is used only the first time, to install NEURON
# into .venv inside this folder. Nothing is installed anywhere else. The three SWC files are
# already in cells/ (CELLS.md says where they came from).
# The browser check (W1) is run too if Google Chrome and tools/node_modules are present;
# otherwise the last recorded W1 result (validation/w1.json) is kept and the script says so.
set -e
cd "$(dirname "$0")"
PY="${PYTHON:-python3}"
if [ ! -x .venv/bin/python ]; then
  echo "validate: creating .venv and installing NEURON 9.0.2 (first run only)"
  "$PY" -m venv .venv
  .venv/bin/python -m pip install --quiet neuron==9.0.2
fi
quiet() { grep -v "DISPLAY\|No graphics" || true; }
rm -rf validation/out
echo "validate: self-tests";                    node tests/selftest.js | tail -1
echo "validate: threshold currents (group R)";  node validation/threshold.js | sed 's/^/  /'
echo "validate: exporting cells";               node validation/export.js | head -1
echo "validate: running NEURON";                .venv/bin/python validation/neuron_ref.py 2>&1 | quiet | tail -1
echo "validate: NEURON's own SWC importer";     .venv/bin/python validation/import3d_check.py 2>&1 | quiet | sed 's/^/  /'
echo "validate: comparing";                     node validation/judge.js | tail -1
if [ -f tools/w1.js ]; then echo "validate: browser check (W1)"; node tools/w1.js || echo "  W1 not rerun; keeping validation/w1.json if present"; fi
echo "validate: figures";                       node validation/plots.js | wc -l | sed 's/^ */  figures written: /'
node validation/report.js
