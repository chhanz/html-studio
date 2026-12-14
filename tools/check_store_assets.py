#!/usr/bin/env python3
"""Check the store metadata in app.json against what the app catalog will host.

The catalog bakes an app's icon, hero and screenshots from the pinned commit and
drops, with only a warning, any file it does not host. A dropped icon shows as a
placeholder in the store, so this check fails the build instead:

* ``iconPath``: a raster file (.png .webp .jpg .jpeg), at most 256 KiB; a PNG
  must be at least 128 px on each side.
* ``heroImage`` and each ``screenshots`` entry: a raster file, at most 1 MiB.
* ``screenshots``: at most 8, no repeats.
* every path is relative to the manifest and stays inside the app.
* ``minKiroCrewVersion``: three numbers, and not lower than the first stable
  Kiro Crew release that has each seam the manifest declares (SEAM_FLOORS).

Usage: python3 tools/check_store_assets.py [app-root]
"""
from __future__ import annotations

import json
import re
import struct
import sys
from pathlib import Path
from typing import Any, Callable

RASTER = frozenset({".png", ".webp", ".jpg", ".jpeg"})
ICON_MAX_BYTES = 256 * 1024
ICON_PX_MIN = 128
ART_MAX_BYTES = 1024 * 1024
SCREENSHOT_MAX_COUNT = 8

Version = tuple[int, int, int]


def _permissions(manifest: dict[str, Any]) -> dict[str, Any]:
    perms = manifest.get("permissions")
    return perms if isinstance(perms, dict) else {}


# The first stable Kiro Crew release whose sources carry each seam, read from the
# release tags of the public repository. Add a row when the manifest starts using
# a newer seam; the highest floor among the seams in use is the lowest value
# ``minKiroCrewVersion`` may take.
SEAM_FLOORS: tuple[tuple[str, Version, Callable[[dict[str, Any]], bool]], ...] = (
    ("permissions.events slots:user", (0, 3, 0), lambda m: "slots:user" in (_permissions(m).get("events") or [])),
    ("permissions.sessionApproval", (0, 7, 0), lambda m: _permissions(m).get("sessionApproval") is True),
)

_VERSION_RE = re.compile(r"(\d+)\.(\d+)\.(\d+)")


def png_size(data: bytes) -> tuple[int, int] | None:
    """(width, height) of a PNG, or None when the bytes are not one."""
    if data[:8] != b"\x89PNG\r\n\x1a\n" or data[12:16] != b"IHDR":
        return None
    width, height = struct.unpack(">II", data[16:24])
    return width, height


def _asset(root: Path, rel: Any, noun: str, max_bytes: int) -> tuple[Path | None, list[str]]:
    if not isinstance(rel, str) or not rel:
        return None, [f"{noun}: not a path"]
    parts = Path(rel).parts
    if Path(rel).is_absolute() or ".." in parts:
        return None, [f"{noun} '{rel}': must be a relative path inside the app"]
    path = root / rel
    if not path.is_file():
        return None, [f"{noun} '{rel}': file not found"]
    problems = []
    if path.suffix.lower() not in RASTER:
        problems.append(f"{noun} '{rel}': type '{path.suffix}' is not hosted by the catalog (use {', '.join(sorted(RASTER))})")
    size = path.stat().st_size
    if size > max_bytes:
        problems.append(f"{noun} '{rel}': {size} bytes is over the {max_bytes} byte limit")
    return path, problems


def check(root: Path) -> list[str]:
    """Every problem found in the app at *root*; empty when the store metadata is good."""
    try:
        manifest = json.loads((root / "app.json").read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        return [f"app.json: {exc}"]
    problems: list[str] = []

    if "iconPath" not in manifest:
        problems.append("iconPath: missing, the store would show a placeholder")
    else:
        path, found = _asset(root, manifest["iconPath"], "iconPath", ICON_MAX_BYTES)
        problems += found
        if path is not None and path.suffix.lower() == ".png":
            size = png_size(path.read_bytes()[:32])
            if size is None:
                problems.append(f"iconPath '{manifest['iconPath']}': not a readable PNG")
            elif min(size) < ICON_PX_MIN:
                problems.append(f"iconPath '{manifest['iconPath']}': {size[0]}x{size[1]} is under the {ICON_PX_MIN}px floor")

    if "heroImage" in manifest:
        problems += _asset(root, manifest["heroImage"], "heroImage", ART_MAX_BYTES)[1]

    shots = manifest.get("screenshots", [])
    if not isinstance(shots, list):
        problems.append("screenshots: not a list")
    else:
        if len(shots) > SCREENSHOT_MAX_COUNT:
            problems.append(f"screenshots: {len(shots)} entries, the catalog publishes at most {SCREENSHOT_MAX_COUNT}")
        if len(set(map(str, shots))) != len(shots):
            problems.append("screenshots: the same file is listed more than once")
        for shot in shots:
            problems += _asset(root, shot, "screenshot", ART_MAX_BYTES)[1]

    raw = manifest.get("minKiroCrewVersion")
    match = _VERSION_RE.fullmatch(raw) if isinstance(raw, str) else None
    if match is None:
        problems.append(f"minKiroCrewVersion {raw!r}: expected three numbers such as 0.7.0")
    else:
        stated = (int(match[1]), int(match[2]), int(match[3]))
        for seam, floor, used in SEAM_FLOORS:
            if used(manifest) and stated < floor:
                problems.append(
                    f"minKiroCrewVersion {raw}: {seam} needs Kiro Crew {'.'.join(map(str, floor))} or newer"
                )
    return problems


def main(argv: list[str]) -> int:
    root = Path(argv[1]).resolve() if len(argv) > 1 else Path(__file__).resolve().parents[1]
    problems = check(root)
    for problem in problems:
        print(f"store assets: {problem}", file=sys.stderr)
    if problems:
        return 1
    print("store assets OK")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
