"""HTML Studio backend.

A small stdlib-only HTTP server managed by Kiro Crew. The dashboard never
talks to this process directly: every request is forwarded by the gateway
through ``/apps/html-studio/api/*`` and signed with the per-app proxy secret.
We verify that signature on every route except ``/health``, which the gateway
probes unsigned.

Environment injected by Kiro Crew at spawn time:
  PORT                    port to bind on 127.0.0.1
  KIROCREW_APP_NAME       app name (html-studio)
  KIROCREW_HOME           Kiro Crew config dir (~/.kiro/crew)
  KIROCREW_PROXY_SECRET   HMAC key shared with the gateway
"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import subprocess
import sys
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Callable
from urllib.parse import parse_qs, urlsplit

sys.path.insert(0, str(Path(__file__).resolve().parent))
import decks as deck_lib  # noqa: E402
import preview as preview_lib  # noqa: E402
import build as build_lib  # noqa: E402
import design as design_lib  # noqa: E402
import pinqueue as queue_lib  # noqa: E402
import check as check_lib  # noqa: E402
import source as source_lib  # noqa: E402
import arrange as arrange_lib  # noqa: E402
import layouts as layouts_lib  # noqa: E402
import newdeck as newdeck_lib  # noqa: E402
import tweak as tweak_lib  # noqa: E402
import notes as notes_lib  # noqa: E402
import export as export_lib  # noqa: E402

PDF_JOBS = export_lib.ExportJobs()
CHECK_JOBS = check_lib.CheckJobs()
BUILD_JOBS = check_lib.CheckJobs("build")  # external build commands run off the request thread

PREVIEWS = preview_lib.PreviewRegistry()

APP_NAME = os.environ.get("KIROCREW_APP_NAME", "html-studio")
APP_VERSION = "0.1.37"
PORT = int(os.environ.get("PORT", "9100"))
HOME = Path(os.environ.get("KIROCREW_HOME", str(Path.home() / ".kiro" / "crew")))
DATA_DIR = HOME / "apps" / APP_NAME / "data"


def _resolve_layout(layout_id: str) -> str | None:
    try:
        return layouts_lib.read_layout(DATA_DIR, layout_id)
    except layouts_lib.LayoutError:
        return None


preview_lib.LAYOUT_RESOLVER = _resolve_layout


def _assemble_show(deck: Path, slides_dir: str, css_rel: str | None, extra_css: str) -> str | None:
    page, _issues, _note = build_lib.assemble(deck, slides_dir, css_rel, base_href="/", extra_css=extra_css)
    return page


preview_lib.SHOW_ASSEMBLER = _assemble_show

_PROXY_HEADER = "X-KiroCrew-Proxy"
_MAX_SKEW_SECONDS = 60
_PICK_FOLDER_TIMEOUT = 120
# The chooser must be hosted by a foreground process or it opens BEHIND the
# app window. Self-"activate" costs ~2s; activating System Events costs ~0.3s.
_PICK_FOLDER_PROMPT = "Choose a folder that contains slide decks"


def _pick_folder_script(start_dir: str | None) -> str:
    # `choose folder` runs OUTSIDE the tell block on purpose: inside it the
    # command is sent to System Events as an Apple event, which a sandboxed
    # backend may not be allowed to do; outside, osascript handles it itself.
    where = f' default location (POSIX file "{start_dir}")' if start_dir else ""
    return "\n".join(
        [
            'tell application "System Events" to activate',
            "try",
            f'  set chosen to choose folder with prompt "{_PICK_FOLDER_PROMPT}"{where}',
            "  return POSIX path of chosen",
            "on error number -128",
            '  return ""',
            "end try",
        ]
    )


def _log(msg: str) -> None:
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", file=sys.stderr, flush=True)


# --------------------------------------------------------------------------- auth
def verify_proxy_signature(header_value: str, *, method: str, target: str, body: bytes) -> bool:
    """Return True iff the gateway signature is present, fresh and valid.

    Signature format: ``<ts>:<hmac_sha256(secret, "<ts>:<METHOD>:<target>:<sha256(body)>")>``
    where ``target`` is the raw request-target as received (path + query).
    Fails closed on any missing or malformed input.
    """
    secret = os.environ.get("KIROCREW_PROXY_SECRET", "")
    if not secret or not header_value or ":" not in header_value:
        return False
    ts_str, _, sig = header_value.partition(":")
    if not ts_str.isdigit() or not sig:
        return False
    if abs(time.time() - int(ts_str)) > _MAX_SKEW_SECONDS:
        return False
    body_hash = hashlib.sha256(body or b"").hexdigest()
    msg = f"{ts_str}:{method}:{target}:{body_hash}"
    expected = hmac.new(secret.encode(), msg.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, sig)


# ------------------------------------------------------------------------- routes
Route = Callable[["Handler", dict[str, Any]], tuple[int, Any]]


def route_health(_h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    return 200, {"status": "ok", "app": APP_NAME, "version": APP_VERSION, "routes": len(ROUTES)}


def route_status(_h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    return 200, {
        "app": APP_NAME,
        "version": APP_VERSION,
        "python": sys.version.split()[0],
        "dataDir": str(DATA_DIR),
        "pickerSupported": _picker_supported(),
    }


def _picker_supported() -> bool:
    return sys.platform == "darwin" and not os.environ.get("HTML_STUDIO_NO_PICKER")


def _pick_folder() -> str | None:
    """Open the OS folder chooser; return the chosen path or None when cancelled.

    Starts in the parent of the most recently added root so repeat additions
    need fewer clicks. Quotes in the path are rejected rather than escaped.
    """
    start: str | None = None
    roots = deck_lib.list_roots(DATA_DIR)
    if roots:
        parent = Path(roots[-1]).parent
        if parent.is_dir() and '"' not in str(parent):
            start = str(parent)
    proc = subprocess.run(
        ["/usr/bin/osascript", "-e", _pick_folder_script(start)],
        capture_output=True, text=True, timeout=_PICK_FOLDER_TIMEOUT, check=False,
    )
    if proc.returncode != 0:
        detail = (proc.stderr or proc.stdout or "").strip().replace("\n", " ")[:300]
        _log(f"folder chooser failed rc={proc.returncode}: {detail}")
        raise RuntimeError(f"osascript exited {proc.returncode}: {detail or 'no output'}")
    path = proc.stdout.strip().rstrip("/")
    return path or None


def route_roots(_h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    return 200, {"roots": deck_lib.list_roots(DATA_DIR), "pickerSupported": _picker_supported()}


def route_roots_add(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """Add a root by path. Without a path, callers must use the async picker (/roots/pick)."""
    raw = body.get("path")
    if not isinstance(raw, str) or not raw.strip():
        return 400, {"error": "path_required"}
    try:
        roots = deck_lib.add_root(DATA_DIR, raw)
    except deck_lib.RootError as exc:
        return 400, {"error": exc.code, "detail": str(exc)}
    return 200, {"roots": roots, "added": str(deck_lib.validate_root(raw))}


# --- async folder picker -------------------------------------------------
# The gateway proxy times out after ~30s, but a user may keep the OS folder
# dialog open far longer. So the dialog runs in a background thread and the
# UI polls for its outcome instead of blocking one request on it.
_PICKS: dict[str, dict[str, Any]] = {}
_PICKS_LOCK = threading.Lock()
_PICK_TTL = 600


def _pick_worker(pick_id: str) -> None:
    try:
        path = _pick_folder()
        if path is None:
            outcome = {"state": "cancelled"}
        else:
            try:
                roots = deck_lib.add_root(DATA_DIR, path)
                outcome = {"state": "added", "roots": roots, "added": str(deck_lib.validate_root(path))}
            except deck_lib.RootError as exc:
                outcome = {"state": "error", "error": exc.code, "detail": str(exc)}
    except Exception as exc:  # chooser failed to open, timeout, ...
        outcome = {"state": "error", "error": "folder_chooser_failed", "detail": str(exc)}
    with _PICKS_LOCK:
        _PICKS[pick_id].update(outcome, finished=time.time())


def route_roots_pick_start(_h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    if not _picker_supported():
        return 400, {"error": "picker_unsupported"}
    pick_id = uuid.uuid4().hex[:12]
    with _PICKS_LOCK:
        # Drop stale records; refuse a second concurrent dialog.
        now = time.time()
        for k in [k for k, v in _PICKS.items() if v.get("finished") and now - v["finished"] > _PICK_TTL]:
            _PICKS.pop(k, None)
        if any(v["state"] == "pending" for v in _PICKS.values()):
            return 409, {"error": "picker_busy"}
        _PICKS[pick_id] = {"state": "pending", "started": now}
    threading.Thread(target=_pick_worker, args=(pick_id,), daemon=True).start()
    return 200, {"id": pick_id, "state": "pending"}


def route_roots_pick_status(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    pick_id = parse_qs(urlsplit(h.path).query).get("id", [""])[0]
    with _PICKS_LOCK:
        rec = _PICKS.get(pick_id)
        if rec is None:
            return 404, {"error": "unknown_pick"}
        return 200, {"id": pick_id, **{k: v for k, v in rec.items() if k not in ("started", "finished")}}


def route_roots_remove(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    raw = body.get("path")
    if not isinstance(raw, str):
        return 400, {"error": "path_required"}
    return 200, {"roots": deck_lib.remove_root(DATA_DIR, raw)}


def route_decks(_h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    roots = deck_lib.list_roots(DATA_DIR)
    return 200, {"roots": roots, "decks": deck_lib.scan_decks(roots)}


_CSS_CANDIDATES = ("assets/deck.css", "out/assets/deck.css", "deck.css", "tokens.css")


def _deck_under_roots(raw: str) -> Path | None:
    """Return the deck folder if it lives under a registered root, else None."""
    try:
        deck = Path(raw).resolve()
    except (OSError, RuntimeError):
        return None
    if not deck.is_dir():
        return None
    for root in deck_lib.list_roots(DATA_DIR):
        r = Path(root).resolve()
        if deck == r or r in deck.parents:
            return deck
    return None


def _deck_css(deck: Path) -> str | None:
    """Pick the deck's stylesheet: studio.json 'css' first, then common locations."""
    studio = deck_lib._read_studio(deck) or {}
    candidates = []
    if isinstance(studio.get("css"), str) and studio["css"].strip():
        candidates.append(studio["css"].strip())
    candidates.extend(_CSS_CANDIDATES)
    for rel in candidates:
        target = (deck / rel)
        try:
            target.resolve().relative_to(deck.resolve())
        except ValueError:
            continue
        if target.is_file():
            return rel
    return None


