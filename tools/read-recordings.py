#!/usr/bin/env python3
"""Prints the yardsticks of docs/FINAL_STRATEGY.md section 5.3 for any set of builds (lane 14).

Reads a recordings file in the shape of reports/data/recordings.json (one object per Poki playtest
recording: version, device, endS = when the player left, firstByKind = first time of each kind of
measure event, measures = "seconds:kind,detail,..." strings). A group is a name and the builds in it.

  python3 tools/read-recordings.py                         # the four groups of section 1.2
  python3 tools/read-recordings.py --group new=2026-12-22a,2026-12-22b --group show=2026-12-08c..2026-12-15c
  python3 tools/read-recordings.py --file other.json --celebrations padlock,leader,place

A build range is `first..last` (inclusive, by version string); otherwise a comma list of versions.
Playtests are read for where players struggle (the owner's rule): these are yardsticks to judge a
design by, never a forecast; ten recordings is never enough to read a number.
"""
import argparse
import json
import statistics
import sys

# The four groups of section 1.2 (gig game, Show, Concert, the last three Concert builds).
DEFAULT_GROUPS = {
    "gig": "2026-12-07..2026-12-08a",
    "show": "2026-12-08c..2026-12-15c",
    "concert": "2026-12-18a..2026-12-19m",
    "last3": "2026-12-19j,2026-12-19k,2026-12-19m",
}
STILL_AT = (20, 30, 60)
HAZARD_WINDOWS = ((0, 10), (10, 20), (20, 30), (30, 45), (45, 60))
CELEBRATION_KINDS = ("padlock", "leader", "place", "chest", "bus")
CELEBRATION_WINDOW_S = 6
CARRY_WINDOW_S = 20
MEDIAN_KINDS = ("padlock", "leader", "place")


def pick(rows, spec):
    """The recordings whose version is in `spec` (a range `a..b` or a comma list)."""
    if ".." in spec:
        lo, hi = spec.split("..", 1)
        return [r for r in rows if lo <= r["version"] <= hi]
    wanted = set(spec.split(","))
    return [r for r in rows if r["version"] in wanted]


def pct(n, d):
    return "-" if d == 0 else f"{round(100 * n / d)}%"


def still(rows, t):
    return pct(sum(1 for r in rows if r["endS"] >= t), len(rows))


def hazard(rows, lo, hi):
    """Of those still present at `lo`, the share that left before `hi`."""
    present = [r for r in rows if r["endS"] >= lo]
    return pct(sum(1 for r in present if r["endS"] < hi), len(present))


def times_of(row, kinds):
    out = []
    for m in row.get("measures", []):
        head, _, rest = m.partition(":")
        if rest.split(",")[0] in kinds:
            try:
                out.append(float(head))
            except ValueError:
                pass
    return out


def left_after_celebration(rows, kinds):
    hits = 0
    for r in rows:
        if any(0 <= r["endS"] - t <= CELEBRATION_WINDOW_S for t in times_of(r, kinds)):
            hits += 1
    return pct(hits, len(rows))


def median_of(rows, kind):
    vals = [r["firstByKind"][kind] for r in rows if kind in r.get("firstByKind", {})]
    return "-" if not vals else f"{statistics.median(vals):.1f}s (n={len(vals)})"


def left_soon_after_first_place(rows):
    done = [r for r in rows if "place" in r.get("firstByKind", {})]
    soon = [r for r in done if r["endS"] - r["firstByKind"]["place"] <= CARRY_WINDOW_S]
    return pct(len(soon), len(done)), len(done)


def report(name, rows, kinds):
    if not rows:
        print(f"\n== {name}: no recordings")
        return
    mobile = [r for r in rows if r["device"] == "mobile"]
    desk = [r for r in rows if r["device"] != "mobile"]
    print(f"\n== {name}: {len(rows)} recordings ({len(mobile)} phone, {len(desk)} desktop)")
    print("  still there at 20 / 30 / 60 s : " + " / ".join(still(rows, t) for t in STILL_AT))
    print("  gone by 20 s                  : " + pct(sum(1 for r in rows if r["endS"] < 20), len(rows)))
    print(
        "  gone by 20 s, phone / desktop : "
        + pct(sum(1 for r in mobile if r["endS"] < 20), len(mobile))
        + " / "
        + pct(sum(1 for r in desk if r["endS"] < 20), len(desk))
    )
    print(
        "  leave rate of those present   : "
        + "  ".join(f"{lo}-{hi}s {hazard(rows, lo, hi)}" for lo, hi in HAZARD_WINDOWS)
    )
    for kind in MEDIAN_KINDS:
        print(f"  seconds to first {kind:8s}    : {median_of(rows, kind)}")
    print(f"  left within {CELEBRATION_WINDOW_S} s of a celebration   : {left_after_celebration(rows, kinds)}")
    share, n = left_soon_after_first_place(rows)
    print(f"  left within {CARRY_WINDOW_S} s of the first place being done: {share} (of {n} that finished one)")
    print("  never started play (no player-caused event; only meaningful from the Concert builds on): " + pct(sum(1 for r in rows if r.get("nPlayerCaused", 0) == 0), len(rows)))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--file", default="reports/data/recordings.json")
    ap.add_argument("--group", action="append", default=[], help="name=builds (a range a..b or a comma list)")
    ap.add_argument("--celebrations", default=",".join(CELEBRATION_KINDS), help="measure kinds that count as celebrations")
    args = ap.parse_args()
    with open(args.file) as f:
        rows = json.load(f)
    groups = dict(g.split("=", 1) for g in args.group) if args.group else DEFAULT_GROUPS
    kinds = set(args.celebrations.split(","))
    print(f"{len(rows)} recordings in {args.file}; yardsticks of FINAL_STRATEGY 5.3 (times from the recording's clock)")
    for name, spec in groups.items():
        report(name, pick(rows, spec), kinds)
    return 0


if __name__ == "__main__":
    sys.exit(main())
