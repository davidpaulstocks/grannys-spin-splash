#!/bin/sh
# Before/after matrix for the mouse fix (before = ?mousefix=0). Hit rates at three sizes (cursor rests 350 ms before each click),
# a flick pair (no rest) at 1280x720, then wave-1 clear times.
cd "$(dirname "$0")/../.." || exit 1
for S in "1280 720" "836 470" "640 360"; do
  set -- $S
  node tools/mousefix/clicker.mjs $1 $2 --tag after --trials 30
  node tools/mousefix/clicker.mjs $1 $2 --tag before --trials 30 --url-extra "&mousefix=0"
done
node tools/mousefix/clicker.mjs 1280 720 --tag flick-after --hover 0 --trials 30
node tools/mousefix/clicker.mjs 1280 720 --tag flick-before --hover 0 --trials 30 --url-extra "&mousefix=0"
node tools/mousefix/clicker.mjs 1280 720 --mode wave --tag after --trials 9
node tools/mousefix/clicker.mjs 1280 720 --mode wave --tag before --trials 9 --url-extra "&mousefix=0"