def route_preview_start(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 404, {"error": "not_a_deck"}
    css = _deck_css(deck)
    entry = info.get("entry")
    output = build_lib.build_contract(deck, entry)["output"]
    p = PREVIEWS.ensure(deck, info["slidesDir"], css, extra_files=(output,), entry=entry)
    return 200, {
        "port": p.port,
        "baseUrl": f"http://127.0.0.1:{p.port}",
        "slides": info["slides"],
        "kind": info["kind"],
        "css": css,
        "output": output,
        "modifiedAt": info["modifiedAt"],
        "stage": {"width": preview_lib.STAGE_W, "height": preview_lib.STAGE_H},
    }


def route_preview_stop(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    raw = str(body.get("path", ""))
    stopped = PREVIEWS.stop(Path(raw)) if raw else False
    return 200, {"stopped": stopped}


def route_build_info(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    deck_info = deck_lib.describe_deck(deck, deck)
    info = build_lib.build_contract(deck, deck_info.get("entry") if deck_info else None, deck_info.get("slidesDir") if deck_info else None)
    info["trusted"] = bool(info["command"]) and build_lib.is_trusted(DATA_DIR, deck, info["command"])
    return 200, info


def route_build_adopt(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /build/adopt {path}: write the deck's detected build script into studio.json
    as its build command. Answers the refreshed build info; consent is still asked on build."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    deck_info = deck_lib.describe_deck(deck, deck)
    if deck_info is None:
        return 404, {"error": "not_a_deck"}
    try:
        if build_lib.adopt_script(deck) is None:
            return 404, {"error": "no_script"}
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    info = build_lib.build_contract(deck, deck_info.get("entry"), deck_info.get("slidesDir"))
    info["trusted"] = bool(info["command"]) and build_lib.is_trusted(DATA_DIR, deck, info["command"])
    return 200, info


def _start_external_build(deck: Path, info: dict[str, Any], command: str, output: str) -> str:
    """Run a trusted external command in the background; the caller polls GET /build?id=.

    The dashboard proxy gives a request about 30 seconds, and a real deck's
    build script can take longer than that, so the request returns at once."""
    job_id = BUILD_JOBS.start(lambda: build_lib.run_external(deck, command, output))
    _log(f"build {job_id} started for {deck}: {command[:80]}")
    return job_id


def route_build(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """Run the deck build. ``{"trust": true}`` records consent for the declared command.

    A built-in build answers with its result. An external command answers
    ``{"job": id, "state": "running"}`` and the result is fetched with GET /build?id=.
    """
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 404, {"error": "not_a_deck"}
    contract = build_lib.build_contract(deck, info.get("entry"), info.get("slidesDir"))
    command = contract["command"]
    if command:
        if body.get("trust"):
            build_lib.trust(DATA_DIR, deck, command)
        elif not build_lib.is_trusted(DATA_DIR, deck, command):
            # Consent is a normal outcome, not a transport error: answer 200 so the
            # UI gets the command text regardless of how the SDK surfaces non-2xx.
            return 200, {"ok": False, "needsTrust": True, "error": "untrusted_command", "command": command}
        return 200, {"job": _start_external_build(deck, info, command, contract["output"]), "state": "running"}
    try:
        result = build_lib.build(DATA_DIR, deck, info["slidesDir"], entry=info.get("entry"), css_rel=_deck_css(deck))
    except build_lib.BuildError as exc:
        return 200, {"ok": False, "error": exc.code, "stderr": str(exc)}
    return 200, result


def route_build_status(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /build?id=<job>: ``{state: running|done|error, result?}`` for an external build."""
    job_id = parse_qs(urlsplit(h.path).query).get("id", [""])[0]
    rec = BUILD_JOBS.status(job_id)
    if rec is None:
        return 404, {"error": "unknown_job"}
    return 200, rec


# --- design (DESIGN.md → tokens.css) ---------------------------------------
def _design_payload(deck: Path) -> dict[str, Any]:
    d = design_lib.read_design(deck)
    tokens = deck / design_lib.TOKENS_FILE
    stale = False
    if d is not None and tokens.is_file():
        try:
            stale = tokens.read_text(encoding="utf-8") != design_lib.tokens_css(d)
        except OSError:
            stale = True
    return {
        "present": d is not None,
        "design": d.as_dict() if d is not None else None,
        "empty": d.empty if d is not None else True,
        "tokens": design_lib.TOKENS_FILE,
        "tokensExists": tokens.is_file(),
        "tokensStale": stale,
        "css": _deck_css(deck),
    }


def route_design(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /design?path=<deck>: parsed DESIGN.md (if any) and tokens.css state."""
    deck = _deck_under_roots(parse_qs(urlsplit(h.path).query).get("path", [""])[0])
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    return 200, _design_payload(deck)


def route_design_tokens(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /design/tokens {path}: write <deck>/tokens.css from DESIGN.md (explicit user action)."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    d = design_lib.read_design(deck)
    if d is None:
        return 409, {"error": "no_design_md"}
    if d.empty:
        return 409, {"error": "design_md_empty"}
    try:
        design_lib.write_tokens(deck, d)
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    _log(f"tokens.css written for {deck}")
    # The preview may now pick tokens.css as the deck stylesheet: restart it with the new css.
    info = deck_lib.describe_deck(deck, deck)
    if info is not None:
        PREVIEWS.ensure(deck, info["slidesDir"], _deck_css(deck), entry=info.get("entry"))
    return 200, _design_payload(deck)


# --- speaker notes (notes/<slide>.md sidecars) ------------------------------
def _slide_names_for(deck: Path) -> list[str] | None:
    info = deck_lib.describe_deck(deck, deck)
    return None if info is None else list(info["slides"])


def route_notes_list(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /notes?path=<deck>: slides that have notes, and orphan notes."""
    deck = _deck_under_roots(parse_qs(urlsplit(h.path).query).get("path", [""])[0])
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    slides = _slide_names_for(deck)
    if slides is None:
        return 409, {"error": "not_a_deck"}
    return 200, notes_lib.list_notes(deck, slides)


def route_note_get(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /note?path=<deck>&slide=<name>: the note text ('' if none)."""
    q = parse_qs(urlsplit(h.path).query)
    deck = _deck_under_roots(q.get("path", [""])[0])
    slide = q.get("slide", [""])[0]
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    slides = _slide_names_for(deck)
    if slides is None or slide not in slides:
        return 404, {"error": "unknown_slide"}
    return 200, {"slide": slide, "file": f"{notes_lib.NOTES_DIR}/{notes_lib.note_name(slide)}", "text": notes_lib.read_note(deck, slide)}


def route_note_put(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /note {path, slide, text}: write (or remove when empty) the slide's note."""
    deck = _deck_under_roots(str(body.get("path", "")))
    slide = str(body.get("slide", ""))
    text = body.get("text", "")
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    if not isinstance(text, str) or len(text) > 200_000:
        return 400, {"error": "bad_text"}
    slides = _slide_names_for(deck)
    if slides is None or slide not in slides:
        return 404, {"error": "unknown_slide"}
    try:
        notes_lib.write_note(deck, slide, text)
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    return 200, {"slide": slide, "file": f"{notes_lib.NOTES_DIR}/{notes_lib.note_name(slide)}", "exists": bool(text.strip())}


# --- slide source (code editor) ----------------------------------------------
def route_source_get(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /source?path=<deck>&slide=<name>: one slide's HTML, with the file mtime."""
    q = parse_qs(urlsplit(h.path).query)
    deck = _deck_under_roots(q.get("path", [""])[0])
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 404, {"error": "not_a_deck"}
    try:
        return 200, source_lib.read_source(deck, info["slidesDir"], info.get("entry"), q.get("slide", [""])[0])
    except source_lib.SourceError as exc:
        return 404, {"error": exc.code}
    except OSError as exc:
        return 500, {"error": "read_failed", "detail": str(exc)}


def route_source_put(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /source {path, slide, text, mtime?}: write the slide's HTML.

    ``mtime`` is the value the editor loaded; a different file on disk answers
    409 with the current mtime (omit ``mtime`` to overwrite). When the deck's
    built output exists, the deck is rebuilt too, so the output view stays in
    step; an external build command that still needs consent is not run
    (``rebuild.skipped``).
    """
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    text = body.get("text")
    if not isinstance(text, str):
        return 400, {"error": "bad_text"}
    mtime = body.get("mtime")
    if mtime is not None and not isinstance(mtime, (int, float)):
        return 400, {"error": "bad_mtime"}
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 404, {"error": "not_a_deck"}
    try:
        result = source_lib.write_source(deck, info["slidesDir"], info.get("entry"), str(body.get("slide", "")), text, mtime)
    except source_lib.Conflict as exc:
        return 409, {"error": "conflict", "mtime": exc.mtime}
    except source_lib.SourceError as exc:
        return 400 if exc.code in ("too_large", "not_one_section") else 404, {"error": exc.code}
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    _maybe_rebuild(deck, info, result)
    return 200, result


def _maybe_rebuild(deck: Path, info: dict[str, Any], result: dict[str, Any]) -> None:
    """After an edit: rebuild a deck whose output exists, unless its external
    command still needs consent. The outcome goes into ``result["rebuild"]``."""
    contract = build_lib.build_contract(deck, info.get("entry"), info.get("slidesDir"))
    if not contract["outputExists"]:
        return
    if contract["command"]:
        if not build_lib.is_trusted(DATA_DIR, deck, contract["command"]):
            result["rebuild"] = {"skipped": "needs_trust"}
        else:
            result["rebuild"] = {"job": _start_external_build(deck, info, contract["command"], contract["output"]), "state": "running"}
        return
    try:
        result["rebuild"] = build_lib.build(DATA_DIR, deck, info["slidesDir"], entry=info.get("entry"), css_rel=_deck_css(deck))
    except build_lib.BuildError as exc:
        result["rebuild"] = {"skipped": exc.code}


# --- slide arrangement (reorder / add / archive / restore) -------------------
def _arrange(body: dict[str, Any], op: Callable[[Path, dict[str, Any]], dict[str, Any]]) -> tuple[int, Any]:
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 404, {"error": "not_a_deck"}
    try:
        result = op(deck, info)
    except arrange_lib.ArrangeError as exc:
        return 400 if exc.code in ("bad_order", "last_slide", "not_one_section", "no_sections") else 404, {"error": exc.code}
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    after = deck_lib.describe_deck(deck, deck)
    result["slides"] = list(after["slides"]) if after else []
    _maybe_rebuild(deck, info, result)
    return 200, result


def route_slides_reorder(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /slides/reorder {path, order: [names]}: the full new order (a permutation)."""
    order = body.get("order")
    if not isinstance(order, list) or not all(isinstance(x, str) for x in order):
        return 400, {"error": "bad_order"}
    return _arrange(body, lambda deck, info: {"order": arrange_lib.reorder(deck, info["slidesDir"], info.get("entry"), order)})


def route_slides_add(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /slides/add {path, after?, duplicate?, layout?}: a new slide after ``after``,
    copied from it, from a layout of the library, or blank."""
    after = body.get("after")
    if after is not None and not isinstance(after, str):
        return 400, {"error": "unknown_slide"}
    layout = body.get("layout")
    content = stem = None
    if isinstance(layout, str) and layout and layout != "blank":
        try:
            content = layouts_lib.read_layout(DATA_DIR, layout)
        except layouts_lib.LayoutError as exc:
            return 404, {"error": exc.code}
        stem = layout[len(layouts_lib.USER_PREFIX):] if layout.startswith(layouts_lib.USER_PREFIX) else layout
    return _arrange(body, lambda deck, info: {"name": arrange_lib.add(deck, info["slidesDir"], info.get("entry"), after, bool(body.get("duplicate")), content, stem)})


# --- tweak panel ------------------------------------------------------------
def route_tweak_get(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /design/tweak?path=<deck>: the adjustable variables and their current values."""
    deck = _deck_under_roots(parse_qs(urlsplit(h.path).query).get("path", [""])[0])
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    return 200, tweak_lib.describe(deck)


def route_tweak_preview(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /design/tweak/preview {path, changes}: live overrides for the preview only (no files)."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    try:
        changes = tweak_lib.validate_changes(body.get("changes", {}))
    except tweak_lib.TweakError as exc:
        return 400, {"error": exc.code}
    p = PREVIEWS.get(deck)
    if p is None:
        return 409, {"error": "no_preview"}
    p.overrides_css = tweak_lib.overrides_css(changes)
    return 200, {"ok": True, "count": len(changes)}


def route_tweak_apply(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /design/tweak {path, changes}: write into DESIGN.md and regenerate tokens.css."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    try:
        changes = tweak_lib.validate_changes(body.get("changes", {}))
        result = tweak_lib.apply(deck, changes)
    except tweak_lib.TweakError as exc:
        return 400, {"error": exc.code}
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    _log(f"tweaks applied to {deck}: {len(changes)}")
    # Overrides are now in tokens.css: drop them and restart the preview with the (maybe new) css.
    info = deck_lib.describe_deck(deck, deck)
    if info is not None:
        p = PREVIEWS.ensure(deck, info["slidesDir"], _deck_css(deck), entry=info.get("entry"))
        p.overrides_css = ""
        _maybe_rebuild(deck, info, result)
    result["designInfo"] = _design_payload(deck)
    return 200, result


# --- new deck wizard --------------------------------------------------------
def route_decks_new(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /decks/new {root, folder, title, presenter?, purpose?, audience?, sources?, theme?}.

    ``root`` must be a registered root; ``theme`` is {kind: default} |
    {kind: design, accent, bg, fg, font?} | {kind: copy, from: <deck path>}.
    Answers the new deck's description (as /decks lists it).
    """
    root_raw = str(body.get("root", ""))
    roots = [Path(r).resolve() for r in deck_lib.list_roots(DATA_DIR)]
    try:
        root = Path(root_raw).resolve()
    except (OSError, RuntimeError):
        return 400, {"error": "root_not_registered"}
    if root not in roots or not root.is_dir():
        return 400, {"error": "root_not_registered"}
    theme = body.get("theme") if isinstance(body.get("theme"), dict) else {"kind": "default"}
    copy_from = None
    if theme.get("kind") == "copy":
        copy_from = _deck_under_roots(str(theme.get("from", "")))
        if copy_from is None:
            return 400, {"error": "bad_theme_source"}
    try:
        deck = newdeck_lib.create_deck(root, str(body.get("folder", "")), body, theme, copy_from)
    except newdeck_lib.NewDeckError as exc:
        code = 409 if exc.code == "exists" else 400
        return code, {"error": exc.code}
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    _log(f"new deck created at {deck}")
    return 200, {"deck": deck_lib.describe_deck(deck, root)}


# --- layout library ---------------------------------------------------------
def route_layouts_list(_h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /layouts: built-in layouts, then the user's own."""
    return 200, {"items": layouts_lib.list_layouts(DATA_DIR)}


def route_layouts_save(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /layouts {path, slide, name}: save a slide's source as a user layout."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 404, {"error": "not_a_deck"}
    try:
        src = source_lib.read_source(deck, info["slidesDir"], info.get("entry"), str(body.get("slide", "")))
    except source_lib.SourceError as exc:
        return 404, {"error": exc.code}
    try:
        return 200, layouts_lib.save_layout(DATA_DIR, str(body.get("name", "")), src["text"])
    except layouts_lib.LayoutError as exc:
        return 400, {"error": exc.code}


def route_layouts_delete(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /layouts/delete {id}: remove a user layout."""
    try:
        layouts_lib.delete_layout(DATA_DIR, str(body.get("id", "")))
    except layouts_lib.LayoutError as exc:
        return 404, {"error": exc.code}
    return 200, {"ok": True}


def route_slides_archive(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /slides/archive {path, slide}: move the slide (and note) into archive/."""
    return _arrange(body, lambda deck, info: arrange_lib.archive(deck, info["slidesDir"], info.get("entry"), str(body.get("slide", ""))))


def route_slides_restore(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /slides/restore {path, name, after?}: bring an archived slide back."""
    after = body.get("after")
    if after is not None and not isinstance(after, str):
        return 400, {"error": "unknown_slide"}
    return _arrange(body, lambda deck, info: {"name": arrange_lib.restore(deck, info["slidesDir"], info.get("entry"), str(body.get("name", "")), after)})


def route_slides_archive_list(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /slides/archive?path=<deck>: archived slides, newest first."""
    deck = _deck_under_roots(parse_qs(urlsplit(h.path).query).get("path", [""])[0])
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    return 200, {"items": arrange_lib.list_archive(deck)}


# --- deck check -------------------------------------------------------------
def route_check_start(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /check {path}: run every rule over the deck (async; poll GET /check?id)."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    browser = export_lib.find_browser()
    if browser is None:
        return 400, {"error": "no_browser"}
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 409, {"error": "not_a_deck"}
    p = PREVIEWS.ensure(deck, info["slidesDir"], _deck_css(deck), entry=info.get("entry"))
    slides = list(p.slide_names())
    disabled = check_lib.disabled_rules(deck_lib._read_studio(deck))
    url = f"http://127.0.0.1:{p.port}/check"

    def run() -> dict[str, Any]:
        first = p.render_slide(0) or "" if slides else ""
        issues = check_lib.static_issues(slides, check_lib.first_slide_classes(first))
        rendered = check_lib.run_rendered(browser, url, p.checks, len(slides))
        issues.extend(i for i in rendered.get("issues", []) if isinstance(i, dict))
        unmeasured = [i for i in rendered.get("unmeasured", []) if isinstance(i, int)]
        if unmeasured:
            _log(f"check for {deck}: {len(unmeasured)} of {len(slides)} slides not measured")
        return check_lib.finish(issues, slides, disabled, unmeasured)

    job_id = CHECK_JOBS.start(run)
    _log(f"check {job_id} started for {deck} ({len(slides)} slides)")
    return 200, {"id": job_id, "state": "running"}


def route_check_status(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    job_id = parse_qs(urlsplit(h.path).query).get("id", [""])[0]
    rec = CHECK_JOBS.status(job_id)
    if rec is None:
        return 404, {"error": "unknown_job"}
    return 200, rec


# --- pins → agent (visual edit batches) -------------------------------------
APP_DIR = Path(__file__).resolve().parent.parent
QUEUE_DIR = DATA_DIR / "queue"
SKILL_FILE = APP_DIR / "skills" / "deck-visual-edit" / "SKILL.md"
REPORT_SCRIPT = Path(__file__).resolve().parent / "report.py"


def route_pins_send(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /pins/send {path, pins:[...], language}: write a batch file, return the chat prompt.

    The UI sends the prompt to the deck's chat session itself (dashboard API);
    this backend only owns the queue files the agent reads and reports against.
    """
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    pins = body.get("pins")
    if not isinstance(pins, list) or not pins:
        return 400, {"error": "no_pins"}
    if len(pins) > 50:
        return 400, {"error": "too_many_pins"}
    batch = queue_lib.make_batch(deck, deck.name, [p for p in pins if isinstance(p, dict)], str(body.get("language") or "en"))
    try:
        path = queue_lib.write_batch(QUEUE_DIR, batch)
    except OSError as exc:
        return 500, {"error": "write_failed", "detail": str(exc)}
    prompt = queue_lib.build_prompt(batch, path, SKILL_FILE, REPORT_SCRIPT)
    _log(f"batch {batch['id']} written ({len(batch['comments'])} comments) for {deck}")
    return 200, {"id": batch["id"], "file": str(path), "prompt": prompt, "comments": batch["comments"]}


def route_pins_queue(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    """GET /pins/queue?path=<deck>: this deck's batches with merged agent reports."""
    deck = _deck_under_roots(parse_qs(urlsplit(h.path).query).get("path", [""])[0])
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    return 200, {"batches": queue_lib.list_batches(QUEUE_DIR, deck)}


def route_pins_reply(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /pins/reply {path, id, cid, text}: record the user's answer to an agent question.

    The UI also sends the answer to the chat; recording it here puts the comment
    back to 'sent' in the queue so polling does not resurrect the question.
    """
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    try:
        path = queue_lib.batch_path(QUEUE_DIR, str(body.get("id", "")))
    except ValueError:
        return 400, {"error": "bad_id"}
    batch = queue_lib.load_batch(path)
    if batch is None or batch.get("deckPath") != str(deck.resolve()):
        return 404, {"error": "unknown_batch"}
    cid = str(body.get("cid", ""))
    if cid not in {c["cid"] for c in batch["comments"]}:
        return 404, {"error": "unknown_cid"}
    text = str(body.get("text", "")).strip()
    if not text:
        return 400, {"error": "empty_reply"}
    queue_lib.append_reply(path, cid, "sent", text, role="user")
    return 200, {"ok": True}


def route_pins_dismiss(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """POST /pins/dismiss {path, id}: remove a finished batch's files."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    try:
        path = queue_lib.batch_path(QUEUE_DIR, str(body.get("id", "")))
    except ValueError:
        return 400, {"error": "bad_id"}
    batch = queue_lib.load_batch(path)
    if batch is None or batch.get("deckPath") != str(deck.resolve()):
        return 404, {"error": "unknown_batch"}
    for f in (path, queue_lib.replies_path(path)):
        try:
            f.unlink()
        except FileNotFoundError:
            pass
    return 200, {"dismissed": batch["id"]}


# --- present / pdf --------------------------------------------------------
def _output_url(deck: Path) -> tuple[str, str] | None:
    """(preview base url, path of the show) for a deck.

    A deck built by an external command shows its output (None until it exists);
    every other deck shows the live ``/show`` page assembled from the current files.
    """
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return None
    contract = build_lib.build_contract(deck, info.get("entry"), info.get("slidesDir"))
    if contract["command"] and not contract["outputExists"]:
        return None
    p = PREVIEWS.ensure(deck, info["slidesDir"], _deck_css(deck), extra_files=(contract["output"],), entry=info.get("entry"))
    return f"http://127.0.0.1:{p.port}", (contract["output"] if contract["command"] else "show")


def route_present(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """Open the built deck in the system browser (fallback when the dashboard blocks window.open)."""
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    target = _output_url(deck)
    if target is None:
        return 409, {"error": "no_output"}
    base, output = target
    slide = body.get("slide")
    frag = f"#{int(slide)}" if isinstance(slide, int) and slide > 0 else ""
    # mode "presenter": the presenter window (notes, next slide, timer, pen) for this deck;
    # otherwise the built deck itself.
    if body.get("mode") == "presenter":
        lang = str(body.get("language") or "en")[:5]
        url = f"{base}/presenter?lang={lang}{frag}"
    else:
        url = f"{base}/{output}{frag}"
    if os.environ.get("HTML_STUDIO_NO_OPEN"):  # tests: never launch a browser
        return 200, {"url": url, "opened": False}
    opener = ["open", url] if sys.platform == "darwin" else ["xdg-open", url]
    try:
        subprocess.Popen(opener, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except OSError as exc:
        return 500, {"error": "open_failed", "detail": str(exc)}
    return 200, {"url": url, "opened": True}


def route_pdf_start(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    deck = _deck_under_roots(str(body.get("path", "")))
    if deck is None:
        return 400, {"error": "deck_not_allowed"}
    browser = export_lib.find_browser()
    if browser is None:
        return 400, {"error": "no_browser"}
    # The PDF is rendered from the preview server's /print document (every slide
    # as one page, with the deck's own print CSS), so no build is required.
    info = deck_lib.describe_deck(deck, deck)
    if info is None:
        return 409, {"error": "not_a_deck"}
    p = PREVIEWS.ensure(deck, info["slidesDir"], _deck_css(deck), entry=info.get("entry"))
    out_path = deck / export_lib.safe_pdf_name(deck.name)
    # One page per visible slide; anything else is a failed render, not a deck.
    job_id = PDF_JOBS.start(browser, f"http://127.0.0.1:{p.port}/print", out_path, expected_pages=p.print_page_count())
    return 200, {"id": job_id, "state": "running", "output": str(out_path)}


def route_pdf_status(h: "Handler", _body: dict[str, Any]) -> tuple[int, Any]:
    job_id = parse_qs(urlsplit(h.path).query).get("id", [""])[0]
    rec = PDF_JOBS.status(job_id)
    if rec is None:
        return 404, {"error": "unknown_job"}
    return 200, rec


def route_reveal(_h: "Handler", body: dict[str, Any]) -> tuple[int, Any]:
    """Reveal a produced file (PDF) in the OS file manager."""
    deck = _deck_under_roots(str(body.get("path", "")))
    target = str(body.get("file", ""))
    if deck is None or not target:
        return 400, {"error": "deck_not_allowed"}
    file = (deck / target).resolve()
    if deck.resolve() not in file.parents or not file.is_file():
        return 404, {"error": "not_found"}
    opener = ["open", "-R", str(file)] if sys.platform == "darwin" else ["xdg-open", str(file.parent)]
    subprocess.Popen(opener, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return 200, {"revealed": str(file)}


ROUTES: dict[tuple[str, str], Route] = {
    ("GET", "/health"): route_health,
    ("GET", "/status"): route_status,
    ("GET", "/roots"): route_roots,
    ("POST", "/roots/add"): route_roots_add,
    ("POST", "/roots/pick"): route_roots_pick_start,
    ("GET", "/roots/pick"): route_roots_pick_status,
    ("POST", "/roots/remove"): route_roots_remove,
    ("GET", "/decks"): route_decks,
    ("POST", "/preview/start"): route_preview_start,
    ("POST", "/preview/stop"): route_preview_stop,
    ("POST", "/build/info"): route_build_info,
    ("POST", "/build"): route_build,
    ("POST", "/build/adopt"): route_build_adopt,
    ("GET", "/build"): route_build_status,
    ("POST", "/present"): route_present,
    ("GET", "/notes"): route_notes_list,
    ("GET", "/note"): route_note_get,
    ("POST", "/note"): route_note_put,
    ("GET", "/source"): route_source_get,
    ("POST", "/source"): route_source_put,
    ("POST", "/slides/reorder"): route_slides_reorder,
    ("POST", "/slides/add"): route_slides_add,
    ("POST", "/slides/archive"): route_slides_archive,
    ("POST", "/slides/restore"): route_slides_restore,
    ("GET", "/slides/archive"): route_slides_archive_list,
    ("POST", "/decks/new"): route_decks_new,
    ("GET", "/design/tweak"): route_tweak_get,
    ("POST", "/design/tweak/preview"): route_tweak_preview,
    ("POST", "/design/tweak"): route_tweak_apply,
    ("GET", "/layouts"): route_layouts_list,
    ("POST", "/layouts"): route_layouts_save,
    ("POST", "/layouts/delete"): route_layouts_delete,
    ("POST", "/check"): route_check_start,
    ("GET", "/check"): route_check_status,
    ("POST", "/pins/send"): route_pins_send,
    ("GET", "/pins/queue"): route_pins_queue,
    ("POST", "/pins/reply"): route_pins_reply,
    ("POST", "/pins/dismiss"): route_pins_dismiss,
    ("GET", "/design"): route_design,
    ("POST", "/design/tokens"): route_design_tokens,
    ("POST", "/pdf"): route_pdf_start,
    ("GET", "/pdf"): route_pdf_status,
    ("POST", "/reveal"): route_reveal,
}

# Routes reachable without the gateway signature (gateway health probe only).
UNAUTHENTICATED = {("GET", "/health")}


def normalize_path(raw_path: str) -> str:
    """Strip the ``/api`` prefix the gateway forwards so routes are declared once."""
    path = urlsplit(raw_path).path
    if path == "/api":
        return "/"
    if path.startswith("/api/"):
        return path[4:]
    return path


# ------------------------------------------------------------------------ handler
class Handler(BaseHTTPRequestHandler):
    server_version = f"html-studio/{APP_VERSION}"

    def do_GET(self) -> None:  # noqa: N802 (http.server naming)
        self._dispatch("GET")

    def do_POST(self) -> None:  # noqa: N802
        self._dispatch("POST")

    def do_PUT(self) -> None:  # noqa: N802
        self._dispatch("PUT")

    def _dispatch(self, method: str) -> None:
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length > 0 else b""
        key = (method, normalize_path(self.path))

        if key not in UNAUTHENTICATED and not verify_proxy_signature(
            self.headers.get(_PROXY_HEADER, ""), method=method, target=self.path, body=body
        ):
            _log(f"401 {method} {self.path} (proxy signature missing or invalid)")
            self._json(401, {"error": "invalid_proxy_signature"})
            return

        handler = ROUTES.get(key)
        if handler is None:
            _log(f"404 {method} {self.path}")
            self._json(404, {"error": "unknown_route", "path": key[1], "version": APP_VERSION})
            return

        try:
            payload = json.loads(body) if body else {}
            if not isinstance(payload, dict):
                payload = {}
        except json.JSONDecodeError:
            self._json(400, {"error": "invalid_json"})
            return

        try:
            code, data = handler(self, payload)
        except Exception as exc:  # keep the server alive on handler bugs
            self._json(500, {"error": "internal", "detail": str(exc)})
            return
        self._json(code, data)

    def _json(self, code: int, data: Any) -> None:
        raw = json.dumps(data).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, *_args: Any) -> None:  # silence default access log
        return


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    print(f"{APP_NAME} backend v{APP_VERSION} listening on 127.0.0.1:{PORT}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()


if __name__ == "__main__":
    main()
