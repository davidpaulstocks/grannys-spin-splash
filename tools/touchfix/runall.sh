#!/bin/sh
# Final before/after matrix (round 3 harness: creatures gone before the release are excluded, sky fliers are not targets).
# before = ?touchfix=0
cd "$(dirname "$0")/../.." || exit 1
for P in phone414 phone390 tablet; do
  node tools/touchfix/thumb.mjs $P --tag r4after --trials 36 > /tmp/claude-502/r4-after-$P.log 2>&1
  node tools/touchfix/thumb.mjs $P --tag r4before --trials 36 --url-extra "&touchfix=0" > /tmp/claude-502/r4-before-$P.log 2>&1
done
