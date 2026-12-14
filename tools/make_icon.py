#!/usr/bin/env python3
"""Render assets/icon.svg to assets/icon.png (512x512, transparent background).

The app catalog hosts raster icons only (.png, .webp, .jpg; at most 256 KiB; at
least 128 px), so the manifest's ``iconPath`` names this PNG. The SVG stays the
source: edit it, then run ``python3 tools/make_icon.py`` and commit both files.

Needs a Chromium-based browser, found the same way Check and PDF find one.
"""
from __future__ import annotations

import struct
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
import export  # noqa: E402

SIZE = 512
MAX_BYTES = 256 * 1024
SRC = ROOT / "assets" / "icon.svg"
OUT = ROOT / "assets" / "icon.png"


def png_info(data: bytes) -> tuple[int, int, int]:
    """(width, height, colour type) from a PNG's IHDR chunk."""
    if data[:8] != b"\x89PNG\r\n\x1a\n" or data[12:16] != b"IHDR":
        raise ValueError("not a PNG")
    width, height, _depth, colour = struct.unpack(">IIBB", data[16:26])
    return width, height, colour


def main() -> int:
    browser = export.find_browser()
    if browser is None:
        print("no Chromium-based browser found", file=sys.stderr)
        return 1
    with tempfile.TemporaryDirectory(prefix="html-studio-icon-") as tmp:
        page = Path(tmp) / "icon.html"
        shot = Path(tmp) / "icon.png"
        page.write_text(
            "<!doctype html><html><head><meta charset='utf-8'><style>"
            "html,body{margin:0;background:transparent}"
            f"img{{display:block;width:{SIZE}px;height:{SIZE}px}}"
            f"</style></head><body><img src='{SRC.as_uri()}' alt=''></body></html>",
            encoding="utf-8",
        )
        cmd = [
            browser, "--headless", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
            f"--user-data-dir={Path(tmp) / 'profile'}", "--use-mock-keychain", "--password-store=basic",
            "--no-first-run", "--no-default-browser-check", "--disable-extensions",
            "--default-background-color=00000000", "--force-device-scale-factor=1",
            f"--window-size={SIZE},{SIZE}", f"--screenshot={shot}", page.as_uri(),
        ]
        with open(Path(tmp) / "stderr.log", "w", encoding="utf-8") as errf:
            subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=errf, timeout=60, check=False)
        if not shot.is_file():
            print("the browser wrote no screenshot", file=sys.stderr)
            return 1
        data = shot.read_bytes()
    width, height, colour = png_info(data)
    problems = []
    if (width, height) != (SIZE, SIZE):
        problems.append(f"size is {width}x{height}, expected {SIZE}x{SIZE}")
    if colour != 6:
        problems.append(f"colour type is {colour}, expected 6 (RGBA)")
    if len(data) > MAX_BYTES:
        problems.append(f"{len(data)} bytes is over the {MAX_BYTES} byte limit")
    if problems:
        print("icon not written: " + "; ".join(problems), file=sys.stderr)
        return 1
    OUT.write_bytes(data)
    print(f"wrote {OUT.relative_to(ROOT)}: {width}x{height}, RGBA, {len(data)} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
