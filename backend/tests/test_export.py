"""Unit tests for backend/export.py.

Run:  python3 -m unittest backend/tests/test_export.py
The real-render tests are skipped when no headless Chromium is available.
"""
from __future__ import annotations

import sys
import tempfile
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import export  # noqa: E402
import preview  # noqa: E402

BROWSER = export.find_browser()


def pdf_pages(data: bytes) -> int:
    return data.count(b"/Type /Page") - data.count(b"/Type /Pages")


class NameTests(unittest.TestCase):
    def test_safe_pdf_name(self) -> None:
        self.assertEqual(export.safe_pdf_name("Acme Q3 review"), "Acme Q3 review.pdf")
        self.assertEqual(export.safe_pdf_name("a/b:c*d"), "a_b_c_d.pdf")
        self.assertEqual(export.safe_pdf_name("   "), "deck.pdf")
        self.assertEqual(export.safe_pdf_name("분기 리뷰"), "분기 리뷰.pdf")


class JobTests(unittest.TestCase):
    def test_unknown_job(self) -> None:
        self.assertIsNone(export.ExportJobs().status("nope"))

    def test_job_error_when_browser_missing(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            jobs = export.ExportJobs()
            jid = jobs.start("/definitely/not/a/browser", "http://127.0.0.1:1/x.html", Path(tmp) / "o.pdf")
            for _ in range(50):
                st = jobs.status(jid)
                if st and st["state"] != "running":
                    break
                time.sleep(0.05)
            self.assertEqual(st["state"], "error")
            self.assertEqual(st["error"], "pdf_failed")


@unittest.skipIf(BROWSER is None, "no headless Chromium available")
class RenderTests(unittest.TestCase):
    def test_renders_deck_output_with_print_rules(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp) / "deck"
            (deck / "out").mkdir(parents=True)
            (deck / "out" / "index.html").write_text(
                "<html><head><style>@page{size:1280px 720px;margin:0}html,body{margin:0;padding:0}"
                ".slide{box-sizing:border-box;width:1280px;height:720px;overflow:hidden;break-after:page;background:#123;color:#fff}"
                ".slide:last-of-type{break-after:auto}"
                "@media print{.hidden-in-print{display:none}}</style></head><body>"
                "<section class='slide'>one</section><section class='slide'>two</section>"
                "<section class='slide hidden-in-print'>three</section></body></html>"
            )
            p = preview.DeckPreview(deck, "slides", None, extra_files=("out/index.html",))
            port = p.start()
            try:
                out = deck / "deck.pdf"
                export.render_pdf(BROWSER, f"http://127.0.0.1:{port}/out/index.html", out, timeout=60)
                data = out.read_bytes()
                self.assertTrue(data.startswith(b"%PDF"))
                self.assertEqual(pdf_pages(data), 2)  # hidden-in-print slide excluded
                self.assertFalse(out.with_suffix(".pdf.part").exists())
            finally:
                p.stop()


@unittest.skipIf(BROWSER is None, "no headless Chromium available")
class BuiltinOutputPrintTests(unittest.TestCase):
    def test_print_document_renders_one_page_per_slide(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp) / "deck"
            (deck / "slides").mkdir(parents=True)
            for i in range(3):
                (deck / "slides" / f"{(i + 1) * 10:03d}.html").write_text(f"<section class='slide'><h1>S{i}</h1></section>")
            p = preview.DeckPreview(deck, "slides", None)
            port = p.start()
            try:
                out = deck / "deck.pdf"
                export.render_pdf(BROWSER, f"http://127.0.0.1:{port}/print", out, timeout=60)
                self.assertEqual(pdf_pages(out.read_bytes()), 3)
            finally:
                p.stop()

    def test_print_flattens_blurred_shadows_unless_the_deck_opts_out(self) -> None:
        """Chromium writes a blurred box-shadow into the PDF as a soft mask, which
        macOS Preview paints as a grey slab. By default the print document drops
        blur effects, so the PDF carries no soft masks; studio.json
        {"print": {"flatten": false}} keeps them (and the masks come back)."""
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp) / "deck"
            (deck / "slides").mkdir(parents=True)
            (deck / "deck.css").write_text(".card{background:#fff;box-shadow:0 18px 44px rgba(22,29,38,.4);padding:40px}")
            for i in range(2):
                (deck / "slides" / f"{(i + 1) * 10:03d}.html").write_text(f"<section class='slide'><div class='card'>S{i}</div></section>")
            p = preview.DeckPreview(deck, "slides", "deck.css")
            port = p.start()
            out = deck / "deck.pdf"
            try:
                self.assertTrue(p.print_flatten())
                self.assertIn("box-shadow:none!important", p.render_print())
                export.render_pdf(BROWSER, f"http://127.0.0.1:{port}/print", out, timeout=60, expected_pages=2)
                flat = out.read_bytes()
                self.assertEqual(flat.count(b"/SMask"), 0, "flattened PDF still carries soft masks")
                # Opt out: shadows stay, so soft masks come back (negative control for the check above).
                (deck / "studio.json").write_text('{"print": {"flatten": false}}')
                self.assertFalse(p.print_flatten())
                self.assertNotIn("box-shadow:none!important", p.render_print())
                export.render_pdf(BROWSER, f"http://127.0.0.1:{port}/print", out, timeout=60, expected_pages=2)
                self.assertGreater(out.read_bytes().count(b"/SMask"), 0, "shadowed PDF should carry soft masks")
            finally:
                p.stop()

    def test_pdf_with_wrong_page_count_is_refused_not_saved(self) -> None:
        """A preview server that is gone mid-render leaves Chromium an error page,
        which prints as ONE page; that must not land in deck.pdf. The expected
        count is the deck's visible slides; a mismatch raises and leaves no file."""
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp) / "deck"
            (deck / "slides").mkdir(parents=True)
            for i in range(3):
                (deck / "slides" / f"{(i + 1) * 10:03d}.html").write_text(f"<section class='slide'><h1>S{i}</h1></section>")
            (deck / "slides" / "040.html").write_text("<section class='slide' hidden><h1>backup</h1></section>")
            p = preview.DeckPreview(deck, "slides", None)
            port = p.start()
            self.assertEqual(p.print_page_count(), 3)  # the hidden slide prints no page
            out = deck / "deck.pdf"
            try:
                # Correct count: saved.
                export.render_pdf(BROWSER, f"http://127.0.0.1:{port}/print", out, timeout=60, expected_pages=3)
                self.assertEqual(pdf_pages(out.read_bytes()), 3)
                out.unlink()
                # Server gone (what a registry restart used to do): one error page, refused.
                p.stop()
                with self.assertRaises(export.PdfPageMismatch) as cm:
                    export.render_pdf(BROWSER, f"http://127.0.0.1:{port}/print", out, timeout=60, expected_pages=3)
                self.assertEqual((cm.exception.expected, cm.exception.got), (3, 1))
                self.assertFalse(out.exists())
                self.assertFalse(out.with_suffix(".pdf.part").exists())
            finally:
                p.stop()

    def test_export_job_retries_once_then_reports_page_mismatch(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp) / "deck"
            (deck / "slides").mkdir(parents=True)
            (deck / "slides" / "010.html").write_text("<section class='slide'><h1>S</h1></section>")
            p = preview.DeckPreview(deck, "slides", None)
            port = p.start()
            p.stop()  # dead server: every render yields the one-page error document
            jobs = export.ExportJobs()
            job = jobs.start(BROWSER, f"http://127.0.0.1:{port}/print", deck / "deck.pdf", expected_pages=4)
            for _ in range(600):
                rec = jobs.status(job)
                if rec and rec["state"] != "running":
                    break
                time.sleep(0.1)
            self.assertEqual(rec["state"], "error")
            self.assertEqual(rec["error"], "pdf_pages")
            self.assertEqual((rec["expected"], rec["got"]), (4, 1))
            self.assertFalse((deck / "deck.pdf").exists())

    def test_print_page_honours_rules_scoped_to_the_studio_stage_wrapper(self) -> None:
        """Themes and decks scope their no-runtime rules (logo sizes, static chrome)
        to ``.hs-stage``, the wrapper the slide view and thumbnails use. A print
        page must carry the same hook, or a slide prints differently from how the
        studio shows it (seen as a cover filled by a full-size AWS logo)."""
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp) / "deck"
            (deck / "assets").mkdir(parents=True)
            # A 400x400 PNG so the natural size is unmistakable.
            import base64, struct, zlib
            raw = b"".join(b"\x00" + b"\xff\x00\x00" * 400 for _ in range(400))
            def chunk(t: bytes, d: bytes) -> bytes:
                return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
            png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 400, 400, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")
            (deck / "assets" / "logo.png").write_bytes(png)
            (deck / "index.html").write_text(
                "<!doctype html><html><head><meta charset='utf-8'><style>"
                ".hs-stage .brand img{width:50px;height:auto}"
                "</style></head><body>"
                "<section class='slide'><div class='brand'><img src='assets/logo.png'></div></section>"
                "</body></html>"
            )
            p = preview.DeckPreview(deck, ".", None, entry="index.html")
            port = p.start()
            try:
                import subprocess
                import urllib.request
                # The print document carries slides only (no deck scripts), so the
                # probe is appended to a copy served from the same origin.
                doc = urllib.request.urlopen(f"http://127.0.0.1:{port}/print", timeout=10).read().decode()
                probe = (
                    "<script>window.addEventListener('load',()=>{const i=document.querySelector('img');"
                    "document.title='w='+Math.round(i.getBoundingClientRect().width)})</script>"
                )
                (deck / "assets" / "__probe.html").write_text(doc.replace("</body>", probe + "</body>"))
                r = subprocess.run(
                    [BROWSER, "--headless", "--disable-gpu", "--no-sandbox", "--use-mock-keychain", "--password-store=basic",
                     "--no-first-run", "--window-size=1280,720", "--virtual-time-budget=3000", "--dump-dom",
                     f"http://127.0.0.1:{port}/assets/__probe.html"],
                    capture_output=True, text=True, timeout=60,
                )
            finally:
                p.stop()
            import re
            m = re.search(r"<title>(.*?)</title>", r.stdout, re.S)
            self.assertIsNotNone(m, r.stdout[:300])
            self.assertEqual(m.group(1), "w=50")

    def test_print_survives_deck_defining_a_fixed_stage_and_hidden_slides(self) -> None:
        """A single-file deck whose own CSS makes `.stage` a fixed, clipped 16:9 box
        (and hides every slide until the runtime marks it active) must still print
        one page per slide. Before the fix the print body carried the deck's `stage`
        class, so the deck's rule clipped the whole document to one page."""
        with tempfile.TemporaryDirectory() as tmp:
            deck = Path(tmp) / "deck"
            deck.mkdir()
            sections = "".join(f"<section class='slide'><h1>S{i}</h1></section>" for i in range(3))
            (deck / "index.html").write_text(
                "<!doctype html><html><head><meta charset='utf-8'><style>"
                "html,body{height:100%;overflow:hidden}"
                ".stage{position:fixed;top:0;left:0;width:1920px;height:1080px;overflow:hidden;"
                "transform:scale(.5);container-type:size}"
                ".slide{position:fixed;inset:0;opacity:0;visibility:hidden;transform:translateY(20px)}"
                ".slide.active{opacity:1;visibility:visible;transform:none}"
                f"</style></head><body><div class='stage'>{sections}</div></body></html>"
            )
            p = preview.DeckPreview(deck, ".", None, entry="index.html")
            port = p.start()
            try:
                out = deck / "deck.pdf"
                export.render_pdf(BROWSER, f"http://127.0.0.1:{port}/print", out, timeout=60)
                self.assertEqual(pdf_pages(out.read_bytes()), 3)
            finally:
                p.stop()


if __name__ == "__main__":
    unittest.main()
