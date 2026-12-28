set -eu
NO_BROWSER=1 python bridge.py >localbridge.log 2>&1 &
p=$!
trap 'kill "$p" || true' EXIT
sleep 3
python localtest.py
