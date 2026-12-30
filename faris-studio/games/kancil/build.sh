#!/bin/sh
# Builds the NES game into public/games/roms/kancil.nes. Needs python3 and cc65 (https://cc65.github.io, or: apt install cc65).
set -e
cd "$(dirname "$0")"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cp boot.s kancil.c nes.cfg "$work"
python3 art.py ../../src/content/kancil.json "$work"
(cd "$work" && cl65 -t none -Oirs -C nes.cfg -o kancil.nes boot.s kancil.c)
cp "$work/kancil.nes" ../../public/games/roms/kancil.nes
