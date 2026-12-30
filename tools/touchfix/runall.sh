#!/bin/sh
# Final before/after matrix: node tools/touchfix/thumb.mjs <profile> --tag <before|after> (before = ?touchfix=0)
cd "$(dirname "$0")/../.." || exit 1
for P in phone414 phone390 tablet; do
  node tools/touchfix/thumb.mjs $P --tag before --trials 30 --url-extra "&touchfix=0" > /tmp/claude-502/final-before-$P.log 2>&1
  node tools/touchfix/thumb.mjs $P --tag after --trials 30 > /tmp/claude-502/final-after-$P.log 2>&1
done
