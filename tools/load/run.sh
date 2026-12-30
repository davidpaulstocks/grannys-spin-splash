#!/bin/sh
# usage: tools/load/run.sh <dist dir> <label> [port]   -- serves dist/ with gzip, runs the four throttled loads, appends JSON lines to tools/load/out/<label>.jsonl
D=$(cd "$1" && pwd); L=$2; P=${3:-5990}; cd "$(dirname "$0")"; mkdir -p out
node serve.mjs "$D" $P > out/serve-$L.log 2>&1 & S=$!
sleep 1
for cfg in "4g 4 on" "4g 4 off" "slow4g 4 on" "slow4g 4 off"; do set -- $cfg
  node loadtime.mjs --port $P --net $1 --cpu $2 --arm $3 >> out/$L.jsonl 2>&1
done
kill $S
