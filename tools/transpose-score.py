#!/usr/bin/env python3
"""Moves a score to another key: `python3 tools/transpose-score.py <world id> <semitones> [--flats]`.

A score (`src/audio/scores/<id>.ts`, with `<id>.parts.ts` if it has one) names its key three ways:
the `tonic`, the chord names in `chords`, and the register of each line (the MIDI "floor" given to
`struck`, `held` and `line`, and `sprayFloor`). The notes themselves are written as roles in the
harmony, so moving those three moves the whole piece. An unpitched line has a floor of 0 and is
left alone. Run the tests afterwards: they check every note is in key and in playable range.
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCORES = ROOT / "src" / "audio" / "scores"
SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
NOTE = re.compile(r"^([A-G](?:#|b)?)(.*)$")


def pitch_class(name: str) -> int:
    return (SHARPS.index(name) if name in SHARPS else FLATS.index(name)) % 12


def move_note(name: str, by: int, flats: bool) -> str:
    return (FLATS if flats else SHARPS)[(pitch_class(name) + by) % 12]


def move_chord(chord: str, by: int, flats: bool) -> str:
    """Moves a chord name such as `F#m7` or `D/F#`."""
    head, _, bass = chord.partition("/")
    match = NOTE.match(head)
    if not match:
        return chord
    moved = move_note(match.group(1), by, flats) + match.group(2)
    return f"{moved}/{move_note(bass, by, flats)}" if bass else moved


def move_floor(text: str, by: int) -> str:
    value = int(text)
    return text if value == 0 else str(value + by)


def transpose(source: str, by: int, flats: bool) -> str:
    source = re.sub(
        r"(tonic:\s*')([A-G](?:#|b)?)(')",
        lambda m: m.group(1) + move_note(m.group(2), by, flats) + m.group(3),
        source,
    )

    def chords(match: re.Match[str]) -> str:
        body = re.sub(
            r"'([^']*)'",
            lambda c: "'" + " ".join(move_chord(part, by, flats) for part in c.group(1).split(" ")) + "'",
            match.group(2),
        )
        return match.group(1) + body + match.group(3)

    source = re.sub(r"(chords:\s*\[)([^\]]*)(\])", chords, source)
    # struck('id', 'Name', 'instrument', FLOOR, ... and held(...): the floor is the fourth argument.
    source = re.sub(
        r"((?:struck|held)\(\s*'[^']*',\s*(?:'[^']*'|\"[^\"]*\"),\s*'[^']*',\s*)(\d+)",
        lambda m: m.group(1) + move_floor(m.group(2), by),
        source,
    )
    # line('instrument', FLOOR, ...: the second argument.
    source = re.sub(
        r"(\bline\(\s*'[^']*',\s*)(\d+)",
        lambda m: m.group(1) + move_floor(m.group(2), by),
        source,
    )
    return re.sub(r"(sprayFloor:\s*)(\d+)", lambda m: m.group(1) + move_floor(m.group(2), by), source)


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__)
        return 1
    world, by = sys.argv[1], int(sys.argv[2])
    flats = "--flats" in sys.argv
    files = [path for path in (SCORES / f"{world}.ts", SCORES / f"{world}.parts.ts") if path.exists()]
    if not files:
        print(f"No score for {world}")
        return 1
    for path in files:
        path.write_text(transpose(path.read_text(), by, flats))
        print(f"moved {path.name} by {by:+d}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
