#!/bin/sh
# One-time setup: create the Python venv and install dependencies.
# Run once:  sh setup.sh
set -e
cd "$(dirname "$0")"

if [ ! -x .venv/bin/python3 ]; then
    echo "Creating venv at .venv ..."
    python3 -m venv .venv
fi

echo "Installing dependencies (pandas, pyarrow) ..."
.venv/bin/python3 -m pip install --upgrade pip >/dev/null
.venv/bin/python3 -m pip install pandas pyarrow

echo
echo "Setup complete. Start the site with:  sh run.sh"
