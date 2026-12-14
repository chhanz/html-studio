"""Tests for tools/check_store_assets.py: the store metadata gate.

Run:  python3 -m unittest backend/tests/test_store_assets.py
Each broken manifest below is a negative control: the gate must refuse it.
"""
from __future__ import annotations

import json
import struct
import sys
import tempfile
import unittest
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
import check_store_assets as gate  # noqa: E402


def png(width: int, height: int) -> bytes:
    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)

    rows = b"".join(b"\x00" + b"\x00\x00\x00\x00" * width for _ in range(height))
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(rows))
        + chunk(b"IEND", b"")
    )


class StoreAssetGateTests(unittest.TestCase):
    def app(self, tmp: str, **overrides: object) -> Path:
        """A minimal app that passes, with *overrides* applied to its manifest."""
        root = Path(tmp)
        (root / "assets").mkdir(exist_ok=True)
        (root / "assets" / "icon.png").write_bytes(png(512, 512))
        (root / "assets" / "hero.png").write_bytes(png(160, 90))
        for i in range(9):
            (root / "assets" / f"shot{i}.png").write_bytes(png(144, 90))
        manifest: dict[str, object] = {
            "name": "x",
            "minKiroCrewVersion": "0.7.0",
            "iconPath": "assets/icon.png",
            "heroImage": "assets/hero.png",
            "screenshots": ["assets/shot0.png", "assets/shot1.png"],
            "permissions": {"events": ["slots:user"], "sessionApproval": True},
        }
        manifest.update(overrides)
        (root / "app.json").write_text(json.dumps({k: v for k, v in manifest.items() if v is not None}))
        return root

    def problems(self, **overrides: object) -> list[str]:
        with tempfile.TemporaryDirectory() as tmp:
            root = self.app(tmp, **overrides)
            if overrides.get("iconPath") == "assets/icon.svg":
                (root / "assets" / "icon.svg").write_text("<svg xmlns='http://www.w3.org/2000/svg'/>")
            if overrides.get("iconPath") == "assets/small.png":
                (root / "assets" / "small.png").write_bytes(png(64, 64))
            if overrides.get("iconPath") == "assets/heavy.png":
                (root / "assets" / "heavy.png").write_bytes(png(512, 512) + b"\x00" * (gate.ICON_MAX_BYTES + 1))
            if overrides.get("heroImage") == "assets/heavy-hero.png":
                (root / "assets" / "heavy-hero.png").write_bytes(png(160, 90) + b"\x00" * (gate.ART_MAX_BYTES + 1))
            return gate.check(root)

    def test_this_repository_passes(self) -> None:
        self.assertEqual(gate.check(ROOT), [])

    def test_a_good_app_passes(self) -> None:
        self.assertEqual(self.problems(), [])

    def test_svg_icon_is_refused(self) -> None:
        self.assertTrue(any("not hosted by the catalog" in p for p in self.problems(iconPath="assets/icon.svg")))

    def test_small_icon_is_refused(self) -> None:
        self.assertTrue(any("under the 128px floor" in p for p in self.problems(iconPath="assets/small.png")))

    def test_heavy_icon_and_hero_are_refused(self) -> None:
        self.assertTrue(any("byte limit" in p for p in self.problems(iconPath="assets/heavy.png")))
        self.assertTrue(any("byte limit" in p for p in self.problems(heroImage="assets/heavy-hero.png")))

    def test_missing_icon_field_and_missing_files_are_refused(self) -> None:
        self.assertTrue(any("placeholder" in p for p in self.problems(iconPath=None)))
        self.assertTrue(any("file not found" in p for p in self.problems(screenshots=["assets/nope.png"])))

    def test_screenshot_list_rules(self) -> None:
        nine = [f"assets/shot{i}.png" for i in range(9)]
        self.assertTrue(any("at most 8" in p for p in self.problems(screenshots=nine)))
        self.assertTrue(any("more than once" in p for p in self.problems(screenshots=["assets/shot0.png", "assets/shot0.png"])))
        self.assertTrue(any("inside the app" in p for p in self.problems(screenshots=["../shot0.png"])))
        self.assertTrue(any("not a list" in p for p in self.problems(screenshots="assets/shot0.png")))

    def test_minimum_version_follows_the_seams_in_use(self) -> None:
        self.assertTrue(any("sessionApproval needs Kiro Crew 0.7.0" in p for p in self.problems(minKiroCrewVersion="0.1.0")))
        self.assertTrue(any("three numbers" in p for p in self.problems(minKiroCrewVersion="0.7")))
        # Without sessionApproval the floor is the slots:user one.
        only_scope = {"events": ["slots:user"]}
        self.assertEqual(self.problems(minKiroCrewVersion="0.3.0", permissions=only_scope), [])
        self.assertTrue(any("slots:user needs Kiro Crew 0.3.0" in p for p in self.problems(minKiroCrewVersion="0.2.0", permissions=only_scope)))
        # No such seam declared: any well-formed version passes.
        self.assertEqual(self.problems(minKiroCrewVersion="0.1.0", permissions={}), [])


if __name__ == "__main__":
    unittest.main()
