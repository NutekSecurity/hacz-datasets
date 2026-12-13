#!/bin/sh
# Single-command runner for the cybersecurity dataset website.
#
#   sh run.sh              serve on http://localhost:8000/
#   sh run.sh 9000         serve on a custom port
#   sh run.sh --rebuild    force a data rebuild before serving
#
# The venv is activated on start and ALWAYS unloaded on exit — normal
# shutdown, build error, or Ctrl+C — via EXIT/INT/TERM traps.
set -e
cd "$(dirname "$0")" || exit 1

PORT=8000
REBUILD=0
while [ $# -gt 0 ]; do
    case "$1" in
        --rebuild) REBUILD=1 ;;
        *) PORT="$1" ;;
    esac
    shift
done

cleanup() {
    trap - EXIT INT TERM
    if [ -n "${SERVER_PID:-}" ]; then
        kill "$SERVER_PID" 2>/dev/null || true
        wait "$SERVER_PID" 2>/dev/null || true
    fi
    deactivate 2>/dev/null || true
    echo "Server stopped, venv unloaded."
}
trap cleanup EXIT
trap 'cleanup; exit 130' INT
trap 'cleanup; exit 143' TERM

# Auto-create the venv on first run so setup can never be forgotten.
if [ ! -x .venv/bin/python3 ]; then
    echo "venv not found — running first-time setup ..."
    sh setup.sh || exit 1
fi

. .venv/bin/activate

if [ "$REBUILD" -eq 1 ] || [ ! -f data/datasets.json ]; then
    echo "Building dataset index ..."
    python3 build.py || exit 1
fi

echo
echo "Site:      http://localhost:$PORT/"
echo "Press Ctrl+C to stop (venv unloads automatically)."
echo

python3 -m http.server "$PORT" --directory . &
SERVER_PID=$!
wait "$SERVER_PID"
