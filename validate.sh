#!/bin/sh
# One command that regenerates every number in VALIDATION.md from scratch.
# Needs Node and Python 3.9 to 3.13. The network is used only the first time, to install NEURON
# into .venv inside this folder. Nothing is installed anywhere else.
set -e
cd "$(dirname "$0")"
PY="${PYTHON:-python3}"
if [ ! -x .venv/bin/python ]; then
  echo "validate: creating .venv and installing NEURON 9.0.2 (first run only)"
  "$PY" -m venv .venv
  .venv/bin/python -m pip install --quiet neuron==9.0.2
fi
rm -rf validation/out
echo "validate: self-tests";            node tests/selftest.js | tail -1
echo "validate: exporting cells";       node validation/export.js | head -1
echo "validate: running NEURON";        .venv/bin/python validation/neuron_ref.py 2>&1 | grep -v "DISPLAY\|No graphics" | tail -1
echo "validate: comparing";             node validation/judge.js | tail -1
node validation/report.js
