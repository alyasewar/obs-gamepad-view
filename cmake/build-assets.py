#!/usr/bin/env python3
"""Draws every controller in every finish and rasterises them for the plugin.

  python3 cmake/build-assets.py --source . --out build/data [--scale 2]

Needs node (runs the drawing code in web/pads.js) and rsvg-convert.
"""

import argparse
import pathlib
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--source", required=True, help="repository root")
    ap.add_argument("--out", required=True, help="plugin data directory to populate")
    ap.add_argument("--scale", type=float, default=2.0, help="pixels per canvas unit")
    args = ap.parse_args()

    for tool, hint in (("node", "nodejs.org"), ("rsvg-convert", "brew install librsvg")):
        if shutil.which(tool) is None:
            sys.exit(f"{tool} not found ({hint})")

    source = pathlib.Path(args.source).resolve()
    out = pathlib.Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    # A finish or controller that was removed must not linger in the data tree.
    for old in ("themes", "controllers"):
        shutil.rmtree(out / old, ignore_errors=True)
    subprocess.run(["node", str(source / "tools/sheets.mjs"), str(out)], check=True)

    sheets = sorted(out.glob("themes/*/*/*.svg"))

    def rasterise(svg):
        subprocess.run(["rsvg-convert", "-z", str(args.scale), str(svg),
                        "-o", str(svg.with_suffix(".png"))], check=True)
        svg.unlink()

    with ThreadPoolExecutor() as pool:
        list(pool.map(rasterise, sheets))

    shutil.copytree(source / "data", out, dirs_exist_ok=True)
    print(f"{len(sheets)} sheets at {args.scale}x -> {out}")


if __name__ == "__main__":
    main()
