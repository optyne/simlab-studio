python -m http.server 8872 --bind 127.0.0.1 >http.log 2>&1 &
pid=$!
trap 'kill "$pid"' EXIT
sleep 1;python -u "$1"
