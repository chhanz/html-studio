import { jsx as s, jsxs as a, Fragment as we } from "react/jsx-runtime";
import { useAppApi as Le, useNavigate as Qt, ChatEmbed as Jt } from "@kirocrew/app-sdk";
import { PageHeader as Xt, Card as De, CardTitle as Zt } from "@kirocrew/app-sdk/ui";
import { useState as g, useEffect as V, useCallback as W, useRef as ee, useMemo as ve, useLayoutEffect as en } from "react";
const Q = "/apps/html-studio/api";
class te extends Error {
  constructor(t, n, r) {
    super(n ?? t), this.code = t, this.body = r;
  }
}
function tn(e) {
  var i;
  const t = e;
  if ((i = t == null ? void 0 : t.body) != null && i.error)
    return new te(t.body.error, t.body.detail, t.body);
  const n = String((t == null ? void 0 : t.message) ?? ""), r = /^API (\d{3}): ([\s\S]*)$/.exec(n);
  if (r) {
    const o = Number(r[1]);
    let l;
    try {
      l = JSON.parse(r[2]);
    } catch {
      l = void 0;
    }
    const h = typeof (l == null ? void 0 : l.error) == "string" && l.error || (o === 502 || o === 503 || o === 504 ? "backend_unavailable" : `http_${o}`);
    return new te(h, typeof (l == null ? void 0 : l.detail) == "string" ? l.detail : n, l);
  }
  return new te("request_failed", n || void 0);
}
function pt(e) {
  const t = async (n) => {
    try {
      return await n;
    } catch (r) {
      throw tn(r);
    }
  };
  return {
    status: () => t(e.get(`${Q}/status`)),
    roots: () => t(e.get(`${Q}/roots`)),
    addRoot: (n) => t(e.post(`${Q}/roots/add`, { path: n })),
    pickStart: () => t(e.post(`${Q}/roots/pick`, {})),
    pickStatus: (n) => t(e.get(`${Q}/roots/pick?id=${encodeURIComponent(n)}`)),
    removeRoot: (n) => t(e.post(`${Q}/roots/remove`, { path: n })),
    decks: () => t(e.get(`${Q}/decks`)),
    previewStart: (n) => t(e.post(`${Q}/preview/start`, { path: n })),
    previewStop: (n) => t(e.post(`${Q}/preview/stop`, { path: n })),
    buildInfo: (n) => t(e.post(`${Q}/build/info`, { path: n })),
    buildAdopt: (n) => t(e.post(`${Q}/build/adopt`, { path: n })),
    build: (n, r = !1) => t(e.post(`${Q}/build`, { path: n, trust: r })),
    buildStatus: (n) => t(e.get(`${Q}/build?id=${encodeURIComponent(n)}`)),
    present: (n, r, i, o) => t(e.post(`${Q}/present`, { path: n, slide: r, mode: i, language: o })),
    pdfStart: (n) => t(e.post(`${Q}/pdf`, { path: n })),
    pdfStatus: (n) => t(e.get(`${Q}/pdf?id=${encodeURIComponent(n)}`)),
    reveal: (n, r) => t(e.post(`${Q}/reveal`, { path: n, file: r })),
    notesIndex: (n) => t(e.get(`${Q}/notes?path=${encodeURIComponent(n)}`)),
    noteGet: (n, r) => t(e.get(`${Q}/note?path=${encodeURIComponent(n)}&slide=${encodeURIComponent(r)}`)),
    sourceGet: (n, r) => t(e.get(`${Q}/source?path=${encodeURIComponent(n)}&slide=${encodeURIComponent(r)}`)),
    sourceSave: (n, r, i, o) => t(e.post(`${Q}/source`, o === null ? { path: n, slide: r, text: i } : { path: n, slide: r, text: i, mtime: o })),
    slidesReorder: (n, r) => t(e.post(`${Q}/slides/reorder`, { path: n, order: r })),
    slidesAdd: (n, r, i = !1, o) => t(e.post(`${Q}/slides/add`, o ? { path: n, after: r, duplicate: i, layout: o } : { path: n, after: r, duplicate: i })),
    tweakInfo: (n) => t(e.get(`${Q}/design/tweak?path=${encodeURIComponent(n)}`)),
    tweakPreview: (n, r) => t(e.post(`${Q}/design/tweak/preview`, { path: n, changes: r })),
    tweakApply: (n, r) => t(e.post(`${Q}/design/tweak`, { path: n, changes: r })),
    deckNew: (n) => t(e.post(`${Q}/decks/new`, n)),
    layouts: () => t(e.get(`${Q}/layouts`)),
    layoutSave: (n, r, i) => t(e.post(`${Q}/layouts`, { path: n, slide: r, name: i })),
    layoutDelete: (n) => t(e.post(`${Q}/layouts/delete`, { id: n })),
    slidesArchive: (n, r) => t(e.post(`${Q}/slides/archive`, { path: n, slide: r })),
    slidesRestore: (n, r, i) => t(e.post(`${Q}/slides/restore`, { path: n, name: r, after: i })),
    slidesArchiveList: (n) => t(e.get(`${Q}/slides/archive?path=${encodeURIComponent(n)}`)),
    noteSave: (n, r, i) => t(e.post(`${Q}/note`, { path: n, slide: r, text: i })),
    checkStart: (n) => t(e.post(`${Q}/check`, { path: n })),
    checkStatus: (n) => t(e.get(`${Q}/check?id=${encodeURIComponent(n)}`)),
    pinsSend: (n, r, i) => t(e.post(`${Q}/pins/send`, { path: n, pins: r, language: i })),
    pinsQueue: (n) => t(e.get(`${Q}/pins/queue?path=${encodeURIComponent(n)}`)),
    pinsReply: (n, r, i, o) => t(e.post(`${Q}/pins/reply`, { path: n, id: r, cid: i, text: o })),
    pinsDismiss: (n, r) => t(e.post(`${Q}/pins/dismiss`, { path: n, id: r })),
    design: (n) => t(e.get(`${Q}/design?path=${encodeURIComponent(n)}`)),
    writeTokens: (n) => t(e.post(`${Q}/design/tokens`, { path: n }))
  };
}
function O({ active: e, danger: t, disabled: n, style: r, className: i = "", ...o }) {
  const l = t ? "var(--danger)" : e ? "var(--accent)" : "var(--muted)";
  return /* @__PURE__ */ s(
    "button",
    {
      type: "button",
      disabled: n,
      className: `px-2 py-0.5 rounded-md border text-[12px] transition-all ${n ? "opacity-60 cursor-not-allowed" : "cursor-pointer hover:text-text"} ${i}`,
      style: {
        borderColor: e ? "var(--accent)" : "var(--border)",
        color: l,
        fontWeight: e ? 600 : 400,
        background: "transparent",
        ...r
      },
      ...o
    }
  );
}
function nn({ t: e, result: t, pendingCommand: n, onTrust: r, onCancelTrust: i, onOpenIssue: o, onDismiss: l }) {
  const [h, c] = g(!1);
  if (n)
    return /* @__PURE__ */ a("div", { className: "rounded-md border p-3 text-[13px] flex flex-col gap-2", style: { borderColor: "var(--warn)" }, role: "dialog", "aria-label": e("build.trust.title"), children: [
      /* @__PURE__ */ s("div", { className: "font-semibold", children: e("build.trust.title") }),
      /* @__PURE__ */ s("p", { className: "m-0 text-muted", children: e("build.trust.body") }),
      /* @__PURE__ */ s(
        "pre",
        {
          className: "m-0 p-2 rounded-md text-[12px] overflow-auto whitespace-pre-wrap break-all",
          style: { background: "var(--bg)", border: "1px solid var(--border)", maxHeight: 160 },
          children: n
        }
      ),
      /* @__PURE__ */ a("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ s(O, { active: !0, onClick: r, children: e("build.trust.accept") }),
        /* @__PURE__ */ s(O, { onClick: i, children: e("build.trust.cancel") })
      ] })
    ] });
  if (!t || t.needsTrust) return null;
  const u = t.ok ? "var(--ok)" : "var(--danger)", f = ((t.durationMs ?? 0) / 1e3).toFixed(1), p = t.issues ?? [], x = [t.stdout, t.stderr].filter(Boolean).join(`
`).trim();
  return /* @__PURE__ */ a("div", { className: "rounded-md border p-3 text-[13px] flex flex-col gap-2", style: { borderColor: u }, role: "status", children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 flex-wrap", children: [
      /* @__PURE__ */ s("span", { className: "font-semibold", style: { color: u }, children: t.ok ? e("build.ok", { s: f }) : e("build.failed", { s: f }) }),
      /* @__PURE__ */ a("span", { className: "text-muted", children: [
        "· ",
        t.mode === "builtin" ? e("build.mode.builtin") : e("build.mode.external"),
        t.output ? ` · ${t.output}` : ""
      ] }),
      /* @__PURE__ */ a("span", { className: "ml-auto flex gap-1", children: [
        x && !t.ok && /* @__PURE__ */ s(O, { onClick: () => c((k) => !k), active: h, children: e("build.log") }),
        /* @__PURE__ */ s(O, { onClick: l, "aria-label": e("build.dismiss"), children: "✕" })
      ] })
    ] }),
    p.length > 0 && /* @__PURE__ */ s("ul", { className: "m-0 p-0 list-none flex flex-col gap-1", children: p.map((k, D) => /* @__PURE__ */ s("li", { children: /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        onClick: () => o(k.file),
        className: "w-full text-left px-2 py-1 rounded-md cursor-pointer bg-transparent border-0 hover:bg-bg-hover",
        title: e("build.issue.open"),
        children: [
          /* @__PURE__ */ s("span", { className: "font-mono text-[12px]", style: { color: "var(--accent)" }, children: k.file }),
          /* @__PURE__ */ a("span", { className: "text-muted", children: [
            ": ",
            k.message
          ] })
        ]
      }
    ) }, D)) }),
    !t.ok && p.length === 0 && t.stderr && /* @__PURE__ */ s("p", { className: "m-0 text-muted whitespace-pre-wrap break-all", children: t.stderr.split(`
`).slice(-5).join(`
`) }),
    h && x && /* @__PURE__ */ s(
      "pre",
      {
        className: "m-0 p-2 rounded-md text-[11px] overflow-auto whitespace-pre-wrap break-all",
        style: { background: "var(--bg)", border: "1px solid var(--border)", maxHeight: 220 },
        children: x
      }
    )
  ] });
}
const Ie = { error: "var(--danger)", warning: "var(--warn)", info: "var(--muted)" };
function Ee(e) {
  return `${e.rule}|${e.slideIndex}|${e.selector}|${e.otherSelector ?? ""}`;
}
const ke = 50;
function sn({ t: e, result: t, pinned: n, draftCount: r, pinAllLeft: i, onJump: o, onFix: l, onFixAll: h, onRerun: c, onClose: u }) {
  const f = t.issues, p = t.unmeasured ?? [], x = /* @__PURE__ */ new Map();
  for (const I of f) x.set(I.slideIndex, [...x.get(I.slideIndex) ?? [], I]);
  const k = f.filter((I) => !n.has(Ee(I))), D = Math.max(0, ke - r), d = Math.min(k.length, D);
  return /* @__PURE__ */ a("div", { className: "mb-2 rounded-md border border-border p-2 text-[12px]", "data-testid": "check-panel", role: "region", "aria-label": e("toolbar.check"), style: { flex: "0 1 auto", minHeight: 72, maxHeight: "45%", overflowY: "auto" }, children: [
    p.length > 0 && /* @__PURE__ */ a("div", { className: "mb-1 rounded-sm px-2 py-1 flex flex-wrap items-center gap-2", role: "status", "data-testid": "check-partial-notice", style: { border: "1px solid var(--warn)", color: "var(--text)", background: "var(--bg)" }, children: [
      /* @__PURE__ */ s("span", { className: "flex-1 min-w-0", children: e("check.partial", { n: p.length, total: t.slides }) }),
      /* @__PURE__ */ s(O, { onClick: c, "data-testid": "check-rerun", children: e("check.retry") })
    ] }),
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 flex-wrap mb-1", children: [
      /* @__PURE__ */ s("span", { className: "font-medium text-text", children: f.length ? e("check.title", { n: f.length }) : e("check.clean", { n: t.slides }) }),
      Object.entries(t.counts).map(([I, b]) => /* @__PURE__ */ a("span", { className: "rounded-sm px-1", style: { border: `1px solid ${Ie[t.rules[I] ?? "info"]}`, color: Ie[t.rules[I] ?? "info"] }, "data-testid": "check-count", "data-rule": I, children: [
        e(`check.rule.${I}`),
        " ",
        b
      ] }, I)),
      t.disabled.length > 0 && /* @__PURE__ */ s("span", { className: "text-muted", children: e("check.disabled", { rules: t.disabled.join(", ") }) }),
      /* @__PURE__ */ a("span", { className: "ml-auto inline-flex gap-1", children: [
        k.length > 0 && /* @__PURE__ */ a(O, { onClick: () => h(r), disabled: d === 0, title: d < k.length ? e("check.fix_all_limit", { max: ke }) : void 0, "data-testid": "check-fix-all", children: [
          e("check.fix_all"),
          " (",
          d < k.length ? `${d}/${k.length}` : k.length,
          ")"
        ] }),
        /* @__PURE__ */ s(O, { onClick: u, children: e("check.close") })
      ] })
    ] }),
    (i > 0 || k.length > 0 && d < k.length) && /* @__PURE__ */ s("div", { className: "mb-1 rounded-sm px-2 py-1", role: "status", "data-testid": "check-batch-notice", style: { border: "1px solid var(--warn)", color: "var(--text)", background: "var(--bg)" }, children: i > 0 ? e("check.fix_all_left", { n: i, max: ke }) : e("check.fix_all_limit", { max: ke }) }),
    f.length > 0 && /* @__PURE__ */ s("ul", { className: "flex flex-col gap-0.5", children: [...x.entries()].map(([I, b]) => /* @__PURE__ */ a("li", { children: [
      /* @__PURE__ */ a("button", { type: "button", className: "text-muted font-medium hover:text-text bg-transparent border-0 cursor-pointer px-0", onClick: () => o(I), children: [
        I + 1,
        ". ",
        b[0].slideFile
      ] }),
      /* @__PURE__ */ s("ul", { className: "ml-3 flex flex-col gap-0.5", children: b.map((C) => {
        const S = Ee(C), y = n.has(S);
        return /* @__PURE__ */ a("li", { className: "flex items-start gap-2", "data-testid": "check-issue", "data-rule": C.rule, "data-severity": C.severity, "data-pinned": y ? "true" : "false", children: [
          /* @__PURE__ */ s("span", { className: "flex-none rounded-sm px-1", style: { color: Ie[C.severity], border: `1px solid ${Ie[C.severity]}` }, children: e(`check.rule.${C.rule}`) }),
          /* @__PURE__ */ a("span", { className: "flex-1 min-w-0 text-muted", children: [
            /* @__PURE__ */ a("span", { className: "text-text", children: [
              C.tag,
              C.classes.length ? "." + C.classes.slice(0, 2).join(".") : ""
            ] }),
            C.text ? ` "${C.text.length > 60 ? C.text.slice(0, 57) + "..." : C.text}"` : "",
            C.detail ? ` · ${C.detail}` : ""
          ] }),
          /* @__PURE__ */ s(O, { onClick: () => l(C), disabled: y, title: e("check.fix"), children: y ? "✓" : e("check.fix") })
        ] }, S);
      }) })
    ] }, I)) })
  ] });
}
const ft = "html-studio-";
async function gt(e) {
  const t = new TextEncoder().encode(e), n = await crypto.subtle.digest("SHA-256", t), r = Array.from(new Uint8Array(n), (i) => i.toString(16).padStart(2, "0")).join("");
  return ft + r.slice(0, 12);
}
function rn({ deck: e, preview: t, build: n, language: r }) {
  const i = (t == null ? void 0 : t.slides.length) ?? e.slideCount, o = e.kind === "single" ? `single file: ${i} <section class="slide"> blocks in ${e.entry ?? "index.html"}` : `slides folder: ${i} slides in ${e.slidesDir}/ (one <section class="slide"> fragment per file, ordered by filename)`, l = t != null && t.css ? `Stylesheet: ${t.css}` : "Stylesheet: none (the studio applies its default theme)";
  let h = "Build: not applicable";
  n != null && n.command ? h = `Build: run \`${n.command}\`, which writes ${n.output}` : n != null && n.builtin && n.buildable && (h = `Build: HTML Studio's built-in assembler writes ${n.output}`);
  const c = r.startsWith("ko") ? "Korean" : "English";
  return [
    "You are attached to an HTML slide deck managed by HTML Studio.",
    `Deck: ${e.name}`,
    `Path: ${e.path} (this session's project directory)`,
    `Layout: ${o}`,
    l,
    h,
    "",
    "Conventions:",
    "- Edit the slide source files, never the built output.",
    "- Every slide is a 1280×720 stage; keep content inside it.",
    "- Speaker notes belong in notes/<slide>.md, never inside slide HTML.",
    "- No em/en dashes or middle dots (— – · •) in slide text; use plain punctuation or a pipe as a separator.",
    "- The studio previews files as saved; no server restart is needed after edits.",
    ...e.hasDesignMd ? ["- Design rules: follow DESIGN.md in the deck folder (colours, type, spacing, radii). Its CSS variables live in tokens.css (--color-<name>, --font-sans, --space-<name>, --radius-<name>, --type-<name>-size/weight/leading/tracking); use them instead of hard-coded values."] : [],
    `- Answer in ${c} throughout this session unless the user switches language.`,
    "",
    `Reply with a one-line acknowledgement in ${c} and wait for instructions.`
  ].join(`
`);
}
function an({ deck: e, preview: t, language: n }) {
  const r = (t == null ? void 0 : t.slides.length) ?? e.slideCount, i = e.kind === "single" ? `${e.entry ?? "index.html"} (${r} <section class="slide"> blocks)` : `${e.slidesDir}/ (${r} slide files, one <section class="slide"> fragment each)`, o = n.startsWith("ko") ? "Korean" : "English";
  return [
    "HTML Studio has linked this session to a slide deck. Requests about it (pins from the visual editor, quick actions) will arrive here from now on.",
    `Deck: ${e.name}`,
    `Path: ${e.path}`,
    `Slides: ${i}`,
    "",
    "Conventions for edits to this deck:",
    "- Edit the slide source files, never the built output.",
    "- Every slide is a 1280×720 stage; keep content inside it.",
    "- Speaker notes belong in notes/<slide>.md, never inside slide HTML.",
    "- No em/en dashes or middle dots (— – · •) in slide text; use plain punctuation or a pipe as a separator.",
    "- Pin batches name the file, selector and text of each element and tell you how to report; follow those instructions exactly.",
    `- Answer in ${o} for deck work unless the user switches language.`,
    "",
    `Reply with a one-line acknowledgement in ${o} and wait for instructions.`
  ].join(`
`);
}
const xt = "hs.chat.agent", kt = "hs.chat.link:", Ke = "hs.chat.link.briefed:";
function Ye(e) {
  try {
    return localStorage.getItem(e) ?? "";
  } catch {
    return "";
  }
}
function Te(e, t) {
  try {
    t ? localStorage.setItem(e, t) : localStorage.removeItem(e);
  } catch {
  }
}
function vt() {
  return Ye(xt);
}
function on(e) {
  Te(xt, e || null);
}
function bt(e) {
  return Ye(kt + e);
}
function Ae(e, t) {
  Te(kt + e, t), t || Te(Ke + e, null);
}
async function ln(e) {
  const t = await e.get("/api/agents/installed");
  return Array.isArray(t) ? t.filter((n) => n && typeof n.name == "string" && n.name) : [];
}
async function Ve(e) {
  const t = await e.get("/api/chat/slots");
  return Array.isArray(t) ? t.filter((n) => n && typeof n.key == "string") : [];
}
async function cn(e, t) {
  const n = await gt(t), r = await Ve(e), i = bt(t);
  if (i) {
    const l = r.find((h) => h.key === i);
    if (l) return { ...l, linked: !0 };
    Ae(t, null);
  }
  const o = r.find((l) => l.key === n);
  return o ? { ...o, linked: !1 } : null;
}
async function yt(e, t, n) {
  const r = bt(t.deck.path);
  if (r) {
    if ((await Ve(e)).some((u) => u.key === r))
      return Ye(Ke + t.deck.path) !== r && (await e.post("/api/chat?ws=1", { message: an(t), slot: r, agent: "" }), Te(Ke + t.deck.path, r)), { key: r, created: !1, linked: !0 };
    Ae(t.deck.path, null);
  }
  const i = await gt(t.deck.path), o = await e.post("/api/chat/slots", { name: i, agent: vt(), title: n }), l = (o == null ? void 0 : o.key) || i;
  await e.post(`/api/chat/slots/${encodeURIComponent(l)}/project`, { project: t.deck.path });
  const h = !(o != null && o.messages);
  return h && await e.post("/api/chat?ws=1", { message: rn(t), slot: l, agent: "" }), { key: l, created: h, linked: !1 };
}
function dn({ t: e }) {
  const t = Le(), [n, r] = g(null), [i, o] = g(vt), [l, h] = g(!1);
  V(() => {
    let f = !1;
    return ln(t).then((p) => {
      f || r(p);
    }).catch(() => {
      f || (r([]), h(!0));
    }), () => {
      f = !0;
    };
  }, [t]);
  const c = (n == null ? void 0 : n.some((f) => f.name === i)) ?? !0, u = n ? n.map((f) => f.name) : [];
  return i && n && !c && u.push(i), /* @__PURE__ */ a("label", { className: "inline-flex items-center gap-1", title: e("agent.hint"), children: [
    /* @__PURE__ */ s("span", { className: "text-muted", children: e("agent.label") }),
    /* @__PURE__ */ a(
      "select",
      {
        className: "rounded-md border border-border px-1 py-0.5 text-[12px]",
        style: { background: "var(--bg)", color: "var(--text)", maxWidth: 180 },
        value: i,
        disabled: n === null,
        onChange: (f) => {
          o(f.target.value), on(f.target.value);
        },
        "data-testid": "agent-picker",
        "aria-label": e("agent.label"),
        children: [
          /* @__PURE__ */ s("option", { value: "", children: e(l ? "agent.default_unavailable" : "agent.default") }),
          u.map((f) => /* @__PURE__ */ a("option", { value: f, children: [
            f,
            n && !n.some((p) => p.name === f) ? ` (${e("agent.missing")})` : ""
          ] }, f))
        ]
      }
    )
  ] });
}
function oe({ size: e = 12 }) {
  return /* @__PURE__ */ a(we, { children: [
    /* @__PURE__ */ s("style", { children: "@keyframes hs-spin { to { transform: rotate(360deg); } }" }),
    /* @__PURE__ */ s(
      "span",
      {
        "aria-hidden": !0,
        className: "inline-block rounded-full",
        style: {
          width: e,
          height: e,
          border: "2px solid var(--border)",
          borderTopColor: "var(--accent)",
          animation: "hs-spin 0.8s linear infinite"
        }
      }
    )
  ] });
}
function un({ t: e, locale: t, deck: n, preview: r, build: i, open: o, onToggle: l, refreshKey: h = 0, toolbar: c }) {
  const u = Le(), f = Qt(), [p, x] = g("idle"), [k, D] = g(null), [d, I] = g(""), [b, C] = g(""), [S, y] = g(!1), [w, A] = g(null), [K, H] = g(0);
  V(() => {
    let P = !1;
    if (D(null), y(!1), A(null), !n) {
      x("idle");
      return;
    }
    return x("checking"), cn(u, n.path).then((J) => {
      P || (J ? (D(J.key), I(J.title || J.key), C(J.project || ""), y(J.linked), x("ready")) : x("none"));
    }).catch((J) => {
      P || (A(J instanceof Error ? J.message : String(J)), x("error"));
    }), () => {
      P = !0;
    };
  }, [u, n, h, K]);
  const v = W(async () => {
    if (n) {
      x("checking"), A(null);
      try {
        const P = await yt(u, { deck: n, preview: r, build: i, language: t }, e("chat.title", { name: n.name }));
        D(P.key), y(P.linked), x("ready"), H((J) => J + 1);
      } catch (P) {
        A(P instanceof Error ? P.message : String(P)), x("error");
      }
    }
  }, [u, n, r, i, t, e]), [L, N] = g(!1), [m, R] = g(null), [T, _] = g(null), [q, E] = g(""), F = W(async () => {
    N(!0), R(null), _(null), E("");
    try {
      const P = await Ve(u);
      R(P.filter((J) => !J.key.startsWith(ft)));
    } catch (P) {
      _(P instanceof Error ? P.message : String(P)), R([]);
    }
  }, [u]), M = W(async () => {
    !n || !q || (Ae(n.path, q), N(!1), await v());
  }, [n, q, v]), z = W(() => {
    n && (Ae(n.path, null), H((P) => P + 1));
  }, [n]), Z = S && !!n && !!b && b !== n.path, X = L && n && /* @__PURE__ */ a("div", { className: "flex flex-col gap-2 text-[12px] rounded-md border border-border p-2 mt-1", "data-testid": "chat-link-picker", children: [
    /* @__PURE__ */ s("div", { className: "text-muted", children: e("chat.link.pick") }),
    m === null && /* @__PURE__ */ s(oe, {}),
    T && /* @__PURE__ */ s("div", { style: { color: "var(--danger)" }, role: "alert", children: T }),
    m && m.length === 0 && !T && /* @__PURE__ */ s("div", { className: "text-muted", children: e("chat.link.none") }),
    m && m.length > 0 && /* @__PURE__ */ s("div", { className: "flex flex-col gap-1 overflow-y-auto", style: { maxHeight: 180 }, role: "radiogroup", "aria-label": e("chat.link.pick"), children: m.map((P) => /* @__PURE__ */ a("label", { className: "flex items-start gap-2 cursor-pointer rounded-md px-1 py-0.5 hover:bg-bg-hover", children: [
      /* @__PURE__ */ s("input", { type: "radio", name: "hs-link-session", value: P.key, checked: q === P.key, onChange: () => E(P.key), className: "mt-0.5" }),
      /* @__PURE__ */ a("span", { className: "min-w-0 flex flex-col", children: [
        /* @__PURE__ */ s("span", { className: "text-text-strong truncate", children: P.title || P.key }),
        /* @__PURE__ */ a("span", { className: "text-muted truncate", children: [
          e("chat.link.messages", { count: P.messages ?? 0 }),
          P.agent ? ` | ${P.agent}` : "",
          P.project ? ` | ${P.project}` : ""
        ] })
      ] })
    ] }, P.key)) }),
    /* @__PURE__ */ a("div", { className: "flex gap-1", children: [
      /* @__PURE__ */ s(O, { onClick: () => void M(), disabled: !q, active: !!q, "data-testid": "chat-link-confirm", children: e("chat.link.confirm") }),
      /* @__PURE__ */ s(O, { onClick: () => N(!1), children: e("chat.link.cancel") })
    ] })
  ] });
  return /* @__PURE__ */ a("div", { className: "hs-fill min-h-0 flex flex-col", "data-testid": "deck-chat", "data-status": p, "data-linked": S ? "1" : "0", children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 flex-none", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          onClick: l,
          "aria-expanded": o,
          "aria-controls": "deck-chat-body",
          title: e("chat.tagline"),
          className: "flex-1 min-w-0 flex items-center gap-2 py-1 px-1 -mx-1 rounded-md text-[15px] font-semibold text-text-strong hover:bg-bg-hover cursor-pointer bg-transparent border-0 text-left",
          children: [
            /* @__PURE__ */ s(
              "span",
              {
                "aria-hidden": !0,
                className: "inline-flex items-center justify-center w-5 h-5 text-[14px] text-muted transition-transform",
                style: { transform: o ? "rotate(90deg)" : "none" },
                children: "▸"
              }
            ),
            e("panel.chat")
          ]
        }
      ),
      /* @__PURE__ */ a("div", { className: "flex gap-1 items-center flex-none", children: [
        p === "checking" && /* @__PURE__ */ s(oe, {}),
        n && p !== "checking" && /* @__PURE__ */ s(O, { onClick: () => void F(), title: e("chat.link.hint"), "data-testid": "chat-link", children: e("chat.link") }),
        k && /* @__PURE__ */ a(O, { onClick: () => f(`/chat?sid=${encodeURIComponent(k)}`), title: e("chat.open_full_hint"), children: [
          e("chat.open_full"),
          " ↗"
        ] })
      ] })
    ] }),
    o && /* @__PURE__ */ a("div", { id: "deck-chat-body", className: "hs-fill min-h-0 flex flex-col mt-1", children: [
      X,
      n && S && p === "ready" && /* @__PURE__ */ a("div", { className: "flex items-center gap-2 text-[12px] text-muted flex-none", "data-testid": "chat-linked", children: [
        /* @__PURE__ */ s("span", { className: "truncate", children: e("chat.linked", { title: d }) }),
        Z && /* @__PURE__ */ s("span", { className: "truncate", children: e("chat.linked.project_differs") }),
        /* @__PURE__ */ s(O, { onClick: z, "data-testid": "chat-unlink", children: e("chat.unlink") })
      ] }),
      n && c,
      !n && /* @__PURE__ */ s("p", { className: "text-sm text-muted", children: e("panel.chat.empty") }),
      n && p === "none" && /* @__PURE__ */ a("div", { className: "flex flex-col items-start gap-2", children: [
        /* @__PURE__ */ s("p", { className: "text-sm text-muted", children: e("chat.none", { name: n.name }) }),
        /* @__PURE__ */ s(O, { onClick: () => void v(), children: e("chat.start") })
      ] }),
      n && p === "error" && /* @__PURE__ */ a("div", { className: "text-[12px]", style: { color: "var(--danger)" }, role: "alert", children: [
        e("chat.failed"),
        /* @__PURE__ */ s("span", { className: "block text-muted break-all", children: w }),
        /* @__PURE__ */ s(O, { onClick: () => void v(), className: "mt-1", children: e("chat.retry") })
      ] }),
      n && p === "ready" && k && /* @__PURE__ */ s("div", { className: "hs-fill min-h-0 flex flex-col", "data-testid": "deck-chat-embed", "data-slot": k, children: /* @__PURE__ */ s(Jt, { slotKey: k, frameless: !0, startAtBottom: !0, placeholder: e("chat.placeholder", { name: n.name }) }) })
    ] })
  ] });
}
function hn({ t: e, client: t, deckPath: n, slide: r, slideNumber: i, open: o, onToggle: l, onChanged: h, refreshKey: c = 0 }) {
  const [u, f] = g(""), [p, x] = g(""), [k, D] = g(!1), [d, I] = g("idle"), [b, C] = g(null), [S, y] = g([]), w = ee(null), A = ee({ deckPath: n, slide: r, text: "" });
  V(() => {
    if (w.current) {
      clearTimeout(w.current), w.current = null;
      const m = A.current;
      m.deckPath && m.slide && t.noteSave(m.deckPath, m.slide, m.text).catch(() => {
      });
    }
    let N = !0;
    return D(!0), I("idle"), C(null), Promise.all([t.noteGet(n, r), t.notesIndex(n)]).then(([m, R]) => {
      N && (f(m.text), x(m.file), A.current = { deckPath: n, slide: r, text: m.text }, y(R.orphans), h(R));
    }).catch((m) => N && C(m instanceof te ? m.code : "request_failed")).finally(() => N && D(!1)), () => {
      N = !1;
    };
  }, [t, n, r, c]);
  const K = async (N) => {
    I("saving");
    try {
      await t.noteSave(n, r, N);
      const m = await t.notesIndex(n);
      y(m.orphans), h(m), I("saved");
    } catch (m) {
      I("error"), C(m instanceof te ? m.code : "request_failed");
    }
  }, H = (N) => {
    f(N), A.current = { deckPath: n, slide: r, text: N }, I("dirty"), w.current && clearTimeout(w.current), w.current = setTimeout(() => {
      w.current = null, K(N);
    }, 800);
  }, v = () => {
    w.current && (clearTimeout(w.current), w.current = null, K(A.current.text));
  };
  V(() => () => v(), []);
  const L = d === "saving" ? e("notes.saving") : d === "saved" ? e("notes.saved") : d === "dirty" ? e("notes.unsaved") : d === "error" ? e("notes.save_failed") : "";
  return /* @__PURE__ */ a("div", { className: "hs-fill min-h-0 flex flex-col", "data-testid": "notes-panel", "data-save": d, children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 flex-none", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          onClick: l,
          "aria-expanded": o,
          "aria-controls": "notes-body",
          title: e("notes.tagline"),
          className: "flex-1 min-w-0 flex items-center gap-2 py-1 px-1 -mx-1 rounded-md text-[15px] font-semibold text-text-strong hover:bg-bg-hover cursor-pointer bg-transparent border-0 text-left",
          children: [
            /* @__PURE__ */ s("span", { "aria-hidden": !0, className: "inline-flex items-center justify-center w-5 h-5 text-[14px] text-muted transition-transform", style: { transform: o ? "rotate(90deg)" : "none" }, children: "▸" }),
            e("notes.title", { n: i }),
            /* @__PURE__ */ s("span", { className: "font-normal text-[12px] text-muted truncate ml-1", title: e("notes.tagline"), children: o ? p : u.trim() ? e("notes.has") : "" })
          ]
        }
      ),
      /* @__PURE__ */ a("span", { className: "flex-none text-[12px] text-muted inline-flex items-center gap-1", role: "status", children: [
        (k || d === "saving") && /* @__PURE__ */ s(oe, {}),
        L
      ] })
    ] }),
    o && /* @__PURE__ */ a("div", { id: "notes-body", className: "hs-fill min-h-0 flex flex-col mt-1 gap-1", children: [
      /* @__PURE__ */ s(
        "textarea",
        {
          value: u,
          onChange: (N) => H(N.target.value),
          onBlur: v,
          disabled: k,
          placeholder: e("notes.placeholder"),
          "aria-label": e("notes.title", { n: i }),
          spellCheck: !1,
          className: "hs-fill min-h-0 w-full resize-none rounded-md border border-border bg-bg px-2 py-1 text-[13px] text-text font-mono",
          style: { minHeight: 96, lineHeight: 1.5 }
        }
      ),
      /* @__PURE__ */ a("div", { className: "flex items-center gap-2 text-[11px] text-muted flex-none flex-wrap", children: [
        /* @__PURE__ */ s("span", { children: e("notes.hint") }),
        b && /* @__PURE__ */ s("span", { style: { color: "var(--danger)" }, children: e(`error.${b}`) === `error.${b}` ? e("error.generic", { code: b }) : e(`error.${b}`) }),
        S.length > 0 && /* @__PURE__ */ a("span", { className: "ml-auto", title: S.join(", "), "data-testid": "notes-orphans", children: [
          e("notes.orphans", { n: S.length }),
          /* @__PURE__ */ s(O, { className: "ml-1", onClick: () => void t.reveal(n, `notes/${S[0]}`).catch(() => {
          }), children: e("notes.show") })
        ] })
      ] })
    ] })
  ] });
}
const mn = /^<\/?[A-Za-z][\w:-]*/, pn = /^[^\s"'<>\/=]+/, fn = /^\s+/;
function gn(e) {
  const t = [];
  let n = 0;
  const r = (o, l) => {
    if (!l) return;
    const h = t[t.length - 1];
    h && h[0] === o ? h[1] += l : t.push([o, l]);
  };
  let i = !1;
  for (; n < e.length; ) {
    const o = e.slice(n);
    if (o.startsWith("<!--")) {
      const u = o.indexOf("-->"), f = u < 0 ? o.length : u + 3;
      r("comment", o.slice(0, f)), n += f;
      continue;
    }
    if (i && !/^<\/style/i.test(o)) {
      const u = o.search(/<\/style/i), f = u < 0 ? o : o.slice(0, u);
      xn(f, r), n += f.length;
      continue;
    }
    const l = mn.exec(o);
    if (l) {
      r("tag", l[0]), n += l[0].length;
      const u = l[0].replace(/^<\/?/, "").toLowerCase(), f = l[0].startsWith("</");
      for (; n < e.length; ) {
        const p = e.slice(n), x = fn.exec(p);
        if (x) {
          r("text", x[0]), n += x[0].length;
          continue;
        }
        if (p.startsWith("/>") || p.startsWith(">")) {
          const D = p.startsWith("/>") ? 2 : 1;
          r("tag", p.slice(0, D)), n += D;
          break;
        }
        if (p[0] === "=") {
          r("punct", "="), n += 1;
          continue;
        }
        if (p[0] === '"' || p[0] === "'") {
          const D = p[0], d = p.indexOf(D, 1), I = d < 0 ? p.length : d + 1;
          r("value", p.slice(0, I)), n += I;
          continue;
        }
        const k = pn.exec(p);
        if (k) {
          r("attr", k[0]), n += k[0].length;
          continue;
        }
        r("text", p[0]), n += 1;
      }
      u === "style" && (i = !f);
      continue;
    }
    if (o[0] === "&") {
      const u = /^&[#\w]+;/.exec(o);
      if (u) {
        r("entity", u[0]), n += u[0].length;
        continue;
      }
    }
    const h = o.slice(1).search(/[<&]/), c = h < 0 ? o.length : h + 1;
    r("text", o.slice(0, c)), n += c;
  }
  return t;
}
function xn(e, t) {
  let n = 0, r = 0;
  for (; n < e.length; ) {
    const i = e.slice(n);
    if (i.startsWith("/*")) {
      const h = i.indexOf("*/"), c = h < 0 ? i.length : h + 2;
      t("comment", i.slice(0, c)), n += c;
      continue;
    }
    if (i[0] === "{") {
      r++, t("punct", "{"), n++;
      continue;
    }
    if (i[0] === "}") {
      r = Math.max(0, r - 1), t("punct", "}"), n++;
      continue;
    }
    if (r) {
      const h = /^(\s*)([-\w]+)(\s*:\s*)([^;}]*)(;?)/.exec(i);
      if (h) {
        t("text", h[1]), t("css-prop", h[2]), t("punct", h[3]), t("css-value", h[4]), t("punct", h[5]), n += h[0].length;
        continue;
      }
    }
    const o = i.slice(1).search(/[{}]|\/\*/), l = o < 0 ? i.length : o + 1;
    t("text", i.slice(0, l)), n += l;
  }
}
function st(e) {
  return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
const kn = {
  comment: "var(--muted)",
  tag: "var(--accent)",
  attr: "var(--warn)",
  value: "var(--ok)",
  entity: "var(--danger)",
  "css-prop": "var(--accent)",
  "css-value": "var(--ok)",
  punct: "var(--muted)"
}, Ue = "12.5px/1.55 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
function vn({ t: e, client: t, deckPath: n, slide: r, slideNumber: i, drafts: o, refreshKey: l = 0, onSaved: h }) {
  const [c, u] = g(null), [f, p] = g(""), [x, k] = g("loading"), [D, d] = g(null), [I, b] = g(!1), C = ee(null), S = ee(null), y = ee(f);
  y.current = f;
  const w = ee(x);
  w.current = x;
  const A = W(
    async (_, q = !1) => {
      q || k("loading"), d(null), b(!1);
      try {
        const E = await t.sourceGet(n, r);
        u(E);
        const F = _ ? o.get(r) : void 0;
        F && F.text !== E.text ? (p(F.text), k("dirty")) : (o.delete(r), p(E.text), (!q || E.text !== y.current || w.current === "loading") && k("clean"));
      } catch (E) {
        d(E instanceof te ? E.code : "request_failed"), k("error");
      }
    },
    [t, n, r, o]
  );
  V(() => {
    A(!0);
  }, [A]);
  const K = ee(!0);
  V(() => {
    if (K.current) {
      K.current = !1;
      return;
    }
    A(!0, !0);
  }, [l]);
  const H = x === "dirty" || x === "saving" && o.has(r), v = (_) => {
    p(_), c && (_ === c.text ? (o.delete(r), k("clean")) : (o.set(r, { text: _, mtime: c.mtime }), k("dirty")));
  }, L = W(
    async (_ = !1) => {
      if (!c) return;
      const q = y.current;
      k("saving"), d(null);
      try {
        const E = await t.sourceSave(n, r, q, _ ? null : c.mtime);
        o.delete(r), u({ ...c, text: q, mtime: E.mtime }), b(!1), k("saved"), h(E);
      } catch (E) {
        const F = E instanceof te ? E.code : "request_failed";
        if (F === "conflict") {
          b(!0), k("dirty");
          return;
        }
        d(F), k("error");
      }
    },
    [t, n, r, c, o, h]
  ), N = (_) => {
    if (_.key === "Tab" && !_.metaKey && !_.ctrlKey && !_.altKey) {
      _.preventDefault();
      const q = _.currentTarget, { selectionStart: E, selectionEnd: F, value: M } = q;
      if (_.shiftKey) {
        const z = M.lastIndexOf(`
`, E - 1) + 1, Z = M.slice(z, z + 2) === "  " ? 2 : M[z] === " " ? 1 : 0;
        if (!Z) return;
        const X = M.slice(0, z) + M.slice(z + Z);
        v(X), requestAnimationFrame(() => q.setSelectionRange(Math.max(z, E - Z), Math.max(z, F - Z)));
      } else {
        const z = M.slice(0, E) + "  " + M.slice(F);
        v(z), requestAnimationFrame(() => q.setSelectionRange(E + 2, E + 2));
      }
    }
  }, m = ve(() => {
    const _ = gn(f).map(([q, E]) => q === "text" ? st(E) : `<span style="color:${kn[q]}${q === "comment" ? ";font-style:italic" : ""}">${st(E)}</span>`).join("");
    return f.endsWith(`
`) || f === "" ? _ + " " : _;
  }, [f]), R = ve(() => f.split(`
`).length, [f]);
  en(() => {
    const _ = C.current, q = S.current;
    !_ || !q || (_.style.width = `${q.offsetWidth}px`, _.style.height = `${q.offsetHeight}px`);
  }, [m]);
  const T = x === "loading" ? e("code.loading") : x === "saving" ? e("code.saving") : x === "saved" ? e("code.saved") : x === "dirty" ? e("code.unsaved") : x === "error" ? e("code.error", { code: D ?? "" }) : "";
  return /* @__PURE__ */ a("div", { className: "flex flex-col min-h-0 flex-1", "data-testid": "code-editor", children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 mb-1 flex-none text-[12px]", children: [
      /* @__PURE__ */ a("span", { className: "font-medium truncate", children: [
        e("code.title", { n: i }),
        H && /* @__PURE__ */ s("span", { "aria-label": e("code.unsaved"), children: " ●" })
      ] }),
      /* @__PURE__ */ s("span", { className: "text-muted truncate", children: (c == null ? void 0 : c.file) ?? "" }),
      /* @__PURE__ */ s("span", { className: "flex-1" }),
      /* @__PURE__ */ a("span", { className: "text-muted", role: "status", "aria-live": "polite", children: [
        x === "saving" && /* @__PURE__ */ s(oe, {}),
        " ",
        T
      ] }),
      /* @__PURE__ */ s(O, { onClick: () => void A(!1), disabled: x === "loading" || x === "saving", title: e("code.reload_hint"), children: e("code.reload") }),
      /* @__PURE__ */ s(O, { onClick: () => void L(), active: x === "dirty", disabled: x !== "dirty", title: e("code.save_hint"), children: e("code.save") })
    ] }),
    I && /* @__PURE__ */ a("div", { className: "flex items-center gap-2 mb-1 flex-none text-[12px] rounded-md border px-2 py-1", role: "alert", style: { borderColor: "var(--warn)", color: "var(--warn)" }, children: [
      /* @__PURE__ */ s("span", { className: "flex-1", children: e("code.conflict") }),
      /* @__PURE__ */ s(O, { onClick: () => void A(!1), children: e("code.conflict_reload") }),
      /* @__PURE__ */ s(O, { danger: !0, onClick: () => void L(!0), children: e("code.conflict_overwrite") })
    ] }),
    /* @__PURE__ */ s("div", { className: "flex-1 min-h-0 rounded-md border border-border overflow-auto", style: { background: "var(--bg)" }, children: /* @__PURE__ */ a("div", { className: "flex items-start", style: { minHeight: "100%" }, children: [
      /* @__PURE__ */ s("div", { "aria-hidden": !0, className: "select-none text-right flex-none px-2 py-2", style: { font: Ue, color: "var(--muted)", borderRight: "1px solid var(--border)", background: "var(--bg-hover)" }, children: Array.from({ length: R }, (_, q) => /* @__PURE__ */ s("div", { children: q + 1 }, q)) }),
      /* @__PURE__ */ a("div", { className: "relative flex-1", style: { minWidth: 0 }, children: [
        /* @__PURE__ */ s(
          "pre",
          {
            ref: S,
            "aria-hidden": !0,
            className: "m-0 px-3 py-2 inline-block",
            style: { font: Ue, whiteSpace: "pre", minWidth: "100%", color: "var(--text)", tabSize: 2 },
            dangerouslySetInnerHTML: { __html: m }
          }
        ),
        /* @__PURE__ */ s(
          "textarea",
          {
            ref: C,
            value: f,
            onChange: (_) => v(_.target.value),
            onKeyDown: N,
            spellCheck: !1,
            autoCapitalize: "off",
            autoCorrect: "off",
            wrap: "off",
            disabled: x === "loading",
            "aria-label": e("code.title", { n: i }),
            className: "absolute left-0 top-0 m-0 px-3 py-2 border-0 outline-none resize-none overflow-hidden bg-transparent",
            style: { font: Ue, whiteSpace: "pre", color: "transparent", caretColor: "var(--text)", tabSize: 2, minWidth: "100%" }
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ s("div", { className: "text-[11px] text-muted mt-1 flex-none", children: e("code.hint") })
  ] });
}
function rt(e) {
  return e.replace(/^\/Users\/[^/]+|^\/home\/[^/]+/, "~");
}
function bn(e, t) {
  try {
    return new Intl.DateTimeFormat(t, { dateStyle: "medium", timeStyle: "short" }).format(e * 1e3);
  } catch {
    return new Date(e * 1e3).toLocaleString();
  }
}
function yn(e) {
  const { t } = e, [n, r] = g(!1), [i, o] = g(!1), [l, h] = g(""), [c, u] = g(!1), f = async () => {
    if (l.trim()) {
      u(!0);
      try {
        await e.onAddRoot(l.trim()), h(""), o(!1);
      } finally {
        u(!1);
      }
    }
  }, p = async () => {
    u(!0);
    try {
      await e.onAddRoot();
    } finally {
      u(!1);
    }
  }, x = (d) => e.pickerSupported ? /* @__PURE__ */ a(O, { onClick: p, disabled: c || !e.connected, active: d, className: "inline-flex items-center gap-1.5", "data-testid": "folder-register", children: [
    c && /* @__PURE__ */ s(oe, {}),
    t(c ? "roots.picking" : "roots.add")
  ] }) : /* @__PURE__ */ s(O, { onClick: () => o((I) => !I), active: d || i, disabled: c || !e.connected, "data-testid": "folder-register", children: t("roots.add") }), k = i && /* @__PURE__ */ a(
    "form",
    {
      className: "flex gap-1",
      onSubmit: (d) => {
        d.preventDefault(), f();
      },
      children: [
        /* @__PURE__ */ s(
          "input",
          {
            autoFocus: !0,
            value: l,
            onChange: (d) => h(d.target.value),
            placeholder: t("roots.path_placeholder"),
            "aria-label": t("roots.add"),
            className: "flex-1 min-w-0 px-2 py-1 rounded-md border text-[12px]",
            style: { borderColor: "var(--border)", background: "var(--bg)", color: "var(--text)" }
          }
        ),
        /* @__PURE__ */ s(O, { active: !0, type: "submit", disabled: c || !l.trim(), children: t("roots.confirm") })
      ]
    }
  ), D = e.roots.length > 0;
  return /* @__PURE__ */ a("div", { className: "flex flex-col gap-2 text-[13px]", children: [
    D && /* @__PURE__ */ a("div", { className: "flex flex-col gap-1", "data-testid": "folders", children: [
      /* @__PURE__ */ a("div", { className: "flex items-center gap-2 text-[12px] text-muted", children: [
        /* @__PURE__ */ a("span", { className: "truncate flex-1", title: e.roots.join(`
`), children: [
          t("roots.summary", { first: rt(e.roots[0]), more: e.roots.length - 1 }),
          e.roots.length > 1 ? ` (+${e.roots.length - 1})` : ""
        ] }),
        /* @__PURE__ */ s(O, { onClick: () => r((d) => !d), active: n, "aria-expanded": n, "aria-controls": "folders-body", style: { padding: "0 6px" }, children: t("roots.manage") })
      ] }),
      n && /* @__PURE__ */ a("div", { id: "folders-body", className: "flex flex-col gap-1 rounded-md border border-border p-2", children: [
        /* @__PURE__ */ s("ul", { className: "flex flex-col gap-1 m-0 p-0 list-none", children: e.roots.map((d) => /* @__PURE__ */ a("li", { className: "flex items-center gap-2 text-[12px] text-muted", title: d, children: [
          /* @__PURE__ */ s("span", { className: "truncate flex-1", children: rt(d) }),
          /* @__PURE__ */ s(O, { danger: !0, onClick: () => e.onRemoveRoot(d), "aria-label": `${t("roots.remove")} ${d}`, style: { padding: "0 6px" }, children: t("roots.remove") })
        ] }, d)) }),
        /* @__PURE__ */ a("div", { className: "flex flex-wrap items-center gap-1", children: [
          x(!1),
          /* @__PURE__ */ a(O, { onClick: () => e.onRefresh(), disabled: c || e.loading || !e.connected, className: "inline-flex items-center gap-1.5", title: t("roots.rescan_hint"), children: [
            e.loading && !c && /* @__PURE__ */ s(oe, {}),
            t("roots.rescan")
          ] })
        ] }),
        k,
        /* @__PURE__ */ s("p", { className: "m-0 text-[11px] text-muted", children: t("roots.hint") })
      ] })
    ] }),
    D && e.onNew && /* @__PURE__ */ s(O, { onClick: e.onNew, disabled: c || !e.connected, active: !0, "data-testid": "deck-new", className: "self-start", children: t("newdeck.button") }),
    e.error && /* @__PURE__ */ a("p", { className: "m-0 text-[12px]", style: { color: "var(--danger)" }, role: "alert", children: [
      t(`error.${e.error}`) === `error.${e.error}` ? t("error.generic", { code: e.error }) : t(`error.${e.error}`),
      e.errorDetail && t(`error.${e.error}`) === `error.${e.error}` ? /* @__PURE__ */ s("span", { className: "block text-muted break-all", children: e.errorDetail }) : null
    ] }),
    e.connected ? D ? e.loading && e.decks.length === 0 ? /* @__PURE__ */ s("p", { className: "m-0 text-muted", children: t("decks.loading") }) : e.decks.length === 0 ? /* @__PURE__ */ s("p", { className: "m-0 text-muted", children: t("decks.none_found") }) : /* @__PURE__ */ s("ul", { className: "flex flex-col gap-1 m-0 p-0 list-none", role: "listbox", "aria-label": t("panel.decks"), children: e.decks.map((d) => {
      const I = d.id === e.selectedId;
      return /* @__PURE__ */ s("li", { children: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          role: "option",
          "aria-selected": I,
          onClick: () => e.onSelect(d),
          title: d.path,
          className: "w-full text-left px-2 py-1.5 rounded-md border cursor-pointer transition-all",
          style: {
            borderColor: I ? "var(--accent)" : "var(--border)",
            background: I ? "var(--bg-hover)" : "transparent",
            color: "var(--text)"
          },
          children: [
            /* @__PURE__ */ a("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ s("span", { className: "font-medium truncate flex-1", children: d.name }),
              /* @__PURE__ */ s("span", { className: "text-[11px] text-muted whitespace-nowrap", children: t("decks.slide_count", { n: d.slideCount }) })
            ] }),
            /* @__PURE__ */ a("div", { className: "text-[11px] text-muted truncate", children: [
              bn(d.modifiedAt, e.locale),
              d.kind === "single" ? ` · ${t("decks.kind.single")}` : "",
              d.hasDesignMd ? " · DESIGN.md" : "",
              d.hasStudioJson ? " · studio.json" : ""
            ] })
          ]
        }
      ) }, d.id);
    }) }) : /* @__PURE__ */ a("div", { className: "flex flex-col gap-2 rounded-md border p-3", style: { borderStyle: "dashed" }, "data-testid": "folders-empty", children: [
      /* @__PURE__ */ s("p", { className: "m-0 text-muted", children: t("panel.decks.empty") }),
      /* @__PURE__ */ s("div", { children: x(!0) }),
      k
    ] }) : /* @__PURE__ */ a("p", { className: "m-0 text-muted inline-flex items-center gap-2", children: [
      /* @__PURE__ */ s(oe, {}),
      " ",
      t("status.connecting")
    ] })
  ] });
}
function wn(e) {
  const t = e.classes.length ? "." + e.classes.slice(0, 2).join(".") : "", n = e.elementId ? `#${e.elementId}` : "";
  return `${e.tag}${n}${t}`;
}
function wt(e, t, n) {
  return {
    ...e,
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    index: n,
    slideFile: t,
    comment: "",
    status: "new",
    createdAt: Date.now()
  };
}
const Ge = "hs.pins.";
function Nn(e) {
  try {
    const t = localStorage.getItem(Ge + e), n = t ? JSON.parse(t) : null;
    return Array.isArray(n) ? n : [];
  } catch {
    return [];
  }
}
function _n(e, t) {
  try {
    t.length ? localStorage.setItem(Ge + e, JSON.stringify(t)) : localStorage.removeItem(Ge + e);
  } catch {
  }
}
const We = {
  new: "var(--accent)",
  sent: "var(--warn)",
  done: "var(--ok)",
  question: "var(--danger)"
};
function Sn({ t: e, pins: t, current: n, activeId: r, sending: i, sendError: o, sendLeft: l, onComment: h, onRemove: c, onJump: u, onClearAll: f, onSend: p, onReply: x, onDismissDone: k }) {
  if (t.length === 0) return null;
  const D = t.filter((S) => S.status === "new"), d = D.some((S) => !S.comment.trim()), I = t.filter((S) => S.status === "done"), b = D.length > ke, C = Math.min(D.length, ke);
  return /* @__PURE__ */ a("div", { className: "mt-2 rounded-md border border-border p-2 text-[12px]", "data-testid": "pins-panel", style: { flex: "0 1 auto", minHeight: 96, maxHeight: "45%", overflowY: "auto" }, children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 mb-1 flex-wrap", children: [
      /* @__PURE__ */ s("span", { className: "font-medium text-text", children: e("pins.title", { n: t.length }) }),
      /* @__PURE__ */ s("span", { className: "text-muted", children: o ? /* @__PURE__ */ a("span", { style: { color: "var(--danger)" }, children: [
        e("pins.send_failed"),
        ": ",
        o
      ] }) : d && D.length ? e("pins.need_comment") : e("pins.hint") }),
      /* @__PURE__ */ a("span", { className: "ml-auto inline-flex gap-1", children: [
        I.length > 0 && /* @__PURE__ */ s(O, { onClick: k, children: e("pins.dismiss_done") }),
        /* @__PURE__ */ s(O, { onClick: f, children: e("pins.clear") }),
        /* @__PURE__ */ a(
          O,
          {
            active: !0,
            onClick: p,
            disabled: i || D.length === 0 || d,
            title: b ? e("pins.batch_limit", { max: ke }) : e("pins.send_hint"),
            className: "inline-flex items-center gap-1",
            "data-testid": "pins-send",
            children: [
              i && /* @__PURE__ */ s(oe, {}),
              i ? e("pins.sending") : `${e("pins.send")} (${b ? `${C}/${D.length}` : D.length})`
            ]
          }
        )
      ] })
    ] }),
    (b || l > 0) && /* @__PURE__ */ s("div", { className: "mb-1 rounded-sm px-2 py-1", role: "status", "data-testid": "pins-batch-notice", style: { border: "1px solid var(--warn)", color: "var(--text)", background: "var(--bg)" }, children: b ? e("pins.batch_limit", { max: ke }) : e("pins.batch_left", { n: l }) }),
    /* @__PURE__ */ s("ul", { className: "flex flex-col gap-1", children: t.map((S) => /* @__PURE__ */ s(Cn, { t: e, pin: S, current: n, active: S.id === r, onComment: h, onRemove: c, onJump: u, onReply: x }, S.id)) })
  ] });
}
function Cn({ t: e, pin: t, current: n, active: r, onComment: i, onRemove: o, onJump: l, onReply: h }) {
  const [c, u] = g(""), f = t.status !== "new";
  return /* @__PURE__ */ a(
    "li",
    {
      "data-testid": "pin",
      "data-pin-id": t.id,
      "data-status": t.status,
      "data-how": t.how ?? "",
      className: "flex items-start gap-2 rounded-md p-1",
      style: { background: r ? "var(--bg-hover)" : void 0 },
      children: [
        /* @__PURE__ */ s(
          "button",
          {
            type: "button",
            onClick: () => l(t.slideIndex, t.id),
            className: "flex-none rounded-full text-white text-[11px] font-semibold",
            style: { width: 20, height: 20, lineHeight: "20px", background: We[t.status], textAlign: "center" },
            title: e("pins.jump", { n: t.slideIndex + 1 }),
            "aria-label": e("pins.jump", { n: t.slideIndex + 1 }),
            children: t.index
          }
        ),
        /* @__PURE__ */ a("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ a("div", { className: "flex items-center gap-2 text-muted truncate", children: [
            /* @__PURE__ */ s("span", { className: "text-text", children: t.slideFile }),
            /* @__PURE__ */ s("span", { className: "truncate", title: t.selector, children: wn(t) }),
            t.text && /* @__PURE__ */ a("span", { className: "truncate", children: [
              '"',
              t.text,
              '"'
            ] }),
            /* @__PURE__ */ s("span", { className: "ml-auto flex-none rounded-sm px-1", style: { color: We[t.status], border: `1px solid ${We[t.status]}` }, "data-testid": "pin-status", children: e(`pins.status.${t.status}`) }),
            t.slideIndex === n && t.how && t.how !== "cid" && t.how !== "selector" && /* @__PURE__ */ s("span", { style: { color: "var(--warn)" }, children: t.how === "lost" ? e("pins.lost") : e("pins.moved") })
          ] }),
          f ? /* @__PURE__ */ s("div", { className: "mt-1 text-text", children: t.comment }) : /* @__PURE__ */ s(
            "input",
            {
              type: "text",
              value: t.comment,
              onChange: (p) => i(t.id, p.target.value),
              placeholder: e("pins.placeholder"),
              "aria-label": e("pins.comment_for", { n: t.index }),
              autoFocus: r && !t.comment,
              className: "mt-1 w-full rounded-md border border-border bg-bg px-2 py-1 text-[12px] text-text"
            }
          ),
          t.thread && t.thread.length > 0 && /* @__PURE__ */ s("ul", { className: "mt-1 flex flex-col gap-0.5", "data-testid": "pin-thread", children: t.thread.map((p, x) => /* @__PURE__ */ a("li", { className: p.role === "agent" ? "text-muted" : "text-text", children: [
            p.role === "agent" ? "↳ " : "↪ ",
            p.text
          ] }, x)) }),
          t.status === "question" && /* @__PURE__ */ a(
            "form",
            {
              className: "mt-1 flex gap-1",
              onSubmit: (p) => {
                p.preventDefault(), c.trim() && (h(t.id, c.trim()), u(""));
              },
              children: [
                /* @__PURE__ */ s(
                  "input",
                  {
                    type: "text",
                    value: c,
                    onChange: (p) => u(p.target.value),
                    placeholder: e("pins.reply_placeholder"),
                    "aria-label": e("pins.reply_placeholder"),
                    className: "flex-1 rounded-md border border-border bg-bg px-2 py-1 text-[12px] text-text"
                  }
                ),
                /* @__PURE__ */ s(O, { type: "submit", disabled: !c.trim(), children: e("pins.reply") })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ s(O, { onClick: () => o(t.id), "aria-label": e("pins.remove"), title: e("pins.remove"), children: "×" })
      ]
    }
  );
}
const at = 1280, ot = 720;
function Nt({ t: e, url: t, baseUrl: n, startSlide: r, slideCount: i, onClose: o, openPresenter: l, onPosition: h, mode: c = "overlay" }) {
  const u = c === "window", f = ee(null), p = ee(null), [x, k] = g(r), D = ee(x);
  D.current = x;
  const d = `${n}/present/state`, I = ee(-1), [b, C] = g(!1), S = ee(b);
  S.current = b;
  const [y, w] = g(!1), A = ee({}), K = ee(null), H = ee(null), v = W(() => {
    const j = K.current, B = H.current;
    if (!j || !B) return;
    const Y = B.getBoundingClientRect(), $ = window.devicePixelRatio || 1;
    (j.width !== Math.round(Y.width * $) || j.height !== Math.round(Y.height * $)) && (j.width = Math.round(Y.width * $), j.height = Math.round(Y.height * $));
    const U = j.getContext("2d");
    if (!U) return;
    U.setTransform(1, 0, 0, 1, 0, 0), U.clearRect(0, 0, j.width, j.height);
    const ne = Math.min(Y.width / at, Y.height / ot);
    U.setTransform(ne * $, 0, 0, ne * $, (Y.width - at * ne) / 2 * $, (Y.height - ot * ne) / 2 * $), U.strokeStyle = "#ef4444", U.lineWidth = 4, U.lineCap = "round", U.lineJoin = "round";
    for (const le of A.current[String(D.current - 1)] || [])
      if (le.pts.length) {
        U.beginPath(), U.moveTo(le.pts[0][0], le.pts[0][1]), le.pts.length === 1 && U.lineTo(le.pts[0][0] + 0.1, le.pts[0][1]);
        for (let ge = 1; ge < le.pts.length; ge++) U.lineTo(le.pts[ge][0], le.pts[ge][1]);
        U.stroke();
      }
    j.dataset.strokes = String((A.current[String(D.current - 1)] || []).length);
  }, []), L = W((j) => {
    const B = A.current;
    if (j.op === "reset") {
      A.current = {};
      return;
    }
    const Y = String(j.slide);
    if (j.op === "clear") {
      delete B[Y];
      return;
    }
    const $ = B[Y] || (B[Y] = []);
    if (j.op === "start") $.push({ id: j.id, pts: j.pts.slice() });
    else {
      const U = $.find((ne) => ne.id === j.id);
      U && U.pts.push(...j.pts);
    }
  }, []), N = ee(0), m = W(
    (j) => {
      N.current += 1, fetch(d, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from: "audience", ...j }) }).then((B) => B.json()).then((B) => {
        I.current = B.seq;
      }).catch(() => {
      }).finally(() => {
        N.current -= 1;
      });
    },
    [d]
  ), [R, T] = g(!1), [_, q] = g(!0), [E, F] = g(null), M = ee(null);
  M.current = E;
  const z = ee(null), Z = ee(!1), X = ee(!1), P = `${t}?hs=present`, J = W(() => {
    Z.current || (Z.current = !0, o(), document.fullscreenElement && document.exitFullscreen().catch(() => {
    }));
  }, [o]), fe = W(() => {
    const j = f.current;
    if (!j) return;
    const B = () => j.requestFullscreen().catch(() => {
    }), Y = document.fullscreenElement;
    Y !== j && (Y ? document.exitFullscreen().then(B, B) : B());
  }, []), ie = W((j) => {
    var B, Y;
    (Y = (B = p.current) == null ? void 0 : B.contentWindow) == null || Y.postMessage(j, "*");
  }, []), re = W(
    (j) => {
      const B = Math.max(1, Math.min(i || j, j));
      k(B), m({ index: B - 1 }), ie({ type: "hs-go", index: B - 1 });
      const Y = p.current;
      Y && (Y.src = `${P}#${B}`);
    },
    [m, ie, i, P]
  );
  V(() => {
    v();
  }, [x, v]);
  const pe = W((j) => {
    const B = p.current;
    if (!B) return;
    const Y = B.getBoundingClientRect();
    ie({ type: "hs-hit", x: j.clientX - Y.left, y: j.clientY - Y.top });
  }, [ie]);
  V(() => {
    let j = !0, B = !1;
    fetch(d, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from: "audience", index: r - 1, black: !1, ink: { op: "reset" } }) }).then((ae) => ae.json()).then((ae) => {
      I.current = ae.seq;
    }).catch(() => {
    }).finally(() => {
      B = !0;
    }), l == null || l(r);
    const Y = (ae) => {
      var xe;
      if (j && (w(ae.presenter), ae.ink ? (A.current = ae.ink, v()) : (xe = ae.ink_ops) != null && xe.length && (ae.ink_ops.forEach(L), v()), ae.seq !== I.current)) {
        if (I.current = ae.seq, typeof ae.index == "number" && ae.index + 1 !== D.current) {
          const me = ae.index + 1;
          k(me), ie({ type: "hs-go", index: ae.index });
          const Ne = p.current;
          Ne && (Ne.src = `${P}#${me}`);
        }
        typeof ae.black == "boolean" && ae.black !== S.current && C(ae.black);
      }
    };
    let $ = null;
    try {
      $ = new EventSource(`${n}/present/events`), $.onmessage = (ae) => {
        if (!(!B || N.current > 0))
          try {
            Y(JSON.parse(ae.data));
          } catch {
          }
      };
    } catch {
      $ = null;
    }
    const U = async () => {
      if (!(!B || N.current > 0))
        try {
          Y(await (await fetch(d)).json());
        } catch {
        }
    };
    U();
    const ne = setInterval(U, $ ? 1e3 : 100);
    window.addEventListener("resize", v);
    let le = !1;
    const ge = () => {
      le || (le = !0, fetch(d, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ from: "audience", ink: { op: "reset" } }), keepalive: !0 }).catch(() => {
      }));
    };
    return u && window.addEventListener("pagehide", ge), () => {
      j = !1, clearInterval(ne), $ == null || $.close(), window.removeEventListener("resize", v), window.removeEventListener("pagehide", ge), ge(), h == null || h(D.current);
    };
  }, []), V(() => {
    var $;
    if (($ = f.current) == null || $.focus(), u) {
      const U = () => T(!!document.fullscreenElement);
      return document.addEventListener("fullscreenchange", U), () => document.removeEventListener("fullscreenchange", U);
    }
    fe();
    const j = () => {
      const U = !!document.fullscreenElement;
      T(U), U ? X.current = !0 : X.current && J();
    };
    document.addEventListener("fullscreenchange", j);
    let B = !1;
    const Y = setInterval(() => {
      if (Z.current) return;
      window.innerHeight >= screen.height - 40 && window.innerWidth >= screen.width - 40 ? B = !0 : B && J();
    }, 250);
    return () => {
      document.removeEventListener("fullscreenchange", j), clearInterval(Y), document.fullscreenElement && document.exitFullscreen().catch(() => {
      });
    };
  }, []), V(() => {
    const j = (B) => {
      var $;
      const Y = B.data;
      B.source !== (($ = p.current) == null ? void 0 : $.contentWindow) || !Y || (Y.type === "hs-slide" && typeof Y.index == "number" ? k(Y.index + 1) : Y.type === "hs-exit" ? J() : Y.type === "hs-zoom" && Y.kind === "img" && typeof Y.src == "string" ? F({ kind: "img", src: Y.src, alt: Y.alt ?? "" }) : Y.type === "hs-zoom" && Y.kind === "svg" && typeof Y.svg == "string" && F({ kind: "svg", svg: Y.svg }));
    };
    return window.addEventListener("message", j), () => window.removeEventListener("message", j);
  }, [J]), V(() => {
    const j = (B) => {
      if (!(B.metaKey || B.ctrlKey || B.altKey)) {
        if (B.key === "Escape")
          if (M.current) F(null);
          else if (u) {
            document.fullscreenElement && document.exitFullscreen().catch(() => {
            });
            return;
          } else J();
        else if (B.key === "ArrowRight" || B.key === "PageDown" || B.key === " " || B.key === "Enter")
          F(null), re(x + 1);
        else if (B.key === "ArrowLeft" || B.key === "PageUp" || B.key === "Backspace")
          F(null), re(x - 1);
        else if (B.key === "Home") re(1);
        else if (B.key === "End") re(i);
        else return;
        B.preventDefault(), B.stopPropagation();
      }
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [x, re, J, i, u]);
  const ue = () => {
    q(!0), z.current && clearTimeout(z.current), z.current = setTimeout(() => q(!1), 2500);
  };
  V(() => (ue(), () => {
    z.current && clearTimeout(z.current);
  }), []);
  const he = { color: "#ddd", borderColor: "#555" };
  return /* @__PURE__ */ a(
    "div",
    {
      ref: f,
      role: "dialog",
      "aria-label": e("present.title"),
      tabIndex: -1,
      onMouseMove: ue,
      className: "fixed inset-0 flex flex-col outline-none",
      style: { zIndex: 1e3, background: "#000", cursor: _ ? "default" : "none" },
      children: [
        /* @__PURE__ */ a("div", { ref: H, className: "flex-1 w-full h-full relative min-h-0", children: [
          /* @__PURE__ */ s(
            "iframe",
            {
              ref: p,
              src: `${P}#${r}`,
              title: e("present.title"),
              sandbox: "allow-scripts allow-same-origin",
              tabIndex: -1,
              className: "absolute inset-0 w-full h-full border-0"
            }
          ),
          /* @__PURE__ */ s("canvas", { ref: K, "data-testid": "present-ink", "aria-hidden": !0, className: "absolute inset-0 w-full h-full pointer-events-none", style: { zIndex: 5 } }),
          b && /* @__PURE__ */ s("div", { "data-testid": "present-black", className: "absolute inset-0", style: { background: "#000", zIndex: 6 } })
        ] }),
        /* @__PURE__ */ s("div", { "data-testid": "present-shield", className: "absolute inset-0", onClick: pe }),
        E && /* @__PURE__ */ s(
          "div",
          {
            "data-testid": "present-zoom",
            role: "img",
            "aria-label": E.kind === "img" && E.alt || e("present.zoom"),
            className: "absolute inset-0 flex items-center justify-center",
            style: { background: "rgba(0,0,0,.92)", cursor: "zoom-out" },
            onClick: () => F(null),
            children: E.kind === "img" ? /* @__PURE__ */ s("img", { src: E.src, alt: E.alt, style: { maxWidth: "96vw", maxHeight: "96vh", objectFit: "contain" } }) : /* @__PURE__ */ s("img", { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(E.svg)}`, alt: "", style: { maxWidth: "96vw", maxHeight: "96vh", objectFit: "contain" } })
          }
        ),
        u && !R && /* @__PURE__ */ s(
          "div",
          {
            "data-testid": "present-window-hint",
            className: "absolute left-0 right-0 top-0 px-3 py-2 text-[12px] text-center",
            style: { background: "rgba(0,0,0,.6)", color: "#ddd", zIndex: 10, pointerEvents: "none" },
            children: e("present.window_hint")
          }
        ),
        /* @__PURE__ */ a(
          "div",
          {
            className: "absolute left-0 right-0 bottom-0 flex items-center gap-2 px-3 py-2 text-[12px] transition-opacity",
            style: { background: "rgba(0,0,0,.6)", color: "#ddd", opacity: _ || u && !R ? 1 : 0, zIndex: 10 },
            children: [
              /* @__PURE__ */ s(O, { onClick: () => re(x - 1), disabled: x <= 1, "aria-label": e("viewer.prev"), style: he, children: "◂" }),
              /* @__PURE__ */ a("span", { className: "tabular-nums", children: [
                x,
                " / ",
                i
              ] }),
              /* @__PURE__ */ s(O, { onClick: () => re(x + 1), disabled: x >= i, "aria-label": e("viewer.next"), style: he, children: "▸" }),
              /* @__PURE__ */ s("span", { className: "ml-3 text-[11px]", style: { color: "#999" }, children: e(u ? "present.keys_window" : "present.keys") }),
              /* @__PURE__ */ a("span", { className: "ml-3 inline-flex items-center gap-1 text-[11px]", "data-testid": "present-presenter", "data-on": y ? "true" : "false", style: { color: y ? "#4ade80" : "#999" }, children: [
                /* @__PURE__ */ s("span", { "aria-hidden": !0, className: "inline-block rounded-full", style: { width: 7, height: 7, background: y ? "#22c55e" : "#666" } }),
                e(y ? "present.presenter_on" : "present.presenter_off")
              ] }),
              /* @__PURE__ */ a("span", { className: "ml-auto flex gap-1", children: [
                l && /* @__PURE__ */ a(O, { onClick: () => void l(x), style: he, title: e("present.presenter_hint"), children: [
                  e("present.presenter_window"),
                  " ↗"
                ] }),
                /* @__PURE__ */ s(
                  O,
                  {
                    onClick: () => {
                      C((j) => (m({ black: !j }), !j));
                    },
                    active: b,
                    "aria-pressed": b,
                    style: he,
                    children: e("presenter.black")
                  }
                ),
                !R && /* @__PURE__ */ s(O, { onClick: fe, style: he, children: e("present.fullscreen") }),
                /* @__PURE__ */ s(O, { onClick: J, style: he, children: e("present.close") })
              ] })
            ]
          }
        )
      ]
    }
  );
}
const $n = {
  "app.title": "HTML Studio",
  "app.subtitle": "View, edit, check and present HTML slide decks",
  "status.connecting": "Connecting to backend…",
  "status.connected": "Backend connected",
  "status.error": "Backend unreachable",
  "lang.label": "Language",
  "lang.auto": "Auto",
  "sidebar.collapse": "Hide sidebar",
  "sidebar.expand": "Show sidebar",
  "panel.decks": "Decks",
  "panel.decks.empty": "Register a folder to look for decks in. New decks are created inside a registered folder too.",
  "panel.slides": "Slides",
  "panel.slides.empty": "Select a deck to list its slides here.",
  "panel.preview": "Preview",
  "panel.preview.empty": "Select a deck to preview it here.",
  "panel.chat": "Deck chat",
  "panel.chat.empty": "Select a deck to chat about it.",
  "roots.add": "Register folder",
  "roots.picking": "Opening folder chooser…",
  "roots.path_placeholder": "~/Documents/decks",
  "roots.confirm": "Add",
  "roots.remove": "Remove",
  "decks.loading": "Scanning…",
  "decks.none_found": "No decks found in these folders. A deck is a folder with a slides/ directory of .html files or a studio.json.",
  "decks.slide_count": "{n} slides",
  "deck.summary.path": "Path",
  "deck.summary.slides": "Slides",
  "deck.summary.slides_dir": "Slides folder",
  "deck.summary.theme": "Theme",
  "deck.summary.theme_default": "Built-in default",
  "deck.summary.no_slides": "This deck has no slide files yet.",
  "toolbar.build": "Build",
  "toolbar.check": "Check",
  "toolbar.present": "Present",
  "toolbar.presenting": "Presenting",
  "toolbar.pdf": "PDF",
  "footer.version": "Version",
  "error.generic": "Request failed ({code})",
  "error.not_found": "That folder does not exist.",
  "error.not_a_directory": "That path is not a folder.",
  "error.outside_home": "Folders must be inside your home directory.",
  "error.relative_path": "Enter an absolute path.",
  "error.empty_path": "Enter a path.",
  "error.picker_unsupported": "The folder chooser is not available here. Type a path instead.",
  "error.request_failed": "Could not reach the backend.",
  "viewer.prev": "Previous slide",
  "viewer.next": "Next slide",
  "viewer.loading": "Starting preview…",
  "viewer.default_theme": "Built-in theme",
  "build.ok": "Build succeeded · {s}s",
  "build.failed": "Build failed · {s}s",
  "build.mode.builtin": "Built-in assembler",
  "build.mode.external": "Deck build command",
  "build.log": "Log",
  "build.dismiss": "Dismiss",
  "build.issue.open": "Open this slide",
  "build.trust.title": "Run this deck's build command?",
  "build.trust.body": "This command is declared in the deck's studio.json and will run inside the deck folder. Only continue if you trust where this deck came from. Your choice is remembered for this exact command.",
  "build.trust.accept": "Trust and build",
  "build.trust.cancel": "Cancel",
  "view.label": "View",
  "view.slides": "Slides",
  "view.output": "Built output",
  "view.output_hint": "Showing the built deck. Use its own keys to navigate (usually ← / →).",
  "build.hint.loading": "Checking build settings…",
  "build.hint.single_file": "Single-file deck: already built. Add a build command in studio.json to rebuild it.",
  "decks.kind.single": "single file",
  "error.backend_unavailable": "The backend is not running. Turn the app off and on in the App Store.",
  "error.deck_not_allowed": "That deck is not inside one of your deck folders.",
  "error.folder_chooser_failed": "The folder chooser could not be opened.",
  "error.picker_busy": "A folder chooser is already open.",
  "error.path_required": "Enter a path.",
  "error.unknown_route": "The running backend is older than the app UI. Turn the app off and on in the App Store to restart it.",
  "present.hint": "Open the show in its own window from the current slide; the presenter window opens in your browser",
  "present.open_hint": "The show window is open; click to bring it to the front",
  "present.need_output": "Build the deck first: this deck is built by its own command, and the show is its output",
  "pdf.hint": "Export every slide to PDF (one slide per page)",
  "pdf.done": "PDF saved ({kb} KB)",
  "pdf.reveal": "Show in folder",
  "error.no_output": "Build the deck first.",
  "error.no_browser": "No headless Chromium found. Install Google Chrome, or set HTML_STUDIO_CHROME to a Chromium binary.",
  "error.pdf_timeout": "PDF rendering timed out.",
  "error.pdf_failed": "PDF rendering failed.",
  "error.open_failed": "Could not open the system browser.",
  "present.title": "Presentation",
  "present.zoom": "Enlarged image",
  "present.keys": "← → or click: navigate · click an image: enlarge · Esc: exit",
  "present.keys_window": "← → or click: navigate · click an image: enlarge · Esc: leave fullscreen · close the window to end",
  "present.window_hint": "Drag this window to the projector screen, then press Fullscreen. Esc leaves fullscreen; closing the window ends the show.",
  "present.fullscreen": "Fullscreen",
  "present.close": "Exit",
  "chat.title": "HTML Studio · {name}",
  "chat.failed": "Could not open the deck chat",
  "chat.none": "No session for {name} yet.",
  "chat.start": "Start deck chat",
  "chat.retry": "Retry",
  "chat.open_full": "Open in Chat",
  "chat.open_full_hint": "Open this session on the Chat page",
  "chat.placeholder": "Ask for a change to {name}…",
  "split.label": "Resize preview and chat",
  "chat.tagline": "ask the agent to change this deck; it works inside the deck folder",
  "theme.colors": "Theme colours",
  "theme.empty": "DESIGN.md has no tokens the studio understands",
  "theme.tokens.missing": "tokens.css not generated",
  "theme.tokens.stale": "tokens.css is out of date",
  "theme.tokens.fresh": "tokens.css up to date",
  "theme.tokens.write": "Generate tokens.css",
  "theme.tokens.update": "Update tokens.css",
  "theme.tokens.hint": "Write CSS variables from DESIGN.md into the deck folder; the preview uses them right away",
  "theme.tokens.own_css_hint": "This deck styles itself with {css}; tokens.css is written next to it for that stylesheet to import",
  "viewer.tokens_theme": "Built-in theme + tokens.css",
  "toolbar.select": "Select",
  "select.hint": "Click an element in the preview to pin a comment on it",
  "select.on_hint": "Selection on: click an element to add a pin. Click Select again to stop.",
  "pins.title": "Pins ({n})",
  "pins.hint": "Pin comments, then send them to the deck chat in one batch.",
  "pins.clear": "Clear all",
  "pins.jump": "Go to slide {n}",
  "pins.placeholder": "What should change here?",
  "pins.comment_for": "Comment for pin {n}",
  "pins.remove": "Remove pin",
  "pins.lost": "element not found",
  "pins.moved": "re-anchored by position",
  "pins.send": "Send to agent",
  "pins.sending": "Sending",
  "pins.send_hint": "Write the pins to a batch and hand it to this deck's chat session",
  "pins.need_comment": "Every pin needs a comment before sending",
  "pins.status.new": "draft",
  "pins.status.sent": "sent",
  "pins.status.done": "done",
  "pins.status.question": "question",
  "pins.reply": "Reply",
  "pins.reply_placeholder": "Answer the agent's question",
  "pins.dismiss_done": "Dismiss finished",
  "pins.send_failed": "Could not send the pins",
  "pins.batch_limit": "A batch holds at most {max} pins. Send hands over the first {max}; the rest stay as drafts for the next batch.",
  "pins.batch_left": "{n} drafts were kept for the next batch. Send again once this one is done.",
  "check.hint": "Check every slide: overflow, clipping, overlap, broken images, contrast, punctuation",
  "check.running": "Checking {n} slides",
  "check.title": "Check: {n} issues",
  "check.clean": "Check: no issues in {n} slides",
  "check.fix": "Fix",
  "check.fix_all": "Pin all",
  "check.fix_all_limit": "The agent takes at most {max} pins per batch. Pin all pins the first {max}; the rest can be pinned after that batch is done.",
  "check.fix_all_left": "{n} issues were not pinned: a batch holds {max} pins. Send these, then press Pin all again.",
  "check.close": "Close",
  "check.disabled": "Disabled in studio.json: {rules}",
  "check.partial": "{n} of {total} slides could not be measured (the browser stalled); the others are reported below. Run the check again to cover them.",
  "check.retry": "Check again",
  "check.failed": "Check failed",
  "check.rule.overflow": "Leaves the slide",
  "check.rule.clipped": "Content cut off",
  "check.rule.overlap": "Overlapping elements",
  "check.rule.broken-image": "Image missing",
  "check.rule.missing-cover": "First slide is not a cover",
  "check.rule.contrast": "Low contrast",
  "check.rule.external-resource": "External resource",
  "check.rule.inline-font-size": "Inline font-size",
  "check.rule.check-error": "Could not measure slide",
  "check.fixcomment.overflow": "Keep this inside the 1280x720 slide",
  "check.fixcomment.clipped": "Make the cut-off content fit or shorten it",
  "check.fixcomment.overlap": "Separate these overlapping elements",
  "check.fixcomment.broken-image": "Fix or replace this missing image",
  "check.fixcomment.missing-cover": "Make the first slide a cover slide",
  "check.fixcomment.contrast": "Increase the text/background contrast to at least the required ratio",
  "check.fixcomment.external-resource": "Bundle this resource into the deck (assets/ or img/) instead of loading it from the web",
  "check.fixcomment.inline-font-size": "Move this font-size into the stylesheet or use a deck class",
  "check.rule.punctuation": "Dash or middle dot in text",
  "check.fixcomment.punctuation": "Rewrite without em/en dashes and middle dots; use plain punctuation or a pipe",
  "quick.label": "Quick actions for slide {n}",
  "quick.summarize": "Summarize",
  "quick.draft-next": "Draft next slide",
  "quick.notes": "Write notes",
  "quick.check": "Review",
  "quick.tighten": "Tighten text",
  "quick.sent": "Sent to the deck chat",
  "quick.failed": "Could not send",
  "quick.hint.summarize": "Three bullets on what this slide says (no edits)",
  "quick.hint.draft-next": "Create the following slide from this one's context",
  "quick.hint.notes": "Speaker notes into notes/<slide>.md",
  "quick.hint.check": "Wording and layout review of this slide (no edits)",
  "quick.hint.tighten": "Shorter text, same meaning, edits the slide",
  "notes.title": "Notes for slide {n}",
  "notes.tagline": "speaker notes, kept in notes/ and never shown on the slide",
  "notes.has": "has notes",
  "notes.placeholder": "Talking points for this slide (Markdown). Saved automatically.",
  "notes.hint": "Markdown. Not included in the built deck or the PDF; shown in the presenter view.",
  "notes.saving": "Saving",
  "notes.saved": "Saved",
  "notes.unsaved": "Unsaved",
  "notes.save_failed": "Save failed",
  "notes.orphans": "{n} note(s) without a slide",
  "notes.show": "Show",
  "strip.has_notes": "Has notes",
  "presenter.black": "Black",
  "present.presenter_on": "Presenter window connected",
  "present.presenter_off": "No presenter window",
  "present.presenter_window": "Presenter window",
  "present.presenter_hint": "Open the presenter window (notes, next slide, timer, pen) in your browser; drag it to your own screen",
  "view.code": "Code",
  "code.title": "Slide {n} source",
  "code.loading": "Loading",
  "code.saving": "Saving",
  "code.saved": "Saved",
  "code.unsaved": "Unsaved changes",
  "code.error": "Could not save ({code})",
  "code.save": "Save",
  "code.save_hint": "Save to disk. Rebuilds the deck when it has been built.",
  "code.reload": "Reload",
  "code.reload_hint": "Load the file from disk again (drops unsaved changes)",
  "code.conflict": "This file changed on disk since you opened it (the agent or another editor wrote it).",
  "code.conflict_reload": "Reload from disk",
  "code.conflict_overwrite": "Overwrite with mine",
  "code.hint": "Tab indents. Saving refreshes the preview and the strip; a built deck is rebuilt.",
  "split.code_label": "Resize editor and preview",
  "strip.add": "+ Add slide after this one",
  "strip.menu": "Slide actions",
  "strip.move_up": "Move up",
  "strip.move_down": "Move down",
  "strip.duplicate": "Duplicate",
  "strip.archive": "Archive",
  "strip.archive_box": "Archive ({n})",
  "strip.restore": "Restore",
  "strip.restore_hint": "Put this slide back after the current one",
  "strip.save_layout": "Save as layout",
  "layout.title": "Add a slide",
  "layout.hint": "Pick a layout; it is inserted after the current slide, shown here in this deck's own stylesheet.",
  "layout.save_title": "Save as layout",
  "layout.save_hint": "Store this slide as a reusable layout for every deck.",
  "layout.close": "Close",
  "layout.builtin": "Built-in layouts",
  "layout.mine": "My layouts",
  "layout.mine_empty": "None yet. Use Save as layout in a slide's menu.",
  "layout.insert": "Insert {name}",
  "layout.delete": "Delete layout {name}",
  "layout.delete_short": "Delete",
  "layout.name_label": "Layout name",
  "layout.name_placeholder": "e.g. Quarterly KPI row",
  "layout.save": "Save",
  "layout.saved": "Saved as {name}",
  "layout.save_note": "The slide is copied as is, including deck-relative paths such as img/. In another deck those may need fixing.",
  "layout.blank": "Blank",
  "layout.cover": "Cover",
  "layout.agenda": "Agenda",
  "layout.divider": "Section divider",
  "layout.two-column": "Two columns",
  "layout.table": "Table",
  "layout.kpi": "Key numbers",
  "layout.image-caption": "Image with caption",
  "newdeck.button": "New deck",
  "newdeck.needs_root": "Register a folder first: the deck is created inside one of your folders",
  "newdeck.title": "New deck",
  "newdeck.hint": "A folder with studio.json, a cover and an agenda slide, and brief.md for the agent.",
  "newdeck.group_deck": "Deck",
  "newdeck.f_title": "Title",
  "newdeck.f_presenter": "Presenter",
  "newdeck.f_purpose": "Purpose",
  "newdeck.f_audience": "Audience",
  "newdeck.f_sources": "Source material",
  "newdeck.f_sources_hint": "File paths, links, or points to cover. Saved to brief.md and handed to the agent.",
  "newdeck.group_theme": "Theme",
  "newdeck.theme_default": "Built-in default",
  "newdeck.theme_design": "Colours and font (writes DESIGN.md + tokens.css)",
  "newdeck.theme_copy": "Copy from another deck",
  "newdeck.theme_copy_from": "Deck to copy the theme from",
  "newdeck.c_accent": "Accent",
  "newdeck.c_bg": "Background",
  "newdeck.c_fg": "Text",
  "newdeck.c_font": "Font",
  "newdeck.group_where": "Location",
  "newdeck.f_root": "Folder (registered)",
  "newdeck.f_folder": "Deck folder name",
  "newdeck.ask_outline": "Open the deck chat and ask the agent for an outline",
  "newdeck.create": "Create deck",
  "newdeck.err_exists": "A folder with that name already exists.",
  "newdeck.err_bad_folder": "Folder name: letters, digits, space, dot, dash or underscore; not starting with a dot.",
  "newdeck.err_missing_title": "A title is needed.",
  "newdeck.err_no_theme_to_copy": "That deck has no stylesheet or DESIGN.md to copy.",
  "toolbar.tweak": "Theme",
  "toolbar.tweak_hint": "Edit the theme's colours, font, sizes and spacing with live preview; Apply writes tokens.css",
  "tweak.title": "Edit theme",
  "tweak.hint_design": "Variables declared in DESIGN.md. Changes show at once; Apply writes them to DESIGN.md and tokens.css.",
  "tweak.hint_default": "This deck has no DESIGN.md: these are the built-in theme's hooks. Apply creates DESIGN.md and tokens.css for it.",
  "tweak.group_colors": "Colours",
  "tweak.group_font": "Font",
  "tweak.group_typography": "Type sizes",
  "tweak.group_spacing": "Spacing",
  "tweak.group_rounded": "Corners",
  "tweak.apply": "Apply to tokens.css",
  "tweak.revert_all": "Revert all",
  "tweak.revert_one": "Revert {name}",
  "tweak.applying": "Applying",
  "tweak.applied": "Applied",
  "tweak.dirty": "{n} changed, not applied",
  "tweak.note": "Colours hard-coded in the deck's own CSS are not variables and stay as they are.",
  "tweak.hint_no_tokens": "tokens.css is not the deck's stylesheet yet, so slides do not read these variables until you Apply (which generates it) or the slides use them.",
  "toolbar.group_view": "View and tools",
  "toolbar.group_actions": "Actions",
  "theme.row_hint": "Open the theme panel",
  "tweak.hint_layered": "This deck has its own stylesheet ({css}). tokens.css is loaded underneath it as a variables layer, so only values the stylesheet reads as variables change.",
  "roots.summary": "Folders: {first}",
  "roots.manage": "Manage",
  "roots.rescan": "Rescan",
  "roots.rescan_hint": "Read the folders again now (they are rescanned every few seconds anyway)",
  "roots.hint": "Every subfolder with a slides/ directory or a studio.json is listed as a deck.",
  "build.script.found": "This deck has {script}. Build with it ({command}) instead of the built-in assembler?",
  "build.script.use": "Use {script}",
  "build.script.ignore": "Keep built-in",
  "build.stale": "Slides changed since the last build. The show and the output view still show the old build.",
  "chat.link": "Link session",
  "chat.link.hint": "Send this deck's requests to one of your existing sessions instead of the deck's own session",
  "chat.link.pick": "Choose the session that should receive requests about this deck. The session that drafted the deck keeps its context.",
  "chat.link.none": "No sessions of yours to link. Start one on the Chat page first.",
  "chat.link.messages": "{count} messages",
  "chat.link.confirm": "Link",
  "chat.link.cancel": "Cancel",
  "chat.linked": "Linked to: {title}",
  "chat.linked.project_differs": "(its project folder is not this deck; the agent still gets absolute paths)",
  "chat.unlink": "Unlink",
  "agent.label": "Agent",
  "agent.hint": "Agent used for NEW deck sessions. Sessions that already exist keep their agent.",
  "agent.default": "Default",
  "agent.default_unavailable": "Default (agent list unavailable)",
  "agent.missing": "not installed",
  "error.pdf_pages": "PDF rendering came out with the wrong number of pages (the deck's preview was reloading). Try again."
}, Rn = {
  "app.title": "HTML Studio",
  "app.subtitle": "HTML 슬라이드 덱을 보고, 고치고, 점검하고, 발표합니다",
  "status.connecting": "백엔드 연결 중…",
  "status.connected": "백엔드 연결됨",
  "status.error": "백엔드에 연결할 수 없음",
  "lang.label": "언어",
  "lang.auto": "자동",
  "sidebar.collapse": "사이드바 숨기기",
  "sidebar.expand": "사이드바 보이기",
  "panel.decks": "덱",
  "panel.decks.empty": "덱을 찾을 폴더를 먼저 등록하세요. 새 덱도 등록된 폴더 안에 만들어집니다.",
  "panel.slides": "슬라이드",
  "panel.slides.empty": "덱을 선택하면 슬라이드가 여기에 표시됩니다.",
  "panel.preview": "미리보기",
  "panel.preview.empty": "덱을 선택하면 여기에 표시됩니다.",
  "panel.chat": "덱 채팅",
  "panel.chat.empty": "덱을 선택하면 그 덱에 대해 대화할 수 있습니다.",
  "roots.add": "폴더 등록",
  "roots.picking": "폴더 선택 창 여는 중…",
  "roots.path_placeholder": "~/Documents/decks",
  "roots.confirm": "추가",
  "roots.remove": "제거",
  "decks.loading": "검색 중…",
  "decks.none_found": "이 폴더에서 덱을 찾지 못했습니다. 덱은 .html 파일이 든 slides/ 폴더 또는 studio.json이 있는 폴더입니다.",
  "decks.slide_count": "{n}장",
  "deck.summary.path": "경로",
  "deck.summary.slides": "슬라이드",
  "deck.summary.slides_dir": "슬라이드 폴더",
  "deck.summary.theme": "테마",
  "deck.summary.theme_default": "기본 내장 테마",
  "deck.summary.no_slides": "이 덱에는 아직 슬라이드 파일이 없습니다.",
  "toolbar.build": "빌드",
  "toolbar.check": "점검",
  "toolbar.present": "발표",
  "toolbar.presenting": "발표 중",
  "toolbar.pdf": "PDF",
  "footer.version": "버전",
  "error.generic": "요청 실패 ({code})",
  "error.not_found": "해당 폴더가 존재하지 않습니다.",
  "error.not_a_directory": "폴더가 아닙니다.",
  "error.outside_home": "홈 디렉토리 안의 폴더만 추가할 수 있습니다.",
  "error.relative_path": "절대 경로를 입력하세요.",
  "error.empty_path": "경로를 입력하세요.",
  "error.picker_unsupported": "이 환경에서는 폴더 선택 창을 사용할 수 없습니다. 경로를 입력하세요.",
  "error.request_failed": "백엔드에 연결할 수 없습니다.",
  "viewer.prev": "이전 슬라이드",
  "viewer.next": "다음 슬라이드",
  "viewer.loading": "미리보기 준비 중…",
  "viewer.default_theme": "기본 내장 테마",
  "build.ok": "빌드 성공 · {s}초",
  "build.failed": "빌드 실패 · {s}초",
  "build.mode.builtin": "내장 조립기",
  "build.mode.external": "덱 빌드 명령",
  "build.log": "로그",
  "build.dismiss": "닫기",
  "build.issue.open": "이 슬라이드 열기",
  "build.trust.title": "이 덱의 빌드 명령을 실행할까요?",
  "build.trust.body": "이 명령은 덱의 studio.json에 적혀 있으며 덱 폴더 안에서 실행됩니다. 덱의 출처를 신뢰할 때만 계속하세요. 이 명령 그대로에 대해서만 선택이 기억됩니다.",
  "build.trust.accept": "신뢰하고 빌드",
  "build.trust.cancel": "취소",
  "view.label": "보기",
  "view.slides": "슬라이드",
  "view.output": "빌드 결과",
  "view.output_hint": "빌드된 덱을 표시 중입니다. 덱 자체 키로 이동하세요(보통 ← / →).",
  "build.hint.loading": "빌드 설정 확인 중…",
  "build.hint.single_file": "단일 파일 덱: 이미 빌드된 상태입니다. 다시 빌드하려면 studio.json에 빌드 명령을 추가하세요.",
  "decks.kind.single": "단일 파일",
  "error.backend_unavailable": "백엔드가 실행 중이 아닙니다. App Store에서 앱을 끄고 다시 켜세요.",
  "error.deck_not_allowed": "그 덱은 등록한 덱 폴더 안에 없습니다.",
  "error.folder_chooser_failed": "폴더 선택 창을 열 수 없습니다.",
  "error.picker_busy": "폴더 선택 창이 이미 열려 있습니다.",
  "error.path_required": "경로를 입력하세요.",
  "error.unknown_route": "실행 중인 백엔드가 앱 UI보다 오래된 버전입니다. App Store에서 앱을 끄고 다시 켜 백엔드를 재시작하세요.",
  "present.hint": "현재 슬라이드부터 발표 창을 따로 엽니다. 발표자 창은 브라우저로 함께 열립니다",
  "present.open_hint": "발표 창이 열려 있습니다. 누르면 앞으로 가져옵니다",
  "present.need_output": "먼저 빌드하세요. 이 덱은 자체 빌드 명령으로 만들어지고, 발표 화면은 그 산출물입니다",
  "pdf.hint": "모든 슬라이드를 PDF로 내보내기(슬라이드 1장 = 1페이지)",
  "pdf.done": "PDF 저장됨 ({kb} KB)",
  "pdf.reveal": "폴더에서 보기",
  "error.no_output": "먼저 덱을 빌드하세요.",
  "error.no_browser": "헤드리스 Chromium을 찾을 수 없습니다. Google Chrome을 설치하거나 HTML_STUDIO_CHROME에 Chromium 경로를 지정하세요.",
  "error.pdf_timeout": "PDF 렌더링 시간이 초과되었습니다.",
  "error.pdf_failed": "PDF 렌더링에 실패했습니다.",
  "error.open_failed": "시스템 브라우저를 열 수 없습니다.",
  "present.title": "발표",
  "present.zoom": "확대한 이미지",
  "present.keys": "← → 또는 클릭: 이동 · 이미지 클릭: 확대 · Esc: 종료",
  "present.keys_window": "← → 또는 클릭: 이동 · 이미지 클릭: 확대 · Esc: 전체화면 해제 · 창을 닫으면 종료",
  "present.window_hint": "이 창을 프로젝터 화면으로 옮긴 뒤 [전체화면]을 누르세요. Esc는 전체화면만 해제하고, 창을 닫으면 발표가 끝납니다.",
  "present.fullscreen": "전체화면",
  "present.close": "종료",
  "chat.title": "HTML Studio · {name}",
  "chat.failed": "덱 채팅을 열 수 없습니다",
  "chat.none": "{name}의 세션이 아직 없습니다.",
  "chat.start": "덱 채팅 시작",
  "chat.retry": "다시 시도",
  "chat.open_full": "채팅 화면에서 열기",
  "chat.open_full_hint": "이 세션을 채팅 페이지에서 열기",
  "chat.placeholder": "{name}에 바꿀 점을 말해 주세요…",
  "split.label": "미리보기/채팅 크기 조절",
  "chat.tagline": "에이전트에게 이 덱의 수정을 요청합니다. 덱 폴더 안에서 작업합니다",
  "theme.colors": "테마 색상",
  "theme.empty": "DESIGN.md에 스튜디오가 이해하는 토큰이 없습니다",
  "theme.tokens.missing": "tokens.css 미생성",
  "theme.tokens.stale": "tokens.css가 오래됨",
  "theme.tokens.fresh": "tokens.css 최신",
  "theme.tokens.write": "tokens.css 생성",
  "theme.tokens.update": "tokens.css 갱신",
  "theme.tokens.hint": "DESIGN.md의 값을 CSS 변수로 덱 폴더에 씁니다. 미리보기에 바로 적용됩니다",
  "theme.tokens.own_css_hint": "이 덱은 {css}로 스타일을 정합니다. tokens.css는 그 스타일시트가 불러 쓰도록 옆에 생성됩니다",
  "viewer.tokens_theme": "내장 테마 + tokens.css",
  "toolbar.select": "선택",
  "select.hint": "미리보기에서 요소를 클릭해 핀 코멘트를 남깁니다",
  "select.on_hint": "선택 모드: 요소를 클릭하면 핀이 추가됩니다. 끄려면 [선택]을 다시 누르세요.",
  "pins.title": "핀 ({n})",
  "pins.hint": "핀에 코멘트를 적고, 한 번에 덱 채팅으로 보내세요.",
  "pins.clear": "모두 지우기",
  "pins.jump": "{n}번 슬라이드로",
  "pins.placeholder": "여기를 어떻게 바꿀까요?",
  "pins.comment_for": "핀 {n} 코멘트",
  "pins.remove": "핀 제거",
  "pins.lost": "요소를 찾지 못함",
  "pins.moved": "위치로 다시 찾음",
  "pins.send": "에이전트에 보내기",
  "pins.sending": "보내는 중",
  "pins.send_hint": "핀을 한 묶음으로 만들어 이 덱의 채팅 세션에 넘깁니다",
  "pins.need_comment": "보내기 전에 모든 핀에 코멘트를 적어 주세요",
  "pins.status.new": "초안",
  "pins.status.sent": "보냄",
  "pins.status.done": "완료",
  "pins.status.question": "질문",
  "pins.reply": "답하기",
  "pins.reply_placeholder": "에이전트의 질문에 답하기",
  "pins.dismiss_done": "완료된 핀 정리",
  "pins.send_failed": "핀을 보내지 못했습니다",
  "pins.batch_limit": "한 묶음은 최대 {max}개입니다. [에이전트에게 보내기]는 앞의 {max}개만 보내고, 나머지는 다음 묶음을 위해 초안으로 남습니다.",
  "pins.batch_left": "{n}개는 다음 묶음을 위해 초안으로 남겼습니다. 이 묶음이 끝나면 다시 보내세요.",
  "check.hint": "모든 슬라이드 점검: 넘침, 잘림, 겹침, 이미지 유실, 대비, 문장부호",
  "check.running": "{n}장 점검 중",
  "check.title": "점검: {n}건",
  "check.clean": "점검: {n}장 모두 이상 없음",
  "check.fix": "고치기",
  "check.fix_all": "모두 핀으로",
  "check.fix_all_limit": "에이전트에게는 한 번에 최대 {max}개까지만 넘길 수 있습니다. [모두 핀으로]은 앞의 {max}개만 핀으로 만들고, 나머지는 그 묶음이 끝난 뒤 다시 핀으로 만들 수 있습니다.",
  "check.fix_all_left": "{n}개는 핀으로 만들지 않았습니다. 한 묶음은 {max}개까지입니다. 지금 핀을 보낸 뒤 [모두 핀으로]을 다시 누르세요.",
  "check.close": "닫기",
  "check.disabled": "studio.json에서 끔: {rules}",
  "check.partial": "{total}장 중 {n}장을 측정하지 못했습니다(브라우저가 멈춤). 나머지 결과는 아래에 있습니다. 다시 점검하면 그 슬라이드도 점검합니다.",
  "check.retry": "다시 점검",
  "check.failed": "점검 실패",
  "check.rule.overflow": "슬라이드 밖으로 나감",
  "check.rule.clipped": "내용 잘림",
  "check.rule.overlap": "요소 겹침",
  "check.rule.broken-image": "이미지 유실",
  "check.rule.missing-cover": "첫 슬라이드가 커버가 아님",
  "check.rule.contrast": "대비 부족",
  "check.rule.external-resource": "외부 리소스",
  "check.rule.inline-font-size": "인라인 font-size",
  "check.rule.check-error": "슬라이드를 측정하지 못함",
  "check.fixcomment.overflow": "1280x720 슬라이드 안에 들어오게 해줘",
  "check.fixcomment.clipped": "잘린 내용이 들어가도록 맞추거나 줄여줘",
  "check.fixcomment.overlap": "겹치는 요소들을 떨어뜨려줘",
  "check.fixcomment.broken-image": "유실된 이미지를 고치거나 바꿔줘",
  "check.fixcomment.missing-cover": "첫 슬라이드를 커버 슬라이드로 만들어줘",
  "check.fixcomment.contrast": "글자와 배경 대비를 요구 비율 이상으로 올려줘",
  "check.fixcomment.external-resource": "이 리소스를 웹에서 불러오지 말고 덱 안(assets/ 또는 img/)에 포함해줘",
  "check.fixcomment.inline-font-size": "이 font-size를 스타일시트나 덱 클래스로 옮겨줘",
  "check.rule.punctuation": "대시 또는 중앙 점 사용",
  "check.fixcomment.punctuation": "엠 대시와 중앙 점 없이 다시 써줘. 일반 문장부호나 세로줄(|)을 써줘",
  "quick.label": "{n}번 슬라이드 빠른 작업",
  "quick.summarize": "요약",
  "quick.draft-next": "다음 슬라이드 초안",
  "quick.notes": "노트 써줘",
  "quick.check": "리뷰",
  "quick.tighten": "간결하게",
  "quick.sent": "덱 채팅으로 보냈습니다",
  "quick.failed": "보내지 못했습니다",
  "quick.hint.summarize": "이 슬라이드 내용 요약 세 줄 (파일 수정 없음)",
  "quick.hint.draft-next": "이 슬라이드 맥락으로 다음 슬라이드 파일 생성",
  "quick.hint.notes": "발표자 노트를 notes/<슬라이드>.md에 작성",
  "quick.hint.check": "이 슬라이드의 표현과 레이아웃 리뷰 (수정 없음)",
  "quick.hint.tighten": "뜻은 그대로, 문장을 짧게. 슬라이드 파일 수정",
  "notes.title": "{n}번 슬라이드 노트",
  "notes.tagline": "발표자 노트. notes/에 저장되며 슬라이드에는 나타나지 않습니다",
  "notes.has": "노트 있음",
  "notes.placeholder": "이 슬라이드에서 말할 내용 (Markdown). 자동 저장됩니다.",
  "notes.hint": "Markdown. 빌드 결과물과 PDF에는 포함되지 않고 발표자 뷰에 표시됩니다.",
  "notes.saving": "저장 중",
  "notes.saved": "저장됨",
  "notes.unsaved": "저장 안 됨",
  "notes.save_failed": "저장 실패",
  "notes.orphans": "슬라이드 없는 노트 {n}개",
  "notes.show": "보기",
  "strip.has_notes": "노트 있음",
  "presenter.black": "블랙",
  "present.presenter_on": "발표자 창 연결됨",
  "present.presenter_off": "발표자 창 없음",
  "present.presenter_window": "발표자 창",
  "present.presenter_hint": "발표자 창(노트, 다음 슬라이드, 타이머, 펜)을 브라우저로 엽니다. 본인 화면으로 옮겨 두세요",
  "view.code": "코드",
  "code.title": "{n}번 슬라이드 소스",
  "code.loading": "불러오는 중",
  "code.saving": "저장 중",
  "code.saved": "저장됨",
  "code.unsaved": "저장 안 된 변경",
  "code.error": "저장 실패 ({code})",
  "code.save": "저장",
  "code.save_hint": "디스크에 저장. 빌드된 덱이면 다시 빌드합니다.",
  "code.reload": "다시 불러오기",
  "code.reload_hint": "파일을 디스크에서 다시 읽습니다 (저장 안 된 변경은 사라짐)",
  "code.conflict": "파일을 연 뒤에 디스크 내용이 바뀌었습니다 (에이전트나 다른 편집기가 썼습니다).",
  "code.conflict_reload": "디스크에서 다시 불러오기",
  "code.conflict_overwrite": "내 변경으로 덮어쓰기",
  "code.hint": "Tab 들여쓰기. 저장하면 미리보기와 스트립이 갱신되고, 빌드된 덱은 다시 빌드됩니다.",
  "split.code_label": "편집기와 미리보기 크기 조절",
  "strip.add": "+ 이 다음에 슬라이드 추가",
  "strip.menu": "슬라이드 작업",
  "strip.move_up": "위로",
  "strip.move_down": "아래로",
  "strip.duplicate": "복제",
  "strip.archive": "보관",
  "strip.archive_box": "보관함 ({n})",
  "strip.restore": "복원",
  "strip.restore_hint": "현재 슬라이드 다음으로 되돌립니다",
  "strip.save_layout": "레이아웃으로 저장",
  "layout.title": "슬라이드 추가",
  "layout.hint": "레이아웃을 고르면 현재 슬라이드 다음에 들어갑니다. 이 덱의 스타일시트로 보여줍니다.",
  "layout.save_title": "레이아웃으로 저장",
  "layout.save_hint": "이 슬라이드를 모든 덱에서 쓸 수 있는 레이아웃으로 저장합니다.",
  "layout.close": "닫기",
  "layout.builtin": "기본 레이아웃",
  "layout.mine": "내 레이아웃",
  "layout.mine_empty": "아직 없습니다. 슬라이드 메뉴의 [레이아웃으로 저장]을 쓰세요.",
  "layout.insert": "{name} 넣기",
  "layout.delete": "레이아웃 {name} 삭제",
  "layout.delete_short": "삭제",
  "layout.name_label": "레이아웃 이름",
  "layout.name_placeholder": "예: 분기 KPI 한 줄",
  "layout.save": "저장",
  "layout.saved": "{name}(으)로 저장됨",
  "layout.save_note": "슬라이드를 그대로 복사합니다(img/ 같은 덱 상대경로 포함). 다른 덱에서는 그 부분을 손봐야 할 수 있습니다.",
  "layout.blank": "빈 슬라이드",
  "layout.cover": "커버",
  "layout.agenda": "아젠다",
  "layout.divider": "섹션 구분",
  "layout.two-column": "2단",
  "layout.table": "표",
  "layout.kpi": "핵심 숫자",
  "layout.image-caption": "이미지와 설명",
  "newdeck.button": "새 덱",
  "newdeck.needs_root": "먼저 폴더를 등록하세요. 덱은 등록된 폴더 안에 만들어집니다",
  "newdeck.title": "새 덱",
  "newdeck.hint": "studio.json, 커버와 아젠다 슬라이드, 에이전트용 brief.md가 든 폴더를 만듭니다.",
  "newdeck.group_deck": "덱",
  "newdeck.f_title": "제목",
  "newdeck.f_presenter": "발표자",
  "newdeck.f_purpose": "목적",
  "newdeck.f_audience": "청중",
  "newdeck.f_sources": "기반 자료",
  "newdeck.f_sources_hint": "파일 경로, 링크, 다룰 내용. brief.md에 저장되고 에이전트에게 전달됩니다.",
  "newdeck.group_theme": "테마",
  "newdeck.theme_default": "기본 내장 테마",
  "newdeck.theme_design": "색과 글꼴 지정 (DESIGN.md + tokens.css 생성)",
  "newdeck.theme_copy": "다른 덱에서 가져오기",
  "newdeck.theme_copy_from": "테마를 가져올 덱",
  "newdeck.c_accent": "강조",
  "newdeck.c_bg": "배경",
  "newdeck.c_fg": "글자",
  "newdeck.c_font": "글꼴",
  "newdeck.group_where": "위치",
  "newdeck.f_root": "폴더 (등록된 것)",
  "newdeck.f_folder": "덱 폴더 이름",
  "newdeck.ask_outline": "덱 채팅을 열고 에이전트에게 개요를 요청",
  "newdeck.create": "덱 만들기",
  "newdeck.err_exists": "같은 이름의 폴더가 이미 있습니다.",
  "newdeck.err_bad_folder": "폴더 이름은 글자, 숫자, 공백, 점, 대시, 밑줄만 가능하고 점으로 시작할 수 없습니다.",
  "newdeck.err_missing_title": "제목이 필요합니다.",
  "newdeck.err_no_theme_to_copy": "그 덱에는 복사할 스타일시트나 DESIGN.md가 없습니다.",
  "toolbar.tweak": "테마 수정",
  "toolbar.tweak_hint": "테마의 색·글꼴·크기·여백을 실시간 미리보기로 수정합니다. 적용하면 tokens.css에 씁니다",
  "tweak.title": "테마 수정",
  "tweak.hint_design": "DESIGN.md에 선언된 변수입니다. 바꾸면 바로 보이고, 적용하면 DESIGN.md와 tokens.css에 기록됩니다.",
  "tweak.hint_default": "이 덱에는 DESIGN.md가 없어 기본 테마의 항목을 보여줍니다. 적용하면 DESIGN.md와 tokens.css를 새로 만듭니다.",
  "tweak.group_colors": "색상",
  "tweak.group_font": "글꼴",
  "tweak.group_typography": "글자 크기",
  "tweak.group_spacing": "여백",
  "tweak.group_rounded": "모서리",
  "tweak.apply": "tokens.css에 적용",
  "tweak.revert_all": "모두 되돌리기",
  "tweak.revert_one": "{name} 되돌리기",
  "tweak.applying": "적용 중",
  "tweak.applied": "적용됨",
  "tweak.dirty": "{n}개 변경, 미적용",
  "tweak.note": "덱 자체 CSS에 직접 적힌 색은 변수가 아니라 조정되지 않습니다.",
  "tweak.hint_no_tokens": "아직 tokens.css가 이 덱의 스타일시트가 아니어서, 적용(생성)하기 전에는 슬라이드가 이 변수를 읽지 않을 수 있습니다.",
  "toolbar.group_view": "보기와 도구",
  "toolbar.group_actions": "작업",
  "theme.row_hint": "테마 패널 열기",
  "tweak.hint_layered": "이 덱은 자체 스타일시트({css})를 씁니다. tokens.css는 그 아래 변수 층으로 함께 로드되므로, 스타일시트가 변수로 읽는 값만 바뀝니다.",
  "roots.summary": "폴더: {first}",
  "roots.manage": "관리",
  "roots.rescan": "다시 읽기",
  "roots.rescan_hint": "폴더를 지금 다시 읽습니다 (몇 초마다 자동으로도 읽습니다)",
  "roots.hint": "slides/ 폴더나 studio.json이 있는 하위 폴더가 덱으로 나열됩니다.",
  "build.script.found": "이 덱에 {script}가 있습니다. 내장 조립기 대신 이 스크립트({command})로 빌드할까요?",
  "build.script.use": "{script} 사용",
  "build.script.ignore": "내장 조립기 유지",
  "build.stale": "마지막 빌드 뒤에 슬라이드가 바뀌었습니다. 발표 화면과 산출물 보기는 아직 이전 빌드입니다.",
  "chat.link": "세션 연결",
  "chat.link.hint": "이 덱의 요청을 덱 전용 세션 대신 이미 있는 내 세션으로 보냅니다",
  "chat.link.pick": "이 덱의 요청을 받을 세션을 고르세요. 초안을 만든 세션이면 그 컨텍스트를 그대로 이어갑니다.",
  "chat.link.none": "연결할 세션이 없습니다. 먼저 채팅 페이지에서 세션을 시작하세요.",
  "chat.link.messages": "메시지 {count}개",
  "chat.link.confirm": "연결",
  "chat.link.cancel": "취소",
  "chat.linked": "연결됨: {title}",
  "chat.linked.project_differs": "(이 세션의 프로젝트 폴더는 이 덱이 아닙니다. 에이전트에는 절대 경로가 전달됩니다)",
  "chat.unlink": "연결 해제",
  "agent.label": "에이전트",
  "agent.hint": "새로 만드는 덱 세션에 쓰는 에이전트입니다. 이미 있는 세션은 그대로 유지됩니다.",
  "agent.default": "기본",
  "agent.default_unavailable": "기본 (에이전트 목록을 읽지 못함)",
  "agent.missing": "설치되지 않음",
  "error.pdf_pages": "PDF 페이지 수가 덱과 맞지 않아 저장하지 않았습니다(미리보기가 다시 로드되는 중이었습니다). 다시 시도해 주세요."
}, it = { en: $n, ko: Rn }, _t = "html-studio.lang", Dn = ["en", "ko"];
function In(e) {
  return e !== "auto" ? e : ((typeof navigator < "u" ? navigator.language : "en") || "en").toLowerCase().startsWith("ko") ? "ko" : "en";
}
function En() {
  try {
    const e = localStorage.getItem(_t);
    if (e === "en" || e === "ko" || e === "auto") return e;
  } catch {
  }
  return "auto";
}
function Tn(e, t, n) {
  let r = it[e][t] ?? it.en[t] ?? t;
  if (n)
    for (const [i, o] of Object.entries(n)) r = r.replaceAll(`{${i}}`, String(o));
  return r;
}
function St() {
  const [e, t] = g(En), [, n] = g(0);
  V(() => {
    const l = () => n((h) => h + 1);
    return window.addEventListener("languagechange", l), () => window.removeEventListener("languagechange", l);
  }, []);
  const r = W((l) => {
    t(l);
    try {
      localStorage.setItem(_t, l);
    } catch {
    }
  }, []), i = In(e);
  return { t: ve(
    () => (l, h) => Tn(i, l, h),
    [i]
  ), locale: i, pref: e, setPref: r };
}
const Ct = "hsShow";
function An(e) {
  const t = new URLSearchParams(e);
  if (!t.has(Ct)) return null;
  const n = t.get("deck") ?? "", r = t.get("url") ?? "", i = t.get("base") ?? "", o = Number(t.get("slide") ?? "1"), l = Number(t.get("count") ?? "0");
  return !n || !r || !i || !Number.isFinite(o) || !Number.isFinite(l) ? null : { deck: n, url: r, base: i, slide: Math.max(1, o), count: Math.max(0, l) };
}
function Pn(e) {
  const t = new URLSearchParams({ [Ct]: "1", deck: e.deck, url: e.url, base: e.base, slide: String(e.slide), count: String(e.count) });
  return `${location.origin}${location.pathname}?${t.toString()}`;
}
function Ln({ params: e }) {
  const t = Le(), n = ve(() => pt(t), [t]), { t: r, locale: i } = St();
  return /* @__PURE__ */ s(
    Nt,
    {
      t: r,
      mode: "window",
      url: e.url,
      baseUrl: e.base,
      startSlide: e.slide,
      slideCount: e.count,
      onClose: () => window.close(),
      openPresenter: async (o) => {
        await n.present(e.deck, o, "presenter", i);
      }
    }
  );
}
const Mn = ["summarize", "draft-next", "notes", "check", "tighten"];
function On(e, t) {
  const n = t.language.startsWith("ko") ? "Korean" : "English", r = `slide ${t.slideNumber} of ${t.slideCount} (${t.slideFile})`, i = t.hasDesignMd ? " Follow DESIGN.md / tokens.css." : "", o = " No em/en dashes or middle dots in slide text; keep the slide inside its 1280x720 stage.";
  switch (e) {
    case "summarize":
      return `Summarize ${r} in ${n}: three short bullets on what it says and one line on what a presenter should stress. Do not edit any file.`;
    case "draft-next":
      return `Draft the NEXT slide after ${r}. Read that slide and its neighbours for context and continuity, then create a new slide file right after it in the same folder, following the existing filename numbering (leave room between numbers) and the deck's existing markup patterns and classes.` + i + o + ` Reply in ${n} with the new file name and a one-line description.`;
    case "notes":
      return `Write speaker notes for ${r} into ${t.notesFile} (Markdown, in ${n}): 4 to 6 talking points plus one transition sentence to the next slide. Do not touch the slide HTML. Reply with one line when done.`;
    case "check":
      return `Review ${r} and reply in ${n}, without editing anything: (1) text that overflows or is likely clipped, (2) wording that is vague, redundant or too long for a slide, (3) inconsistencies with the neighbouring slides. Keep it to at most six bullets; if all is fine say so in one line.`;
    case "tighten":
      return `Tighten the text of ${r}: shorter sentences, fewer words, same meaning and structure. Edit the slide file directly; keep every heading, class and layout element.` + i + o + ` Reply in ${n} with one line on what changed.`;
  }
}
function Fn({ t: e, slideNumber: t, disabled: n = !1, onRun: r }) {
  const [i, o] = g(null), [l, h] = g(null), c = async (u) => {
    o(u), h(null);
    try {
      await r(u), h({ kind: "ok", text: e("quick.sent") });
    } catch (f) {
      h({ kind: "err", text: `${e("quick.failed")}: ${f instanceof Error ? f.message : String(f)}` });
    } finally {
      o(null), setTimeout(() => h(null), 4e3);
    }
  };
  return /* @__PURE__ */ a("div", { className: "flex items-center gap-1 flex-wrap flex-none mb-1 text-[12px]", role: "group", "aria-label": e("quick.label", { n: t }), "data-testid": "quick-chips", children: [
    /* @__PURE__ */ s("span", { className: "text-muted mr-1", children: e("quick.label", { n: t }) }),
    Mn.map((u) => /* @__PURE__ */ a(O, { onClick: () => void c(u), disabled: n || i !== null, title: e(`quick.hint.${u}`), "data-action": u, className: "inline-flex items-center gap-1", children: [
      i === u && /* @__PURE__ */ s(oe, {}),
      e(`quick.${u}`)
    ] }, u)),
    l && /* @__PURE__ */ s("span", { role: "status", className: "ml-1", style: { color: l.kind === "ok" ? "var(--ok)" : "var(--danger)" }, children: l.text })
  ] });
}
const $t = "html-studio.collapsed";
function lt() {
  try {
    const e = JSON.parse(localStorage.getItem($t) || "{}");
    return e && typeof e == "object" ? e : {};
  } catch {
    return {};
  }
}
function Me(e, t = !0) {
  const [n, r] = g(() => {
    const o = lt()[e];
    return typeof o == "boolean" ? !o : t;
  }), i = W(
    (o) => {
      r(o);
      try {
        localStorage.setItem($t, JSON.stringify({ ...lt(), [e]: !o }));
      } catch {
      }
    },
    [e]
  );
  return [n, i];
}
function ct({ id: e, title: t, badge: n, actions: r, defaultOpen: i = !0, forceOpen: o = null, grow: l = !1, children: h }) {
  const [c, u] = Me(e, i);
  return V(() => {
    o !== null && o !== c && u(o);
  }, [o]), /* @__PURE__ */ a("section", { "data-grow": c && l ? "true" : "false", className: `flex flex-col min-h-0 ${c && l ? "flex-1" : "flex-none"}`, children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-1", children: [
      /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          onClick: () => u(!c),
          "aria-expanded": c,
          "aria-controls": `${e}-body`,
          className: "flex-1 flex items-center gap-2 py-2 px-1 -mx-1 rounded-md text-[13px] font-semibold text-text hover:bg-bg-hover cursor-pointer bg-transparent border-0 text-left",
          children: [
            /* @__PURE__ */ s(
              "span",
              {
                "aria-hidden": !0,
                className: "inline-flex items-center justify-center w-5 h-5 text-[14px] text-muted transition-transform",
                style: { transform: c ? "rotate(90deg)" : "none" },
                children: "▸"
              }
            ),
            t,
            n !== void 0 && /* @__PURE__ */ s("span", { className: "font-normal text-muted", children: n })
          ]
        }
      ),
      r && /* @__PURE__ */ s("div", { className: "flex items-center gap-1", children: r })
    ] }),
    c && /* @__PURE__ */ s("div", { id: `${e}-body`, className: `min-h-0 overflow-y-auto pl-1 pr-1 ${l ? "flex-1" : ""}`, children: h })
  ] });
}
function Pe({ src: e, stageWidth: t, stageHeight: n, lazy: r = !1, title: i, className: o = "", reloadKey: l = 0, fit: h = "width", interactive: c = !1, frameRef: u }) {
  const f = ee(null), [p, x] = g({ w: 0, h: 0 }), [k, D] = g(!r);
  V(() => {
    const b = f.current;
    if (!b) return;
    const C = new ResizeObserver((S) => {
      for (const y of S) x({ w: y.contentRect.width, h: y.contentRect.height });
    });
    return C.observe(b), () => C.disconnect();
  }, []), V(() => {
    if (!r || k) return;
    const b = f.current;
    if (!b) return;
    const C = new IntersectionObserver(
      (S) => {
        S.some((y) => y.isIntersecting) && D(!0);
      },
      { rootMargin: "200px" }
    );
    return C.observe(b), () => C.disconnect();
  }, [r, k]);
  const d = h === "contain" ? p.w > 0 && p.h > 0 ? Math.min(p.w / t, p.h / n) : 0 : p.w > 0 ? p.w / t : 0, I = k && d > 0 && /* @__PURE__ */ s(
    "iframe",
    {
      ref: u,
      src: e,
      title: i,
      sandbox: c ? "allow-scripts allow-same-origin" : "allow-same-origin",
      tabIndex: -1,
      className: `absolute top-0 left-0 border-0 ${c ? "" : "pointer-events-none"}`,
      style: { width: t, height: n, transform: `scale(${d})`, transformOrigin: "top left" }
    },
    `${l}:${c ? "i" : "s"}`
  );
  if (h === "contain") {
    const b = Math.floor(t * d), C = Math.floor(n * d);
    return (
      // Absolutely positioned so it can never be taller than the flex parent that
      // hands it its space (a percentage height would keep a stale value while
      // siblings grow and then overlap them).
      /* @__PURE__ */ s("div", { ref: f, className: "absolute inset-0 flex items-center justify-center", "data-testid": "slide-fit", children: d > 0 && /* @__PURE__ */ s("div", { className: `relative overflow-hidden ${o}`, style: { width: b, height: C, background: "#fff" }, "data-testid": "slide-stage", children: I }) })
    );
  }
  return /* @__PURE__ */ s("div", { ref: f, className: `relative overflow-hidden ${o}`, style: { aspectRatio: `${t} / ${n}`, background: "#fff" }, children: I });
}
function qn({ t: e, preview: t, current: n, onSelect: r, reloadKey: i, withNotes: o, notesLabel: l = "Has notes", arrange: h }) {
  const c = ee(null), u = ee(null), [f, p] = g(null), x = (y) => {
    u.current = y, p(y);
  }, [k, D] = g(null), [d, I] = g(null);
  V(() => {
    var w;
    const y = (w = c.current) == null ? void 0 : w.querySelector(`[data-index="${n}"]`);
    y == null || y.scrollIntoView({ block: "nearest" });
  }, [n]), V(() => {
    I(null);
  }, [n, t.slides]);
  const b = (y, w) => {
    if (!h || y === w || w < 0 || w >= t.slides.length) return;
    const A = t.slides.slice(), [K] = A.splice(y, 1);
    A.splice(w, 0, K), h.onReorder(A);
  }, C = (y) => {
    const w = u.current;
    w !== null && (b(w, y), x(null), D(null));
  }, S = !h || h.busy;
  return /* @__PURE__ */ a("div", { className: "flex flex-col gap-2", children: [
    h && /* @__PURE__ */ s(
      "button",
      {
        type: "button",
        onClick: () => h.onAdd(t.slides[n] ?? null),
        disabled: S,
        className: "w-full rounded-md py-1 text-[12px] cursor-pointer bg-transparent text-muted hover:text-text",
        style: { border: "1px dashed var(--border)" },
        "data-testid": "strip-add",
        children: e("strip.add")
      }
    ),
    /* @__PURE__ */ s("ol", { ref: c, className: "m-0 p-0 list-none grid gap-2", style: { gridTemplateColumns: "1fr" }, children: t.slides.map((y, w) => {
      const A = w === n, K = k === w && f !== null && f !== w;
      return /* @__PURE__ */ a(
        "li",
        {
          "data-index": w,
          draggable: !!h && !h.busy,
          onDragStart: (H) => {
            x(w), H.dataTransfer.effectAllowed = "move", H.dataTransfer.setData("text/plain", y);
          },
          onDragOver: (H) => {
            u.current !== null && (H.preventDefault(), H.dataTransfer.dropEffect = "move", k !== w && D(w));
          },
          onDragLeave: () => {
            k === w && D(null);
          },
          onDrop: (H) => {
            H.preventDefault(), C(w);
          },
          onDragEnd: () => {
            x(null), D(null);
          },
          className: "relative",
          style: {
            opacity: f === w ? 0.5 : 1,
            boxShadow: K ? f !== null && f < w ? "0 3px 0 0 var(--accent)" : "0 -3px 0 0 var(--accent)" : void 0,
            borderRadius: 6
          },
          children: [
            /* @__PURE__ */ a(
              "button",
              {
                type: "button",
                onClick: () => r(w),
                "aria-current": A ? "true" : void 0,
                title: y,
                className: "w-full text-left rounded-md p-1 cursor-pointer bg-transparent",
                style: {
                  border: `2px solid ${A ? "var(--accent)" : "var(--border)"}`
                },
                children: [
                  /* @__PURE__ */ s(
                    Pe,
                    {
                      src: `${t.baseUrl}/slide/${w}`,
                      stageWidth: t.stage.width,
                      stageHeight: t.stage.height,
                      lazy: !0,
                      title: y,
                      reloadKey: i,
                      className: "rounded-sm"
                    }
                  ),
                  /* @__PURE__ */ a("div", { className: "flex items-center gap-2 mt-1 text-[11px] text-muted", children: [
                    /* @__PURE__ */ s("span", { className: "font-medium", style: { color: A ? "var(--accent)" : void 0 }, children: w + 1 }),
                    /* @__PURE__ */ s("span", { className: "truncate", children: y }),
                    (o == null ? void 0 : o.has(y)) && /* @__PURE__ */ s("span", { className: "ml-auto flex-none", title: l, "aria-label": l, "data-testid": "strip-note", style: { color: "var(--accent)" }, children: "≡" })
                  ] })
                ]
              }
            ),
            h && A && /* @__PURE__ */ a("div", { className: "absolute", style: { right: 6, top: 6 }, children: [
              /* @__PURE__ */ s(
                O,
                {
                  onClick: () => I(d === w ? null : w),
                  "aria-haspopup": "menu",
                  "aria-expanded": d === w,
                  "aria-label": e("strip.menu"),
                  title: e("strip.menu"),
                  disabled: h.busy,
                  style: { background: "var(--bg)", padding: "0 6px" },
                  children: "⋯"
                }
              ),
              d === w && /* @__PURE__ */ s("div", { role: "menu", className: "absolute right-0 mt-1 rounded-md border border-border flex flex-col p-1 text-[12px]", style: { background: "var(--bg)", minWidth: 140, zIndex: 20, boxShadow: "0 4px 14px rgba(0,0,0,.18)" }, children: [
                ["strip.move_up", () => b(w, w - 1), w === 0],
                ["strip.move_down", () => b(w, w + 1), w >= t.slides.length - 1],
                ["strip.duplicate", () => h.onDuplicate(y), !1],
                ["strip.save_layout", () => h.onSaveLayout(y), !1],
                ["strip.archive", () => h.onArchive(y), t.slides.length <= 1]
              ].map(([H, v, L]) => /* @__PURE__ */ s(
                "button",
                {
                  type: "button",
                  role: "menuitem",
                  disabled: L || h.busy,
                  onClick: () => {
                    I(null), v();
                  },
                  className: "text-left px-2 py-1 rounded bg-transparent border-0 cursor-pointer hover:text-text",
                  style: { color: L ? "var(--muted)" : H === "strip.archive" ? "var(--danger)" : "var(--text)", opacity: L ? 0.6 : 1 },
                  children: e(H)
                },
                H
              )) })
            ] })
          ]
        },
        y
      );
    }) })
  ] });
}
function jn({ t: e, client: t, preview: n, mode: r, after: i, saveSlide: o, deckPath: l, busy: h, onPick: c, onClose: u }) {
  const [f, p] = g(null), [x, k] = g(null), [D, d] = g(""), [I, b] = g(!1), [C, S] = g(null), y = ee(null), w = () => t.layouts().then((m) => p(m.items)).catch((m) => k(m instanceof te ? m.code : "request_failed"));
  V(() => {
    w();
  }, []), V(() => {
    var m;
    r === "save" && ((m = y.current) == null || m.focus());
  }, [r]);
  const A = async () => {
    if (!(!o || !D.trim())) {
      b(!0), k(null);
      try {
        const m = await t.layoutSave(l, o, D.trim());
        S(m.name), d(""), await w();
      } catch (m) {
        k(m instanceof te ? m.code : "request_failed");
      } finally {
        b(!1);
      }
    }
  }, K = async (m) => {
    k(null);
    try {
      await t.layoutDelete(m), await w();
    } catch (R) {
      k(R instanceof te ? R.code : "request_failed");
    }
  }, H = (m) => m.builtin ? e(`layout.${m.id}`) : m.name ?? m.id, v = (f == null ? void 0 : f.filter((m) => m.builtin)) ?? [], L = (f == null ? void 0 : f.filter((m) => !m.builtin)) ?? [], N = (m) => /* @__PURE__ */ s("div", { className: "grid gap-3", style: { gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }, children: m.map((R) => /* @__PURE__ */ a("div", { className: "flex flex-col gap-1", "data-testid": "layout-card", "data-layout": R.id, children: [
    /* @__PURE__ */ s(
      "button",
      {
        type: "button",
        disabled: h || r === "save",
        onClick: () => c(R.id, i),
        "aria-label": e("layout.insert", { name: H(R) }),
        className: "rounded-md p-1 bg-transparent cursor-pointer text-left",
        style: { border: "2px solid var(--border)" },
        children: /* @__PURE__ */ s(Pe, { src: `${n.baseUrl}/layout/${R.id}`, stageWidth: n.stage.width, stageHeight: n.stage.height, title: H(R), className: "rounded-sm" })
      }
    ),
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 text-[12px]", children: [
      /* @__PURE__ */ s("span", { className: "truncate", children: H(R) }),
      !R.builtin && /* @__PURE__ */ s(O, { danger: !0, className: "ml-auto", onClick: () => void K(R.id), disabled: h, "aria-label": e("layout.delete", { name: H(R) }), children: e("layout.delete_short") })
    ] })
  ] }, R.id)) });
  return /* @__PURE__ */ s("div", { className: "fixed inset-0", style: { zIndex: 900, background: "rgba(0,0,0,.45)", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center" }, onClick: u, children: /* @__PURE__ */ a(
    "div",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": e(r === "save" ? "layout.save_title" : "layout.title"),
      className: "rounded-lg border border-border",
      style: { display: "flex", flexDirection: "column", flex: "0 0 auto", background: "var(--bg)", width: "min(920px, 92vw)", height: "auto", maxHeight: "86vh", boxShadow: "0 12px 40px rgba(0,0,0,.3)" },
      onClick: (m) => m.stopPropagation(),
      children: [
        /* @__PURE__ */ a("div", { className: "flex-none px-4 py-3 border-b border-border", style: { display: "flex", flexDirection: "row", alignItems: "center", gap: 12, flex: "0 0 auto" }, children: [
          /* @__PURE__ */ a("div", { className: "flex flex-col", children: [
            /* @__PURE__ */ s("span", { className: "font-semibold text-[14px]", children: e(r === "save" ? "layout.save_title" : "layout.title") }),
            /* @__PURE__ */ s("span", { className: "text-[12px] text-muted", children: e(r === "save" ? "layout.save_hint" : "layout.hint") })
          ] }),
          /* @__PURE__ */ s("span", { className: "flex-1" }),
          h && /* @__PURE__ */ s(oe, {}),
          /* @__PURE__ */ s(O, { onClick: u, children: e("layout.close") })
        ] }),
        /* @__PURE__ */ a("div", { className: "px-4 py-3 overflow-auto flex-1 min-h-0", style: { display: "flex", flexDirection: "column", gap: 16, flex: "0 1 auto" }, children: [
          x && /* @__PURE__ */ s("p", { className: "m-0 text-[12px]", role: "alert", style: { color: "var(--danger)" }, children: e("error.generic", { code: x }) }),
          r === "save" && o && /* @__PURE__ */ a("div", { className: "flex gap-4 items-start", children: [
            /* @__PURE__ */ s("div", { style: { width: 260, flex: "none" }, children: /* @__PURE__ */ s(Pe, { src: `${n.baseUrl}/slide/${n.slides.indexOf(o)}`, stageWidth: n.stage.width, stageHeight: n.stage.height, title: o, className: "rounded-sm border border-border" }) }),
            /* @__PURE__ */ a(
              "form",
              {
                className: "flex flex-col gap-2 flex-1",
                onSubmit: (m) => {
                  m.preventDefault(), A();
                },
                children: [
                  /* @__PURE__ */ s("label", { className: "text-[12px] text-muted", htmlFor: "layout-name", children: e("layout.name_label") }),
                  /* @__PURE__ */ s(
                    "input",
                    {
                      id: "layout-name",
                      ref: y,
                      value: D,
                      onChange: (m) => d(m.target.value),
                      maxLength: 60,
                      className: "rounded-md border border-border px-2 py-1 text-[13px]",
                      style: { background: "var(--bg)", color: "var(--text)" },
                      placeholder: e("layout.name_placeholder")
                    }
                  ),
                  /* @__PURE__ */ a("div", { className: "flex items-center gap-2", children: [
                    /* @__PURE__ */ s(O, { type: "submit", active: !0, disabled: I || !D.trim(), children: e("layout.save") }),
                    I && /* @__PURE__ */ s(oe, {}),
                    C && /* @__PURE__ */ s("span", { className: "text-[12px]", role: "status", style: { color: "var(--ok)" }, children: e("layout.saved", { name: C }) })
                  ] }),
                  /* @__PURE__ */ s("p", { className: "m-0 text-[11px] text-muted", children: e("layout.save_note") })
                ]
              }
            )
          ] }),
          f === null && !x ? /* @__PURE__ */ a("p", { className: "m-0 text-[12px] text-muted inline-flex items-center gap-2", children: [
            /* @__PURE__ */ s(oe, {}),
            " ",
            e("viewer.loading")
          ] }) : /* @__PURE__ */ a(we, { children: [
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ s("div", { className: "text-[12px] font-medium mb-2", children: e("layout.builtin") }),
              N(v)
            ] }),
            /* @__PURE__ */ a("div", { children: [
              /* @__PURE__ */ s("div", { className: "text-[12px] font-medium mb-2", children: e("layout.mine") }),
              L.length ? N(L) : /* @__PURE__ */ s("p", { className: "m-0 text-[12px] text-muted", children: e("layout.mine_empty") })
            ] })
          ] })
        ] })
      ]
    }
  ) });
}
const Rt = "hs.newDeck";
function Bn() {
  try {
    return JSON.parse(localStorage.getItem(Rt) || "{}");
  } catch {
    return {};
  }
}
function Hn(e) {
  return e.replace(/[^\p{L}\p{N}_\- ]/gu, "").trim().toLowerCase().replace(/[\s_]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "deck";
}
function zn({ t: e, client: t, roots: n, decks: r, onCreated: i, onClose: o }) {
  var Y;
  const l = ve(Bn, []), [h, c] = g(""), [u, f] = g(l.presenter ?? ""), [p, x] = g(""), [k, D] = g(""), [d, I] = g(""), [b, C] = g(l.themeKind ?? "default"), [S, y] = g(l.accent ?? "#6d5efc"), [w, A] = g(l.bg ?? "#ffffff"), [K, H] = g(l.fg ?? "#1f2430"), [v, L] = g(l.font ?? ""), [N, m] = g(((Y = r[0]) == null ? void 0 : Y.path) ?? ""), [R, T] = g(n.includes(l.root ?? "") ? l.root : n[0] ?? ""), [_, q] = g(""), [E, F] = g(!1), [M, z] = g(l.askOutline ?? !0), [Z, X] = g(!1), [P, J] = g(null);
  V(() => {
    E || q(Hn(h));
  }, [h, E]);
  const fe = r.filter(($) => $.hasDesignMd || $.hasStudioJson), ie = h.trim() && _.trim() && R && !Z && (b !== "copy" || N), re = async () => {
    if (!ie) return;
    X(!0), J(null);
    const $ = b === "design" ? { kind: "design", accent: S, bg: w, fg: K, font: v.trim() || void 0 } : b === "copy" ? { kind: "copy", from: N } : { kind: "default" }, U = { root: R, folder: _.trim(), title: h.trim(), presenter: u.trim(), purpose: p.trim(), audience: k.trim(), sources: d.trim(), theme: $ };
    try {
      const ne = await t.deckNew(U);
      try {
        localStorage.setItem(Rt, JSON.stringify({ presenter: u.trim(), root: R, themeKind: b, accent: S, bg: w, fg: K, font: v.trim(), askOutline: M }));
      } catch {
      }
      i(ne.deck, M, U);
    } catch (ne) {
      J(ne instanceof te ? ne.code : "request_failed"), X(!1);
    }
  }, pe = "rounded-md border border-border px-2 py-1 text-[13px] w-full", ue = { background: "var(--bg)", color: "var(--text)" }, he = ($, U, ne, le) => /* @__PURE__ */ a("div", { className: "flex flex-col gap-1", children: [
    /* @__PURE__ */ s("label", { htmlFor: $, className: "text-[12px] text-muted", children: U }),
    ne,
    le && /* @__PURE__ */ s("span", { className: "text-[11px] text-muted", children: le })
  ] }), j = ($, U) => /* @__PURE__ */ a("fieldset", { className: "m-0 p-0 border-0 flex flex-col gap-2", children: [
    /* @__PURE__ */ s("legend", { className: "text-[12px] font-semibold mb-1 p-0", children: $ }),
    U
  ] }), B = ($, U, ne, le) => /* @__PURE__ */ a("label", { htmlFor: $, className: "flex items-center gap-2 text-[12px]", children: [
    /* @__PURE__ */ s("input", { id: $, type: "color", value: ne, onChange: (ge) => le(ge.target.value), "aria-label": U, style: { width: 28, height: 22, padding: 0, border: "1px solid var(--border)", background: "transparent" } }),
    U,
    " ",
    /* @__PURE__ */ s("span", { className: "text-muted", children: ne })
  ] });
  return /* @__PURE__ */ s("div", { className: "fixed inset-0", style: { zIndex: 900, background: "rgba(0,0,0,.45)", display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center" }, onClick: o, children: /* @__PURE__ */ a(
    "form",
    {
      role: "dialog",
      "aria-modal": "true",
      "aria-label": e("newdeck.title"),
      className: "rounded-lg border border-border",
      style: { display: "flex", flexDirection: "column", flex: "0 0 auto", background: "var(--bg)", width: "min(720px, 92vw)", maxHeight: "88vh", boxShadow: "0 12px 40px rgba(0,0,0,.3)" },
      onClick: ($) => $.stopPropagation(),
      onSubmit: ($) => {
        $.preventDefault(), re();
      },
      children: [
        /* @__PURE__ */ a("div", { className: "flex-none px-4 py-3 border-b border-border", style: { display: "flex", flexDirection: "row", alignItems: "center", gap: 12 }, children: [
          /* @__PURE__ */ a("div", { className: "flex flex-col", children: [
            /* @__PURE__ */ s("span", { className: "font-semibold text-[14px]", children: e("newdeck.title") }),
            /* @__PURE__ */ s("span", { className: "text-[12px] text-muted", children: e("newdeck.hint") })
          ] }),
          /* @__PURE__ */ s("span", { className: "flex-1" }),
          /* @__PURE__ */ s(O, { type: "button", onClick: o, disabled: Z, children: e("layout.close") })
        ] }),
        /* @__PURE__ */ a("div", { className: "px-4 py-3 overflow-auto", style: { display: "flex", flexDirection: "column", gap: 18, flex: "0 1 auto" }, children: [
          j(
            e("newdeck.group_deck"),
            /* @__PURE__ */ a(we, { children: [
              he("nd-title", e("newdeck.f_title"), /* @__PURE__ */ s("input", { id: "nd-title", className: pe, style: ue, value: h, onChange: ($) => c($.target.value), required: !0, autoFocus: !0, maxLength: 200 })),
              he("nd-presenter", e("newdeck.f_presenter"), /* @__PURE__ */ s("input", { id: "nd-presenter", className: pe, style: ue, value: u, onChange: ($) => f($.target.value), maxLength: 120 })),
              he("nd-purpose", e("newdeck.f_purpose"), /* @__PURE__ */ s("textarea", { id: "nd-purpose", className: pe, style: { ...ue, minHeight: 48 }, value: p, onChange: ($) => x($.target.value), maxLength: 4e3 })),
              he("nd-audience", e("newdeck.f_audience"), /* @__PURE__ */ s("input", { id: "nd-audience", className: pe, style: ue, value: k, onChange: ($) => D($.target.value), maxLength: 400 })),
              he("nd-sources", e("newdeck.f_sources"), /* @__PURE__ */ s("textarea", { id: "nd-sources", className: pe, style: { ...ue, minHeight: 64 }, value: d, onChange: ($) => I($.target.value), maxLength: 4e3 }), e("newdeck.f_sources_hint"))
            ] })
          ),
          j(
            e("newdeck.group_theme"),
            /* @__PURE__ */ a(we, { children: [
              /* @__PURE__ */ s("div", { className: "flex flex-wrap gap-3 text-[12px]", role: "radiogroup", "aria-label": e("newdeck.group_theme"), children: ["default", "design", "copy"].map(($) => /* @__PURE__ */ a("label", { className: "inline-flex items-center gap-1", children: [
                /* @__PURE__ */ s("input", { type: "radio", name: "theme", value: $, checked: b === $, onChange: () => C($), disabled: $ === "copy" && !fe.length }),
                e(`newdeck.theme_${$}`)
              ] }, $)) }),
              b === "design" && /* @__PURE__ */ a("div", { className: "flex flex-wrap gap-4 items-center", children: [
                B("nd-accent", e("newdeck.c_accent"), S, y),
                B("nd-bg", e("newdeck.c_bg"), w, A),
                B("nd-fg", e("newdeck.c_fg"), K, H),
                /* @__PURE__ */ a("label", { htmlFor: "nd-font", className: "flex items-center gap-2 text-[12px]", children: [
                  e("newdeck.c_font"),
                  /* @__PURE__ */ s("input", { id: "nd-font", className: "rounded-md border border-border px-2 py-1 text-[12px]", style: { ...ue, width: 160 }, value: v, onChange: ($) => L($.target.value), placeholder: "Pretendard", maxLength: 80 })
                ] })
              ] }),
              b === "copy" && /* @__PURE__ */ s("select", { className: pe, style: ue, value: N, onChange: ($) => m($.target.value), "aria-label": e("newdeck.theme_copy_from"), children: fe.map(($) => /* @__PURE__ */ s("option", { value: $.path, children: $.name }, $.path)) })
            ] })
          ),
          j(
            e("newdeck.group_where"),
            /* @__PURE__ */ a("div", { className: "flex gap-3 flex-wrap", children: [
              /* @__PURE__ */ a("div", { className: "flex flex-col gap-1", style: { flex: "1 1 260px" }, children: [
                /* @__PURE__ */ s("label", { htmlFor: "nd-root", className: "text-[12px] text-muted", children: e("newdeck.f_root") }),
                /* @__PURE__ */ s("select", { id: "nd-root", className: pe, style: ue, value: R, onChange: ($) => T($.target.value), children: n.map(($) => /* @__PURE__ */ s("option", { value: $, children: $.replace(/^\/Users\/[^/]+|^\/home\/[^/]+/, "~") }, $)) })
              ] }),
              /* @__PURE__ */ a("div", { className: "flex flex-col gap-1", style: { flex: "1 1 200px" }, children: [
                /* @__PURE__ */ s("label", { htmlFor: "nd-folder", className: "text-[12px] text-muted", children: e("newdeck.f_folder") }),
                /* @__PURE__ */ s(
                  "input",
                  {
                    id: "nd-folder",
                    className: pe,
                    style: ue,
                    value: _,
                    onChange: ($) => {
                      F(!0), q($.target.value);
                    },
                    maxLength: 80
                  }
                )
              ] })
            ] })
          ),
          /* @__PURE__ */ a("label", { className: "inline-flex items-center gap-2 text-[12px]", children: [
            /* @__PURE__ */ s("input", { type: "checkbox", checked: M, onChange: ($) => z($.target.checked) }),
            e("newdeck.ask_outline")
          ] }),
          P && /* @__PURE__ */ s("p", { className: "m-0 text-[12px]", role: "alert", style: { color: "var(--danger)" }, children: e(`newdeck.err_${P}`) === `newdeck.err_${P}` ? e("error.generic", { code: P }) : e(`newdeck.err_${P}`) })
        ] }),
        /* @__PURE__ */ a("div", { className: "flex-none px-4 py-3 border-t border-border", style: { display: "flex", flexDirection: "row", alignItems: "center", gap: 8 }, children: [
          /* @__PURE__ */ s("span", { className: "flex-1" }),
          Z && /* @__PURE__ */ s(oe, {}),
          /* @__PURE__ */ s(O, { type: "submit", active: !0, disabled: !ie, children: e("newdeck.create") })
        ] })
      ]
    }
  ) });
}
const Un = ["colors", "font", "typography", "spacing", "rounded"];
function dt(e) {
  const t = /^(-?\d+(?:\.\d+)?)(px|rem|em|%|vw|vh)?$/.exec(e.trim());
  return t ? { n: Number(t[1]), unit: t[2] ?? "" } : null;
}
function Wn({ t: e, client: t, deckPath: n, design: r, onWriteTokens: i, tokensBusy: o = !1, onPreview: l, onApplied: h, onClose: c }) {
  const [u, f] = g(null), [p, x] = g({}), [k, D] = g(null), [d, I] = g(!1), [b, C] = g(!1), S = ee(null), y = () => t.tweakInfo(n).then((m) => {
    f(m), D(null);
  }).catch((m) => D(m instanceof te ? m.code : "request_failed"));
  V(() => {
    y();
  }, [n]);
  const w = (m) => {
    S.current && clearTimeout(S.current), S.current = setTimeout(() => {
      t.tweakPreview(n, m).then(() => l()).catch((R) => D(R instanceof te ? R.code : "request_failed"));
    }, 120);
  }, A = (m, R) => {
    C(!1);
    const T = { ...p };
    R.trim() === m.value.trim() ? delete T[m.var] : T[m.var] = R, x(T), w(T);
  }, K = () => {
    S.current && clearTimeout(S.current), x({}), C(!1), w({});
  }, H = async () => {
    S.current && (clearTimeout(S.current), S.current = null), I(!0), D(null);
    try {
      const m = await t.tweakApply(n, p);
      x({}), C(!0), h(m.rebuild), await y();
    } catch (m) {
      D(m instanceof te ? m.code : "request_failed");
    } finally {
      I(!1);
    }
  };
  V(
    () => () => {
      S.current && clearTimeout(S.current), t.tweakPreview(n, {}).then(() => l()).catch(() => {
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n]
  );
  const v = ve(() => {
    var R;
    const m = {};
    for (const T of (u == null ? void 0 : u.items) ?? []) (m[R = T.group] || (m[R] = [])).push(T);
    return Un.filter((T) => {
      var _;
      return (_ = m[T]) == null ? void 0 : _.length;
    }).map((T) => [T, m[T]]);
  }, [u]), L = Object.keys(p).length, N = (m) => {
    const R = p[m.var] ?? m.value, T = m.var in p;
    if (m.kind === "color") {
      const _ = /^#[0-9a-f]{6}$/i.test(R) ? R : "#000000";
      return /* @__PURE__ */ s("input", { type: "color", value: _, onChange: (q) => A(m, q.target.value), "aria-label": m.name, style: { width: 34, height: 24, padding: 0, border: `1px solid ${T ? "var(--accent)" : "var(--border)"}`, background: "transparent" } });
    }
    if (m.kind === "length") {
      const _ = dt(m.value), q = dt(R) ?? _;
      if (_ && q) {
        const E = Math.max(Math.abs(_.n) * 2, _.n === 0 ? 100 : 1), F = _.unit === "rem" || _.unit === "em" ? 0.05 : 1;
        return /* @__PURE__ */ a("span", { className: "inline-flex items-center gap-2", children: [
          /* @__PURE__ */ s("input", { type: "range", min: 0, max: E, step: F, value: q.n, onChange: (M) => A(m, `${M.target.value}${_.unit}`), "aria-label": m.name, style: { width: 110 } }),
          /* @__PURE__ */ s(
            "input",
            {
              type: "number",
              step: F,
              value: q.n,
              onChange: (M) => A(m, `${M.target.value}${_.unit}`),
              "aria-label": `${m.name} value`,
              className: "rounded border border-border px-1 text-[12px]",
              style: { width: 64, background: "var(--bg)", color: "var(--text)" }
            }
          ),
          /* @__PURE__ */ s("span", { className: "text-muted text-[11px]", children: _.unit })
        ] });
      }
    }
    return /* @__PURE__ */ s("input", { value: R, onChange: (_) => A(m, _.target.value), "aria-label": m.name, className: "rounded border border-border px-1 text-[12px]", style: { width: 150, background: "var(--bg)", color: "var(--text)" } });
  };
  return /* @__PURE__ */ a("div", { className: "flex flex-col min-h-0 h-full text-[12px]", "data-testid": "tweak-panel", style: { borderLeft: "1px solid var(--border)", paddingLeft: 12 }, children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 mb-2 flex-none", children: [
      /* @__PURE__ */ s("span", { className: "font-semibold text-[13px]", children: e("tweak.title") }),
      /* @__PURE__ */ s("span", { className: "flex-1" }),
      /* @__PURE__ */ s(O, { onClick: c, children: e("layout.close") })
    ] }),
    /* @__PURE__ */ s("p", { className: "m-0 mb-2 text-muted flex-none", children: u != null && u.hasDesign ? e("tweak.hint_design") : e("tweak.hint_default") }),
    (u == null ? void 0 : u.hasDesign) && u.layered && /* @__PURE__ */ s("p", { className: "m-0 mb-2 text-muted flex-none", children: e("tweak.hint_layered", { css: u.css ?? "" }) }),
    (u == null ? void 0 : u.hasDesign) && r && !r.empty && (!r.tokensExists || r.tokensStale || u.css !== "tokens.css" && !u.layered) && /* @__PURE__ */ a("div", { className: "mb-2 flex-none flex items-center gap-2 flex-wrap rounded-md border px-2 py-1", style: { borderColor: "var(--warn)" }, children: [
      /* @__PURE__ */ s("span", { style: { color: "var(--warn)" }, children: r.tokensExists ? r.tokensStale ? e("theme.tokens.stale") : e("tweak.hint_no_tokens") : e("theme.tokens.missing") }),
      i && /* @__PURE__ */ a(O, { onClick: i, disabled: o || d, className: "inline-flex items-center gap-1", title: e("theme.tokens.hint"), children: [
        o && /* @__PURE__ */ s(oe, {}),
        r.tokensExists ? e("theme.tokens.update") : e("theme.tokens.write")
      ] })
    ] }),
    k && /* @__PURE__ */ s("p", { className: "m-0 mb-2", role: "alert", style: { color: "var(--danger)" }, children: e("error.generic", { code: k }) }),
    /* @__PURE__ */ a("div", { className: "flex-1 min-h-0 overflow-auto flex flex-col gap-3 pr-1", children: [
      !u && !k && /* @__PURE__ */ a("span", { className: "inline-flex items-center gap-2 text-muted", children: [
        /* @__PURE__ */ s(oe, {}),
        " ",
        e("viewer.loading")
      ] }),
      v.map(([m, R]) => /* @__PURE__ */ a("div", { children: [
        /* @__PURE__ */ s("div", { className: "font-medium mb-1", children: e(`tweak.group_${m}`) }),
        /* @__PURE__ */ s("div", { className: "flex flex-col gap-1", children: R.map((T) => {
          const _ = T.var in p;
          return /* @__PURE__ */ a("div", { className: "flex items-center gap-2", "data-testid": "tweak-item", "data-var": T.var, "data-changed": _ ? "true" : void 0, children: [
            /* @__PURE__ */ a("span", { className: "truncate", style: { width: 120, color: _ ? "var(--accent)" : void 0 }, title: T.var, children: [
              _ ? "● " : "",
              T.name
            ] }),
            N(T),
            _ && /* @__PURE__ */ s(O, { onClick: () => A(T, T.value), "aria-label": e("tweak.revert_one", { name: T.name }), style: { padding: "0 6px" }, children: "↺" })
          ] }, T.var);
        }) })
      ] }, m))
    ] }),
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 mt-2 flex-none flex-wrap", children: [
      /* @__PURE__ */ s(O, { onClick: () => void H(), active: !0, disabled: !L || d, children: e("tweak.apply") }),
      /* @__PURE__ */ s(O, { onClick: K, disabled: !L || d, children: e("tweak.revert_all") }),
      d && /* @__PURE__ */ s(oe, {}),
      /* @__PURE__ */ s("span", { className: "text-muted", role: "status", children: d ? e("tweak.applying") : b ? e("tweak.applied") : L ? e("tweak.dirty", { n: L }) : "" })
    ] }),
    /* @__PURE__ */ s("p", { className: "m-0 mt-1 text-[11px] text-muted flex-none", children: e("tweak.note") })
  ] });
}
function ut({ t: e, preview: t, current: n, onChange: r, reloadKey: i, selectMode: o = !1, frameRef: l }) {
  const h = t.slides.length, c = () => r(Math.max(0, n - 1)), u = () => r(Math.min(h - 1, n + 1));
  return V(() => {
    const f = (p) => {
      const x = p.target;
      x && ["INPUT", "TEXTAREA", "SELECT"].includes(x.tagName) || (p.key === "ArrowLeft" || p.key === "PageUp" ? (p.preventDefault(), c()) : p.key === "ArrowRight" || p.key === "PageDown" ? (p.preventDefault(), u()) : p.key === "Home" ? r(0) : p.key === "End" && r(h - 1));
    };
    return window.addEventListener("keydown", f), () => window.removeEventListener("keydown", f);
  }, [n, h]), h === 0 ? /* @__PURE__ */ s("p", { className: "text-sm text-muted", children: e("deck.summary.no_slides") }) : /* @__PURE__ */ a("div", { className: "flex flex-col gap-2 flex-1", style: { minHeight: 170 }, children: [
    /* @__PURE__ */ a("div", { className: "flex items-center gap-2 text-[12px] text-muted flex-none", children: [
      /* @__PURE__ */ s(O, { onClick: c, disabled: n === 0, "aria-label": e("viewer.prev"), children: "◂" }),
      /* @__PURE__ */ a("span", { className: "tabular-nums", "aria-live": "polite", children: [
        n + 1,
        " / ",
        h
      ] }),
      /* @__PURE__ */ s(O, { onClick: u, disabled: n >= h - 1, "aria-label": e("viewer.next"), children: "▸" }),
      /* @__PURE__ */ s("span", { className: "truncate ml-2", title: t.slides[n], children: t.slides[n] }),
      /* @__PURE__ */ s("span", { className: "ml-auto", children: t.css ? t.css === "tokens.css" ? e("viewer.tokens_theme") : t.css : e("viewer.default_theme") })
    ] }),
    /* @__PURE__ */ s("div", { className: "flex-1 min-h-0 relative", children: /* @__PURE__ */ s(
      Pe,
      {
        src: `${t.baseUrl}/slide/${n}${o ? "?hs=select" : ""}`,
        stageWidth: t.stage.width,
        stageHeight: t.stage.height,
        title: t.slides[n],
        reloadKey: i,
        fit: "contain",
        interactive: o,
        frameRef: l,
        className: "rounded-md border border-border"
      }
    ) })
  ] });
}
const ht = ["primary", "secondary", "accent", "canvas-soft", "canvas", "surface", "ink", "hairline"];
function Kn({ t: e, info: t, onOpenTheme: n }) {
  const r = t.design;
  if (!t.present || !r || t.empty) return null;
  const i = Object.keys(r.colors), o = [...ht.filter((c) => c in r.colors), ...i.filter((c) => !ht.includes(c))].slice(0, 8), l = i.length - o.length, h = t.tokensExists ? t.tokensStale ? "stale" : "fresh" : "missing";
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      onClick: n,
      className: "mb-2 flex-none flex items-center gap-2 flex-wrap text-[12px] text-muted bg-transparent border-0 p-0 cursor-pointer hover:text-text text-left",
      "data-testid": "theme-row",
      "data-tokens": h,
      title: e("theme.row_hint"),
      children: [
        /* @__PURE__ */ s("span", { className: "font-medium text-text", children: r.name || "DESIGN.md" }),
        /* @__PURE__ */ a("span", { className: "inline-flex items-center gap-1", "aria-label": e("theme.colors"), children: [
          o.map((c) => /* @__PURE__ */ s(
            "span",
            {
              title: `${c} ${r.colors[c]}`,
              "data-testid": "theme-swatch",
              "data-name": c,
              className: "inline-block rounded-sm border border-border",
              style: { width: 14, height: 14, background: r.colors[c] }
            },
            c
          )),
          l > 0 && /* @__PURE__ */ a("span", { children: [
            "+",
            l
          ] })
        ] }),
        r.font.family && /* @__PURE__ */ s("span", { className: "truncate", children: r.font.family }),
        h !== "fresh" && /* @__PURE__ */ a("span", { className: "inline-flex items-center gap-1", style: { color: "var(--warn)" }, children: [
          /* @__PURE__ */ s("span", { "aria-hidden": !0, className: "inline-block rounded-full", style: { width: 6, height: 6, background: "var(--warn)" } }),
          e(h === "missing" ? "theme.tokens.missing" : "theme.tokens.stale")
        ] })
      ]
    }
  );
}
function Gn(e) {
  const [t, n] = g("connecting"), [r, i] = g(null), [o, l] = g([]), [h, c] = g([]), [u, f] = g(!1), [p, x] = g(null), [k, D] = g(null), [d, I] = g(null), [b, C] = g(null), [S, y] = g(null), w = h.find((L) => L.id === d) ?? null, A = W(async () => {
    f(!0), x(null);
    try {
      const L = await e.decks();
      l(L.roots), c(L.decks);
    } catch (L) {
      x(L instanceof te ? L.code : "request_failed");
    } finally {
      f(!1);
    }
  }, [e]);
  V(() => {
    let L = !0, N = null, m = 0;
    const R = async () => {
      if (L)
        try {
          const _ = await e.status();
          if (!L) return;
          i(_), n("connected"), await A();
        } catch {
          if (!L) return;
          n(m === 0 ? "connecting" : "error"), m += 1, N = setTimeout(R, Math.min(1e3 * m, 5e3));
        }
    };
    R();
    const T = () => {
      N && (clearTimeout(N), N = null, R());
    };
    return window.addEventListener("focus", T), () => {
      L = !1, N && clearTimeout(N), window.removeEventListener("focus", T);
    };
  }, [e, A]), V(() => {
    if (t !== "connected") return;
    const L = setInterval(() => {
      document.visibilityState === "visible" && e.decks().then((N) => {
        l(N.roots), c((m) => JSON.stringify(m.map((R) => [R.id, R.slideCount, R.modifiedAt])) === JSON.stringify(N.decks.map((R) => [R.id, R.slideCount, R.modifiedAt])) ? m : N.decks);
      }).catch(() => {
      });
    }, 1e4);
    return () => clearInterval(L);
  }, [e, t]);
  const K = W(
    async (L) => {
      x(null), D(null), f(!0);
      try {
        if (L) {
          const N = await e.addRoot(L);
          l(N.roots);
        } else {
          const N = await e.pickStart();
          let m = N;
          for (; m.state === "pending"; )
            await new Promise((R) => setTimeout(R, 700)), m = await e.pickStatus(N.id);
          if (m.state === "cancelled") return;
          if (m.state === "error") throw new te(m.error ?? "folder_chooser_failed", m.detail);
          l(m.roots ?? []);
        }
      } catch (N) {
        x(N instanceof te ? N.code : "request_failed"), D(N instanceof te ? N.message : String(N));
        return;
      } finally {
        f(!1);
      }
      await A();
    },
    [e, A]
  ), H = W(
    async (L) => {
      x(null), f(!0);
      try {
        const N = await e.removeRoot(L);
        l(N.roots), c((m) => m.filter((R) => R.root !== L)), w && w.root === L && I(null);
      } catch (N) {
        x(N instanceof te ? N.code : "request_failed");
        return;
      } finally {
        f(!1);
      }
      await A();
    },
    [e, A, w]
  );
  return {
    conn: t,
    status: r,
    roots: o,
    decks: h,
    setDecks: c,
    loading: u,
    error: p,
    errorDetail: k,
    selectedId: d,
    selected: w,
    decksForce: b,
    slidesForce: S,
    refresh: A,
    addRoot: K,
    removeRoot: H,
    selectDeck: (L) => {
      I(L.id), C(!1), y(!0), setTimeout(() => {
        C(null), y(null);
      }, 0);
    }
  };
}
function Yn(e) {
  const [t, n] = Me("notes", !1), [r, i] = g(null), [o, l] = g(0);
  V(() => {
    i(null);
  }, [e]);
  const h = ve(() => new Set((r == null ? void 0 : r.withNotes) ?? []), [r]), c = W(() => {
    i(null), l((f) => f + 1);
  }, []), u = W(() => l((f) => f + 1), []);
  return { notesOpen: t, setNotesOpen: n, notesIndex: r, setNotesIndex: i, notesRefresh: o, withNotes: h, invalidate: c, bump: u };
}
function Vn({ client: e, selected: t, setDecks: n, onExternalChange: r }) {
  const [i, o] = g(null), [l, h] = g(null), [c, u] = g(0), [f, p] = g(0), x = W(() => p((y) => y + 1), []), [k, D] = g("slides"), [d, I] = g(0), b = ee(/* @__PURE__ */ new Map()), C = ee(null);
  V(() => {
    if (!t) {
      o(null);
      return;
    }
    let y = !0;
    const w = t.path;
    return o(null), h(null), u(0), e.previewStart(w).then((A) => y && o(A)).catch((A) => y && h(A instanceof te ? A.code : "request_failed")), () => {
      y = !1, e.previewStop(w).catch(() => {
      });
    };
  }, [e, t == null ? void 0 : t.path]), V(() => {
    const y = (w) => {
      var K;
      const A = w.data;
      !A || A.type !== "hs-slide" || typeof A.index != "number" || w.source === ((K = C.current) == null ? void 0 : K.contentWindow) && u(A.index);
    };
    return window.addEventListener("message", y), () => window.removeEventListener("message", y);
  }, []), V(() => {
    D("slides");
  }, [t == null ? void 0 : t.path]);
  const S = W(async () => {
    if (!(!t || !i))
      try {
        const y = await e.previewStart(t.path), w = y.slides.length !== i.slides.length || y.slides.some((K, H) => K !== i.slides[H]), A = y.modifiedAt !== void 0 && i.modifiedAt !== void 0 && y.modifiedAt > i.modifiedAt;
        (w || A || y.css !== i.css) && (o(y), p((K) => K + 1), I((K) => K + 1), r(), w && (n((K) => K.map((H) => H.id === t.id ? { ...H, slideCount: y.slides.length, slides: y.slides } : H)), u((K) => Math.min(K, Math.max(0, y.slides.length - 1)))));
      } catch {
      }
  }, [e, t, i, n, r]);
  return V(() => {
    if (!t || !i) return;
    const y = setInterval(() => {
      document.visibilityState === "visible" && S();
    }, 2500);
    return () => clearInterval(y);
  }, [t, i, S]), {
    preview: i,
    setPreview: o,
    previewError: l,
    setPreviewError: h,
    current: c,
    setCurrent: u,
    reloadKey: f,
    bumpReload: x,
    viewMode: k,
    setViewMode: D,
    externalChanges: d,
    draftsRef: b,
    outputFrameRef: C,
    syncDeck: S
  };
}
function Qn({ client: e, selected: t, preview: n, externalChanges: r, t: i, setViewMode: o, setCurrent: l, bumpReload: h }) {
  const [c, u] = g(null), [f, p] = g(!1), [x, k] = g(null), [D, d] = g(null), [I, b] = g(() => {
    try {
      return JSON.parse(localStorage.getItem("hs.scriptIgnored") || "[]");
    } catch {
      return [];
    }
  });
  V(() => localStorage.setItem("hs.scriptIgnored", JSON.stringify(I)), [I]), V(() => {
    if (k(null), d(null), !t) {
      u(null);
      return;
    }
    let T = !0;
    return e.buildInfo(t.path).then((_) => T && u(_)).catch((_) => {
      console.warn("[html-studio] build/info failed", _), T && u(null);
    }), () => {
      T = !1;
    };
  }, [e, t == null ? void 0 : t.path]), V(() => {
    !t || !r || e.buildInfo(t.path).then(u).catch(() => {
    });
  }, [e, t == null ? void 0 : t.path, r]);
  const C = W(
    async (T) => {
      if (!T || !("ok" in T || "job" in T)) return null;
      if ("ok" in T) return T;
      for (; ; ) {
        await new Promise((q) => setTimeout(q, 1e3));
        const _ = await e.buildStatus(T.job);
        if (_.state === "done" && _.result) return _.result;
        if (_.state === "error") return { ok: !1, mode: "external", stderr: _.detail || _.error || "build_failed" };
      }
    },
    [e]
  ), S = W(
    (T, _) => {
      !T || "skipped" in T || ("job" in T && p(!0), C(T).then((q) => {
        q && (k(q), q.ok && h(), e.buildInfo(_).then(u).catch(() => {
        }));
      }).finally(() => p(!1)));
    },
    [C, e, h]
  ), y = W(
    async (T = !1) => {
      if (t) {
        p(!0), d(null);
        try {
          const _ = await e.build(t.path, T);
          if ("ok" in _ && _.needsTrust && _.command) {
            d(_.command);
            return;
          }
          const q = await C(_);
          k(q), q.ok && setTimeout(() => k((F) => F === q ? null : F), 8e3), h();
          const E = await e.buildInfo(t.path);
          u(E), q.ok && q.output && o("output");
        } catch (_) {
          k({ ok: !1, mode: "external", stderr: _ instanceof te ? _.code : "request_failed" });
        } finally {
          p(!1);
        }
      }
    },
    [e, t, C, h, o]
  ), w = W(() => {
    t && e.buildAdopt(t.path).then((T) => (u(T), y(!1))).catch(() => {
    });
  }, [e, t, y]), A = W(() => {
    t && b((T) => [...T, t.path]);
  }, [t]), K = t && (c != null && c.script) && c.suggestedCommand && !c.command && !I.includes(t.path) ? { script: c.script, command: c.suggestedCommand } : null, H = (T) => {
    if (!n) return;
    const _ = n.slides.indexOf(T);
    _ >= 0 && (o("slides"), l(_));
  }, v = n && (c != null && c.outputExists) ? `${n.baseUrl}/${c.output}` : null, L = !n || !c || n.slides.length === 0 ? null : c.command ? v : `${n.baseUrl}/show`, N = !!(c != null && c.command && c.outputExists && c.outputStale), m = !!t && !!n && n.slides.length > 0 && !f && ((c == null ? void 0 : c.buildable) ?? !1), R = t ? c ? c.buildable ? c.builtin ? i("build.mode.builtin") : c.command ?? "" : i("build.hint.single_file") : i("build.hint.loading") : "";
  return {
    buildInfo: c,
    building: f,
    buildResult: x,
    setBuildResult: k,
    pendingCommand: D,
    setPendingCommand: d,
    runBuild: y,
    showRebuild: S,
    adoptScript: w,
    ignoreScript: A,
    scriptOffer: K,
    openIssue: H,
    outputUrl: v,
    showUrl: L,
    outputStale: N,
    canBuild: m,
    buildHint: R
  };
}
function Jn({ api: e, selected: t, preview: n, buildInfo: r, current: i, locale: o, t: l, bumpReload: h, bumpNotes: c }) {
  const [u, f] = Me("chat", !1), [p, x] = g(0), k = W(() => x((I) => I + 1), []), D = W(
    async (I, b, C) => {
      const { key: S } = await yt(e, { deck: I, preview: (C == null ? void 0 : C.preview) ?? n, build: (C == null ? void 0 : C.build) ?? r, language: o }, l("chat.title", { name: I.name }));
      return await e.post("/api/chat?ws=1", { message: b, slot: S, agent: "" }), S;
    },
    [e, n, r, o, l]
  ), d = W(
    async (I) => {
      if (!t || !n) return;
      const b = n.slides[i] ?? String(i + 1), C = t.kind === "single" ? t.entry ?? b : `${t.slidesDir}/${b}`, S = `notes/${b.replace(/\.html?$/i, "").replace(/#/g, "-")}.md`, y = On(I, {
        slideFile: C,
        slideNumber: i + 1,
        slideCount: n.slides.length,
        notesFile: S,
        language: o,
        hasDesignMd: t.hasDesignMd
      });
      await D(t, y), k(), f(!0), (I === "tighten" || I === "draft-next") && setTimeout(h, 8e3), I === "notes" && setTimeout(c, 8e3);
    },
    [t, n, i, o, D, k, f, h, c]
  );
  return { chatOpen: u, setChatOpen: f, chatRefresh: p, bumpChat: k, post: D, runQuickAction: d };
}
function Dt(e, t, n) {
  const r = t.slides[n] ?? String(n + 1);
  return (e == null ? void 0 : e.kind) === "single" ? e.entry ?? r : `${(e == null ? void 0 : e.slidesDir) ?? "slides"}/${r}`;
}
function Xn({ client: e, selected: t, preview: n, current: r, locale: i, setCurrent: o, setViewMode: l, bumpReload: h, postToChat: c, bumpChat: u }) {
  const [f, p] = g(!1), [x, k] = g([]), [D, d] = g(null), I = ee(null), b = W((E) => {
    I.current = E;
  }, []);
  V(() => {
    p(!1), d(null), k(t ? Nn(t.path) : []);
  }, [t == null ? void 0 : t.path]), V(() => {
    t && _n(t.path, x);
  }, [x, t == null ? void 0 : t.path]);
  const C = W(() => {
    var M;
    const E = (M = I.current) == null ? void 0 : M.contentWindow;
    if (!E) return;
    const F = x.filter((z) => z.slideIndex === r).map((z) => ({ id: z.id, index: z.index, status: z.status, cid: z.cid, selector: z.selector, rect: z.rect, comment: z.comment }));
    E.postMessage({ type: "hs-pins", pins: F }, "*");
  }, [x, r]);
  V(() => {
    f && C();
  }, [C, f]), V(() => {
    const E = (F) => {
      var z;
      if (F.source !== ((z = I.current) == null ? void 0 : z.contentWindow)) return;
      const M = F.data;
      if (!(!M || typeof M.type != "string")) {
        if (M.type === "hs-select-ready")
          C();
        else if (M.type === "hs-capture" && typeof M.selector == "string" && n) {
          const Z = M, X = Dt(t, n, Z.slideIndex);
          k((P) => {
            const J = P.reduce((ie, re) => Math.max(ie, re.index), 0) + 1, fe = wt(Z, X, J);
            return d(fe.id), [...P, fe];
          });
        } else if (M.type === "hs-anchored" && Array.isArray(M.pins)) {
          const Z = new Map(M.pins.map((X) => [X.id, X.how]));
          k((X) => X.some((P) => Z.has(P.id) && P.how !== Z.get(P.id)) ? X.map((P) => Z.has(P.id) ? { ...P, how: Z.get(P.id) } : P) : X);
        }
      }
    };
    return window.addEventListener("message", E), () => window.removeEventListener("message", E);
  }, [n, C, t == null ? void 0 : t.kind, t == null ? void 0 : t.entry, t == null ? void 0 : t.slidesDir]);
  const S = W((E, F) => k((M) => M.map((z) => z.id === E ? { ...z, comment: F } : z)), []), y = W((E) => k((F) => F.filter((M) => M.id !== E)), []), w = W(
    (E, F) => {
      o(E), d(F), l("slides");
    },
    [o, l]
  ), [A, K] = g(!1), [H, v] = g(null), [L, N] = g(0), m = W(async () => {
    if (!t || A) return;
    const E = x.filter((M) => M.status === "new" && M.comment.trim());
    if (!E.length) return;
    const F = E.slice(0, ke);
    K(!0), v(null);
    try {
      const M = await e.pinsSend(t.path, F, i);
      await c(t, M.prompt);
      const z = new Map(M.comments.map((Z) => [Z.pinId, Z.cid]));
      k((Z) => Z.map((X) => z.has(X.id) ? { ...X, status: "sent", batchId: M.id, batchCid: z.get(X.id), thread: [] } : X)), N(E.length - F.length), u();
    } catch (M) {
      v(M instanceof te ? M.code : M instanceof Error ? M.message : "request_failed");
    } finally {
      K(!1);
    }
  }, [e, t, x, A, i, c, u]);
  V(() => N(0), [t == null ? void 0 : t.path]);
  const R = x.some((E) => E.status === "sent");
  V(() => {
    if (!t || !R) return;
    let E = !0;
    const F = async () => {
      try {
        const { batches: z } = await e.pinsQueue(t.path);
        if (!E) return;
        const Z = new Map(z.flatMap((P) => P.comments.map((J) => [J.cid, { c: J, state: P.state }])));
        let X = !1;
        k((P) => {
          let J = !1;
          const fe = P.map((ie) => {
            const re = ie.batchCid ? Z.get(ie.batchCid) : void 0;
            return !re || re.c.status === ie.status ? ie : (J = !0, (re.c.status === "done" || re.c.status === "question") && (X = X || re.state === "done"), { ...ie, status: re.c.status, thread: re.c.thread });
          });
          return J ? fe : P;
        }), X && h();
      } catch (z) {
        console.warn("[html-studio] pins/queue failed", z);
      }
    };
    F();
    const M = setInterval(F, 3e3);
    return () => {
      E = !1, clearInterval(M);
    };
  }, [e, t == null ? void 0 : t.path, R]);
  const T = W(
    async (E, F) => {
      const M = x.find((z) => z.id === E);
      if (!(!t || !(M != null && M.batchCid) || !M.batchId))
        try {
          await e.pinsReply(t.path, M.batchId, M.batchCid, F);
          const z = `Re pin [${M.batchCid}] (${M.slideFile} > ${M.selector}): ${F}
Continue with that comment and report again with report.py (--cid ${M.batchCid}).`;
          await c(t, z), k((Z) => Z.map((X) => X.id === E ? { ...X, status: "sent", thread: [...X.thread ?? [], { role: "user", text: F, ts: Date.now() }] } : X));
        } catch (z) {
          v(z instanceof te ? z.code : z instanceof Error ? z.message : "request_failed");
        }
    },
    [e, t, x, c]
  ), _ = W(() => {
    const E = new Set(x.filter((F) => F.status === "done" && F.batchId).map((F) => F.batchId));
    if (k((F) => F.filter((M) => M.status !== "done")), t)
      for (const F of E)
        x.some((M) => M.batchId === F && M.status !== "done") || e.pinsDismiss(t.path, F).catch(() => {
        });
  }, [x, t, e]), q = ve(() => new Set(x.map((E) => E.issueKey).filter((E) => !!E)), [x]);
  return {
    selectMode: f,
    setSelectMode: p,
    pins: x,
    setPins: k,
    activePin: D,
    setViewerFrame: b,
    updatePinComment: S,
    removePin: y,
    jumpToPin: w,
    sending: A,
    sendError: H,
    sendLeft: L,
    sendPins: m,
    replyToPin: T,
    dismissDone: _,
    pinnedIssues: q
  };
}
function Zn({ client: e, selected: t, preview: n, t: r, setPins: i, pinnedIssues: o }) {
  const [l, h] = g(null), [c, u] = g(null), [f, p] = g(null);
  V(() => {
    h(null), u(null), p(null);
  }, [t == null ? void 0 : t.path]);
  const x = W(async () => {
    if (!(!t || (l == null ? void 0 : l.state) === "running")) {
      p(null), u(null);
      try {
        const b = await e.checkStart(t.path);
        h(b);
      } catch (b) {
        p(b instanceof te ? b.code : "request_failed");
      }
    }
  }, [e, t, l == null ? void 0 : l.state]);
  V(() => {
    if (!l || l.state !== "running") return;
    let b = !0;
    const C = setInterval(async () => {
      try {
        const S = await e.checkStatus(l.id);
        if (!b || S.state === "running") return;
        h(S), S.state === "done" && S.result ? u(S.result) : p(S.error ?? "check_failed");
      } catch (S) {
        if (!b) return;
        h(null), p(S instanceof te ? S.code : "request_failed");
      }
    }, 700);
    return () => {
      b = !1, clearInterval(C);
    };
  }, [e, l == null ? void 0 : l.id, l == null ? void 0 : l.state]);
  const k = W(
    (b) => {
      if (!n) return;
      const C = Ee(b), S = Dt(t, n, b.slideIndex), y = {
        slideIndex: b.slideIndex,
        cid: null,
        selector: b.selector,
        tag: b.tag,
        elementId: null,
        classes: b.classes,
        text: b.text,
        rect: b.rect ?? { x: 0, y: 0, w: 0, h: 0 },
        src: b.src ?? null
      }, w = `check.fixcomment.${b.rule}`, A = r(w) === w ? r(`check.rule.${b.rule}`) : r(w);
      i((K) => {
        if (K.some((L) => L.issueKey === C)) return K;
        const H = K.reduce((L, N) => Math.max(L, N.index), 0) + 1, v = wt(y, S, H);
        return [...K, { ...v, comment: b.detail ? `${A} (${b.detail})` : A, issueKey: C }];
      });
    },
    [n, t == null ? void 0 : t.kind, t == null ? void 0 : t.entry, t == null ? void 0 : t.slidesDir, r, i]
    // eslint-disable-line react-hooks/exhaustive-deps
  ), [D, d] = g(0);
  V(() => d(0), [c]);
  const I = W(
    (b) => {
      if (!c) return;
      const C = c.issues.filter((y) => !o.has(Ee(y))), S = Math.max(0, ke - b);
      for (const y of C.slice(0, S)) k(y);
      d(Math.max(0, C.length - S));
    },
    [c, o, k]
  );
  return { checkJob: l, checkResult: c, setCheckResult: u, checkError: f, runCheck: x, fixIssue: k, fixAllIssues: I, pinAllLeft: D };
}
function es({ client: e, selected: t, preview: n, current: r, setPreview: i, setDecks: o, setCurrent: l, bumpReload: h, invalidateNotes: c, showRebuild: u }) {
  const [f, p] = g(!1), [x, k] = g(null), [D, d] = g([]), [I, b] = g(!1);
  V(() => {
    if (d([]), k(null), !t) return;
    let v = !0;
    return e.slidesArchiveList(t.path).then((L) => v && d(L.items)).catch(() => {
    }), () => {
      v = !1;
    };
  }, [e, t == null ? void 0 : t.path]);
  const C = W(
    (v, L) => {
      if (i((N) => N && { ...N, slides: v.slides }), t && o((N) => N.map((m) => m.id === t.id ? { ...m, slideCount: v.slides.length } : m)), h(), c(), L) {
        const N = v.slides.indexOf(L);
        N >= 0 && l(N);
      } else l((N) => Math.min(N, Math.max(0, v.slides.length - 1)));
      t && u(v.rebuild, t.path), t && e.slidesArchiveList(t.path).then((N) => d(N.items)).catch(() => {
      });
    },
    [e, t, u, i, o, l, h, c]
  ), S = W(
    async (v, L = !0) => {
      p(!0), k(null);
      try {
        const N = await v();
        C(N, L ? N.name : void 0);
      } catch (N) {
        k(N instanceof te ? N.code : "request_failed");
      } finally {
        p(!1);
      }
    },
    [C]
  ), [y, w] = g(null);
  V(() => {
    w(null);
  }, [t == null ? void 0 : t.path]);
  const A = ve(
    () => t ? {
      busy: f,
      onAdd: (v) => w({ mode: "insert", after: v }),
      onDuplicate: (v) => void S(() => e.slidesAdd(t.path, v, !0)),
      onSaveLayout: (v) => w({ mode: "save", after: v, slide: v }),
      onReorder: (v) => {
        const L = n == null ? void 0 : n.slides[r], N = L ? v.indexOf(L) : -1;
        S(async () => {
          const m = await e.slidesReorder(t.path, v);
          return { ...m, name: N >= 0 ? m.slides[N] : void 0 };
        });
      },
      onArchive: (v) => void S(() => e.slidesArchive(t.path, v), !1)
    } : void 0,
    [t, f, n, r, S, e]
  ), K = W(
    (v) => {
      t && S(() => e.slidesRestore(t.path, v, (n == null ? void 0 : n.slides[r]) ?? null));
    },
    [e, t, n, r, S]
  ), H = W(
    (v, L) => {
      t && (w(null), S(() => e.slidesAdd(t.path, L, !1, v)));
    },
    [e, t, S]
  );
  return { arrangeBusy: f, arrangeError: x, archived: D, archiveOpen: I, setArchiveOpen: b, arrangeActions: A, restore: K, picker: y, setPicker: w, insertLayout: H };
}
function ts({ client: e, selected: t, setPreview: n, setPreviewError: r, bumpReload: i }) {
  const [o, l] = g(null), [h, c] = g(!1), [u, f] = g(!1);
  V(() => {
    if (!t || !t.hasDesignMd) {
      l(null);
      return;
    }
    let k = !0;
    return e.design(t.path).then((D) => k && l(D)).catch((D) => {
      console.warn("[html-studio] design failed", D), k && l(null);
    }), () => {
      k = !1;
    };
  }, [e, t == null ? void 0 : t.path, t == null ? void 0 : t.hasDesignMd]);
  const p = W(async () => {
    if (t) {
      c(!0);
      try {
        const k = await e.writeTokens(t.path);
        l(k);
        const D = await e.previewStart(t.path);
        n(D), i();
      } catch (k) {
        r(k instanceof te ? k.code : "request_failed");
      } finally {
        c(!1);
      }
    }
  }, [e, t, n, r, i]), x = W(() => {
    t && (i(), e.previewStart(t.path).then(n).catch(() => {
    }), e.design(t.path).then(l).catch(() => {
    }));
  }, [e, t, n, i]);
  return { designInfo: o, tokensBusy: h, tweakOpen: u, setTweakOpen: f, writeTokens: p, onApplied: x };
}
function ns(e, t) {
  const [n, r] = g(null), [i, o] = g(null);
  V(() => {
    r(null), o(null);
  }, [t == null ? void 0 : t.path]);
  const l = W(async () => {
    if (t) {
      o(null);
      try {
        let c = await e.pdfStart(t.path);
        for (r(c); c.state === "running"; )
          await new Promise((u) => setTimeout(u, 1e3)), c = await e.pdfStatus(c.id), r(c);
        c.state === "error" && o(c.error ?? "pdf_failed");
      } catch (c) {
        r(null), o(c instanceof te ? c.code : "request_failed");
      }
    }
  }, [e, t]), h = W(() => {
    r(null), o(null);
  }, []);
  return { pdf: n, pdfError: i, exportPdf: l, dismiss: h };
}
function mt({ key: e, initial: t, min: n, max: r, fromPointer: i }) {
  const [o, l] = g(() => {
    try {
      const u = Number(localStorage.getItem(e));
      return u >= n && u <= r ? u : t;
    } catch {
      return t;
    }
  }), h = ee(null), c = W(
    (u) => {
      const f = h.current;
      if (!f) return;
      u.preventDefault();
      const p = u.currentTarget;
      p.setPointerCapture(u.pointerId);
      const x = f.getBoundingClientRect(), k = (d) => l(Math.min(r, Math.max(n, i(d, x)))), D = () => {
        p.removeEventListener("pointermove", k), p.removeEventListener("pointerup", D), p.removeEventListener("pointercancel", D), l((d) => {
          try {
            localStorage.setItem(e, String(d));
          } catch {
          }
          return d;
        });
      };
      p.addEventListener("pointermove", k), p.addEventListener("pointerup", D), p.addEventListener("pointercancel", D);
    },
    [e, n, r, i]
  );
  return { ratio: o, boxRef: h, onPointerDown: c };
}
function ss() {
  const e = ee(null), [t, n] = g(0);
  return V(() => {
    const r = e.current;
    if (!r) return;
    const i = new ResizeObserver(() => n(r.getBoundingClientRect().bottom));
    return i.observe(r), n(r.getBoundingClientRect().bottom), () => i.disconnect();
  }, []), { headRef: e, headH: t };
}
function ds() {
  const e = An(location.search);
  return e ? /* @__PURE__ */ s(Ln, { params: e }) : /* @__PURE__ */ s(rs, {});
}
function rs() {
  const e = Le(), t = ve(() => pt(e), [e]), { t: n, locale: r, pref: i, setPref: o } = St(), { conn: l, status: h, roots: c, decks: u, setDecks: f, loading: p, error: x, errorDetail: k, selectedId: D, selected: d, decksForce: I, slidesForce: b, refresh: C, addRoot: S, removeRoot: y, selectDeck: w } = Gn(t), [A, K] = Me("sidebar", !0), H = Yn(d == null ? void 0 : d.path), { preview: v, setPreview: L, previewError: N, setPreviewError: m, current: R, setCurrent: T, reloadKey: _, bumpReload: q, viewMode: E, setViewMode: F, externalChanges: M, draftsRef: z, outputFrameRef: Z, syncDeck: X } = Vn({
    client: t,
    selected: d,
    setDecks: f,
    onExternalChange: H.invalidate
  }), P = Qn({ client: t, selected: d, preview: v, externalChanges: M, t: n, setViewMode: F, setCurrent: T, bumpReload: q }), { buildInfo: J, building: fe, buildResult: ie, pendingCommand: re, runBuild: pe, showRebuild: ue, outputUrl: he, showUrl: j, canBuild: B, buildHint: Y } = P, $ = Jn({ api: e, selected: d, preview: v, buildInfo: J, current: R, locale: r, t: n, bumpReload: q, bumpNotes: H.bump }), U = Xn({ client: t, selected: d, preview: v, current: R, locale: r, setCurrent: T, setViewMode: F, bumpReload: q, postToChat: $.post, bumpChat: $.bumpChat }), { selectMode: ne, setSelectMode: le, activePin: ge, setViewerFrame: ae } = U, xe = Zn({ client: t, selected: d, preview: v, t: n, setPins: U.setPins, pinnedIssues: U.pinnedIssues }), { checkJob: me, checkResult: Ne, checkError: _e } = xe, Oe = es({ client: t, selected: d, preview: v, current: R, setPreview: L, setDecks: f, setCurrent: T, bumpReload: q, invalidateNotes: H.invalidate, showRebuild: ue }), { arrangeBusy: Qe, arrangeError: Je, archived: Fe, archiveOpen: qe, setArchiveOpen: It, arrangeActions: Et, picker: Ce, setPicker: Tt } = Oe, $e = ts({ client: t, selected: d, setPreview: L, setPreviewError: m, bumpReload: q }), { designInfo: je, tweakOpen: Re, setTweakOpen: Be } = $e, { pdf: se, pdfError: ye, exportPdf: At, dismiss: Pt } = ns(t, d), Lt = mt({ key: "hs.chatRatio", initial: 0.4, min: 0.15, max: 0.8, fromPointer: (G, de) => (de.bottom - G.clientY) / de.height }), Mt = mt({ key: "hs.codeRatio", initial: 0.45, min: 0.15, max: 0.75, fromPointer: (G, de) => (G.clientY - de.top) / de.height }), { ratio: Xe, boxRef: Ot, onPointerDown: Ft } = Lt, { ratio: Ze, boxRef: qt, onPointerDown: jt } = Mt, { headRef: Bt, headH: et } = ss(), [Ht, tt] = g(!1), [be, nt] = g(null), zt = W(() => {
    if (!d || !j || !v) return;
    if (be && !be.closed) {
      be.focus();
      return;
    }
    const G = Pn({ deck: d.path, url: j, base: v.baseUrl, slide: R + 1, count: v.slides.length }), de = Math.min(1280, Math.round((screen.availWidth || 1280) * 0.8)), ce = Math.round(de * 9 / 16) + 40, Se = window.open(G, "hs-show", `popup=yes,width=${de},height=${ce},resizable=yes`);
    if (!Se) {
      tt(!0);
      return;
    }
    try {
      Se.focus();
    } catch {
    }
    nt(Se);
  }, [d, j, v, R, be]);
  V(() => {
    if (!be || !v) return;
    const G = v.baseUrl, de = setInterval(() => {
      be.closed && (clearInterval(de), nt(null), fetch(`${G}/present/state`).then((ce) => ce.json()).then((ce) => {
        typeof ce.index == "number" && T(ce.index);
      }).catch(() => {
      }));
    }, 1e3);
    return () => clearInterval(de);
  }, [be, v, T]);
  const He = !!be && !be.closed, [Ut, ze] = g(!1), Wt = W(
    async (G, de, ce) => {
      if (ze(!1), await C(), w(G), !!de)
        try {
          const Se = r.startsWith("ko") ? "Korean" : "English", Yt = [
            "This deck was just created with the new deck wizard. brief.md in the deck folder holds the same answers.",
            `Title: ${ce.title}`,
            ce.presenter ? `Presenter: ${ce.presenter}` : "",
            ce.purpose ? `Purpose: ${ce.purpose}` : "",
            ce.audience ? `Audience: ${ce.audience}` : "",
            ce.sources ? `Source material:
${ce.sources}` : "",
            "",
            `Propose an outline for this deck as a numbered list of slide titles with one line each on what the slide shows (answer in ${Se}). Do not create files yet; wait for my go-ahead.`
          ].filter((Vt) => Vt !== "").join(`
`);
          await $.post(G, Yt, { preview: null, build: null }), $.setChatOpen(!0);
        } catch {
        }
    },
    [C, r, $]
    // eslint-disable-line react-hooks/exhaustive-deps
  ), Kt = n(l === "connecting" ? "status.connecting" : l === "connected" ? "status.connected" : "status.error"), Gt = A ? "minmax(200px, 1fr) minmax(320px, 4fr)" : "36px minmax(320px, 4fr)";
  return /* @__PURE__ */ a("div", { className: "flex flex-col min-h-0", lang: r, children: [
    /* @__PURE__ */ a("div", { ref: Bt, children: [
      /* @__PURE__ */ s(Xt, { title: n("app.title"), subtitle: n("app.subtitle") }),
      /* @__PURE__ */ a("div", { className: "px-6 pb-3 flex items-center gap-3 text-[12px] flex-wrap", children: [
        /* @__PURE__ */ a("span", { className: "inline-flex items-center gap-2 text-muted", role: "status", "aria-live": "polite", children: [
          /* @__PURE__ */ s(as, { conn: l }),
          Kt,
          h ? ` · ${n("footer.version")} ${h.version}` : "",
          " · ui 0450"
        ] }),
        /* @__PURE__ */ a("div", { className: "ml-auto inline-flex items-center gap-3", children: [
          /* @__PURE__ */ s(dn, { t: n }),
          /* @__PURE__ */ a("div", { className: "inline-flex items-center gap-1", role: "group", "aria-label": n("lang.label"), children: [
            /* @__PURE__ */ s("span", { className: "text-muted mr-1", children: n("lang.label") }),
            ["auto", ...Dn].map((G) => /* @__PURE__ */ s(O, { active: i === G, "aria-pressed": i === G, onClick: () => o(G), children: G === "auto" ? n("lang.auto") : G.toUpperCase() }, G))
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ a(
      "div",
      {
        className: "hs-grid px-6 pb-6 grid gap-3",
        style: {
          gridTemplateColumns: Gt,
          gridAutoRows: "minmax(0, 1fr)",
          height: et ? `calc(100dvh - ${Math.round(et)}px)` : void 0,
          minHeight: 320
        },
        children: [
          /* @__PURE__ */ s("style", { children: `
          @media (max-width: 1100px) { .hs-grid { grid-template-columns: 1fr !important; grid-auto-rows: auto !important; height: auto !important; } }
          /* The host Card is a plain block with unknown inner wrappers. Turn the whole
             chain from the grid cell down to the section body into min-height:0 flex
             columns, so the body is the ONE element that scrolls. */
          .hs-grid > div { min-height: 0; display: flex; flex-direction: column; }
          .hs-grid > div > *, .hs-grid > div > * > * { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
          /* Right column: two cards share the height (inline flex-basis on each wrapper). */
          .hs-grid .hs-right > div > * { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
          .hs-grid .hs-right > div > * > * { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
          .hs-grid .hs-right-chat[style*="0 0 auto"] > * > *, .hs-grid .hs-right-notes[style*="0 0 auto"] > * > * { flex: 0 0 auto; }
          .hs-grid .hs-fill { flex: 1 1 auto; min-height: 0; }
          .hs-grid .hs-scroll { overflow-y: auto !important; }
          .hs-grid section[data-grow="true"] { flex: 1 1 auto; min-height: 0; }
          .hs-grid section[data-grow="true"] > [id$="-body"] { flex: 1 1 auto; min-height: 0; overflow-y: auto; }
        ` }),
          A ? /* @__PURE__ */ s("div", { className: "min-h-0 flex flex-col", children: /* @__PURE__ */ s(De, { children: /* @__PURE__ */ a("div", { className: "flex flex-col min-h-0 hs-fill", children: [
            /* @__PURE__ */ s("div", { className: "flex items-center justify-end -mt-1 -mr-1 flex-none", children: /* @__PURE__ */ s(O, { onClick: () => K(!1), "aria-label": n("sidebar.collapse"), title: n("sidebar.collapse"), children: "◂" }) }),
            /* @__PURE__ */ s(
              ct,
              {
                id: "decks",
                title: n("panel.decks"),
                badge: u.length ? `(${u.length})` : void 0,
                forceOpen: I,
                grow: !d,
                children: /* @__PURE__ */ s(
                  yn,
                  {
                    t: n,
                    locale: r,
                    roots: c,
                    decks: u,
                    selectedId: D,
                    loading: p,
                    error: x,
                    errorDetail: k,
                    pickerSupported: (h == null ? void 0 : h.pickerSupported) ?? /Mac/i.test(navigator.platform),
                    connected: l === "connected",
                    onSelect: w,
                    onAddRoot: S,
                    onRemoveRoot: y,
                    onRefresh: async () => {
                      await C(), await X();
                    },
                    onNew: () => ze(!0)
                  }
                )
              }
            ),
            /* @__PURE__ */ s("div", { className: "my-2 border-t border-border flex-none" }),
            /* @__PURE__ */ s(
              ct,
              {
                id: "slides",
                title: n("panel.slides"),
                badge: d ? `(${d.slideCount})` : void 0,
                defaultOpen: !1,
                forceOpen: b,
                grow: !0,
                children: d ? v ? v.slides.length ? /* @__PURE__ */ a(we, { children: [
                  /* @__PURE__ */ s(qn, { t: n, preview: v, current: R, onSelect: T, reloadKey: _, withNotes: H.withNotes, notesLabel: n("strip.has_notes"), arrange: Et }),
                  Je && /* @__PURE__ */ s("p", { className: "m-0 mt-2 text-[12px]", role: "alert", style: { color: "var(--danger)" }, children: n("error.generic", { code: Je }) }),
                  Fe.length > 0 && /* @__PURE__ */ a("div", { className: "mt-3 text-[12px]", "data-testid": "archive-list", children: [
                    /* @__PURE__ */ a(
                      "button",
                      {
                        type: "button",
                        onClick: () => It((G) => !G),
                        "aria-expanded": qe,
                        className: "w-full text-left bg-transparent border-0 p-0 cursor-pointer text-muted hover:text-text",
                        children: [
                          qe ? "▾" : "▸",
                          " ",
                          n("strip.archive_box", { n: Fe.length })
                        ]
                      }
                    ),
                    qe && /* @__PURE__ */ s("ul", { className: "m-0 mt-1 p-0 list-none flex flex-col gap-1", children: Fe.map((G) => /* @__PURE__ */ a("li", { className: "flex items-center gap-2", children: [
                      /* @__PURE__ */ s("span", { className: "truncate flex-1 text-muted", title: G.file, children: G.name }),
                      /* @__PURE__ */ s(
                        O,
                        {
                          disabled: Qe,
                          onClick: () => Oe.restore(G.name),
                          title: n("strip.restore_hint"),
                          children: n("strip.restore")
                        }
                      )
                    ] }, G.name)) })
                  ] })
                ] }) : /* @__PURE__ */ s("p", { className: "m-0 text-[12px] text-muted", children: n("deck.summary.no_slides") }) : N ? /* @__PURE__ */ s("p", { className: "m-0 text-[12px]", style: { color: "var(--danger)" }, children: n("error.generic", { code: N }) }) : /* @__PURE__ */ a("p", { className: "m-0 text-[12px] text-muted inline-flex items-center gap-2", children: [
                  /* @__PURE__ */ s(oe, {}),
                  " ",
                  n("viewer.loading")
                ] }) : /* @__PURE__ */ s("p", { className: "m-0 text-[12px] text-muted", children: n("panel.slides.empty") })
              }
            )
          ] }) }) }) : /* @__PURE__ */ s("div", { className: "flex flex-col items-center pt-2", children: /* @__PURE__ */ s(O, { onClick: () => K(!0), "aria-label": n("sidebar.expand"), title: n("sidebar.expand"), children: "▸" }) }),
          /* @__PURE__ */ a("div", { ref: Ot, className: "hs-right min-h-0 flex flex-col", children: [
            /* @__PURE__ */ s("div", { className: "hs-right-preview min-h-0 flex flex-col", style: { flex: "1 1 0" }, children: /* @__PURE__ */ s(De, { children: /* @__PURE__ */ a("div", { className: "hs-fill min-h-0 flex flex-col", children: [
              /* @__PURE__ */ a("div", { className: "flex items-center justify-between gap-2 mb-2 flex-wrap flex-none", children: [
                /* @__PURE__ */ s(Zt, { children: d ? d.name : n("panel.preview") }),
                /* @__PURE__ */ a("div", { className: "flex gap-3 flex-wrap items-center", children: [
                  /* @__PURE__ */ a("div", { className: "flex gap-1 items-center", role: "group", "aria-label": n("toolbar.group_view"), children: [
                    v && /* @__PURE__ */ s("div", { className: "inline-flex rounded-md border border-border overflow-hidden mr-1", role: "group", "aria-label": n("view.label"), children: (he ? ["slides", "output", "code"] : ["slides", "code"]).map((G) => /* @__PURE__ */ s(
                      "button",
                      {
                        type: "button",
                        onClick: () => F(G),
                        "aria-pressed": E === G,
                        className: "px-2 py-0.5 text-[12px] cursor-pointer border-0",
                        style: {
                          background: E === G ? "var(--bg-hover)" : "transparent",
                          color: E === G ? "var(--accent)" : "var(--muted)",
                          fontWeight: E === G ? 600 : 400
                        },
                        children: n(`view.${G}`)
                      },
                      G
                    )) }),
                    /* @__PURE__ */ s(
                      O,
                      {
                        onClick: () => le((G) => !G),
                        active: ne,
                        "aria-pressed": ne,
                        disabled: !v || E !== "slides",
                        title: n("select.hint"),
                        children: n("toolbar.select")
                      }
                    ),
                    /* @__PURE__ */ s(O, { onClick: () => Be((G) => !G), active: Re, "aria-pressed": Re, disabled: !d || !v, title: n("toolbar.tweak_hint"), "data-testid": "toolbar-tweak", children: n("toolbar.tweak") })
                  ] }),
                  /* @__PURE__ */ a("div", { className: "flex gap-1 items-center", role: "group", "aria-label": n("toolbar.group_actions"), children: [
                    /* @__PURE__ */ a(
                      O,
                      {
                        onClick: () => pe(!1),
                        disabled: !B,
                        className: "inline-flex items-center gap-1.5",
                        title: Y,
                        children: [
                          fe && /* @__PURE__ */ s(oe, {}),
                          n("toolbar.build")
                        ]
                      }
                    ),
                    /* @__PURE__ */ a(
                      O,
                      {
                        onClick: () => void xe.runCheck(),
                        disabled: !v || (me == null ? void 0 : me.state) === "running",
                        title: n("check.hint"),
                        className: "inline-flex items-center gap-1.5",
                        children: [
                          (me == null ? void 0 : me.state) === "running" && /* @__PURE__ */ s(oe, {}),
                          (me == null ? void 0 : me.state) === "running" && v ? n("check.running", { n: v.slides.length }) : n("toolbar.check")
                        ]
                      }
                    ),
                    /* @__PURE__ */ a(
                      O,
                      {
                        onClick: () => void At(),
                        disabled: !v || (se == null ? void 0 : se.state) === "running",
                        title: n("pdf.hint"),
                        className: "inline-flex items-center gap-1.5",
                        children: [
                          (se == null ? void 0 : se.state) === "running" && /* @__PURE__ */ s(oe, {}),
                          n("toolbar.pdf")
                        ]
                      }
                    ),
                    /* @__PURE__ */ s(O, { active: !0, onClick: zt, disabled: !j, title: n(He ? "present.open_hint" : j ? "present.hint" : "present.need_output"), "aria-pressed": He, children: n(He ? "toolbar.presenting" : "toolbar.present") })
                  ] })
                ] })
              ] }),
              d && ((se == null ? void 0 : se.state) === "done" || ye) && /* @__PURE__ */ a(
                "div",
                {
                  className: "mb-2 flex-none rounded-md border p-2 text-[12px] flex items-center gap-2 flex-wrap",
                  style: { borderColor: ye ? "var(--danger)" : "var(--ok)" },
                  role: "status",
                  children: [
                    ye ? /* @__PURE__ */ a("span", { style: { color: "var(--danger)" }, children: [
                      n(`error.${ye}`) === `error.${ye}` ? n("error.generic", { code: ye }) : n(`error.${ye}`),
                      se != null && se.detail ? /* @__PURE__ */ s("span", { className: "block text-muted break-all", children: se.detail }) : null
                    ] }) : /* @__PURE__ */ a(we, { children: [
                      /* @__PURE__ */ s("span", { style: { color: "var(--ok)" }, children: n("pdf.done", { kb: Math.round(((se == null ? void 0 : se.bytes) ?? 0) / 1024) }) }),
                      /* @__PURE__ */ s("span", { className: "text-muted break-all", children: se == null ? void 0 : se.output }),
                      /* @__PURE__ */ s(O, { onClick: () => (se == null ? void 0 : se.output) && d && void t.reveal(d.path, se.output.slice(d.path.length + 1)), children: n("pdf.reveal") })
                    ] }),
                    /* @__PURE__ */ s(O, { className: "ml-auto", onClick: Pt, "aria-label": n("build.dismiss"), children: "✕" })
                  ]
                }
              ),
              d && je && /* @__PURE__ */ s(Kn, { t: n, info: je, onOpenTheme: () => Be(!0) }),
              d && _e && /* @__PURE__ */ a("div", { className: "mb-2 flex-none rounded-md border p-2 text-[12px] flex flex-wrap items-center gap-2", style: { borderColor: "var(--danger)", color: "var(--danger)" }, role: "alert", children: [
                /* @__PURE__ */ a("span", { className: "flex-1 min-w-0", children: [
                  n("check.failed"),
                  ": ",
                  n(`error.${_e}`) === `error.${_e}` ? n("error.generic", { code: _e }) : n(`error.${_e}`),
                  me != null && me.detail ? /* @__PURE__ */ s("span", { className: "block text-muted break-all", children: me.detail }) : null
                ] }),
                /* @__PURE__ */ s(O, { onClick: () => void xe.runCheck(), "data-testid": "check-retry", children: n("check.retry") })
              ] }),
              d && Ne && /* @__PURE__ */ s(
                sn,
                {
                  t: n,
                  result: Ne,
                  pinned: U.pinnedIssues,
                  draftCount: U.pins.filter((G) => G.status === "new").length,
                  pinAllLeft: xe.pinAllLeft,
                  onJump: (G) => {
                    T(G), F("slides");
                  },
                  onFix: xe.fixIssue,
                  onFixAll: xe.fixAllIssues,
                  onRerun: () => void xe.runCheck(),
                  onClose: () => xe.setCheckResult(null)
                }
              ),
              d && P.outputStale && /* @__PURE__ */ a("div", { className: "mb-2 flex-none rounded-md border p-2 text-[12px] flex flex-wrap items-center gap-2", style: { borderColor: "var(--warn)" }, role: "status", "data-testid": "build-stale-notice", children: [
                /* @__PURE__ */ s("span", { className: "flex-1 min-w-0", children: n("build.stale") }),
                /* @__PURE__ */ a(O, { active: !0, onClick: () => pe(!1), disabled: !B, className: "inline-flex items-center gap-1.5", children: [
                  fe && /* @__PURE__ */ s(oe, {}),
                  n("toolbar.build")
                ] })
              ] }),
              d && P.scriptOffer && /* @__PURE__ */ a("div", { className: "mb-2 flex-none rounded-md border p-3 text-[13px] flex flex-wrap items-center gap-2", style: { borderColor: "var(--border)" }, role: "status", "data-testid": "build-script-notice", children: [
                /* @__PURE__ */ s("span", { className: "flex-1 min-w-0", children: n("build.script.found", { script: P.scriptOffer.script, command: P.scriptOffer.command }) }),
                /* @__PURE__ */ s(O, { active: !0, onClick: P.adoptScript, children: n("build.script.use", { script: P.scriptOffer.script }) }),
                /* @__PURE__ */ s(O, { onClick: P.ignoreScript, children: n("build.script.ignore") })
              ] }),
              d && (ie || re) && /* @__PURE__ */ s("div", { className: "mb-2 flex-none overflow-y-auto", style: { maxHeight: "40%" }, children: /* @__PURE__ */ s(
                nn,
                {
                  t: n,
                  result: ie,
                  pendingCommand: re,
                  onTrust: () => pe(!0),
                  onCancelTrust: () => P.setPendingCommand(null),
                  onOpenIssue: P.openIssue,
                  onDismiss: () => P.setBuildResult(null)
                }
              ) }),
              /* @__PURE__ */ a("div", { className: "flex min-h-0 flex-1", style: { gap: Re ? 12 : 0 }, children: [
                /* @__PURE__ */ s("div", { className: "flex flex-col min-h-0 min-w-0 flex-1", children: d && v ? E === "code" && v.slides[R] ? /* @__PURE__ */ a("div", { ref: qt, className: "flex flex-col min-h-0 flex-1", "data-testid": "code-view", children: [
                  /* @__PURE__ */ s("div", { className: "min-w-0 min-h-0 flex flex-col overflow-hidden", style: { flex: `0 0 calc(${Math.round(Ze * 1e3) / 10}% - 6px)` }, children: /* @__PURE__ */ s(ut, { t: n, preview: v, current: R, onChange: T, reloadKey: _ }) }),
                  /* @__PURE__ */ s(
                    "div",
                    {
                      role: "separator",
                      "aria-orientation": "horizontal",
                      "aria-label": n("split.code_label"),
                      "aria-valuenow": Math.round(Ze * 100),
                      "data-testid": "code-split-handle",
                      onPointerDown: jt,
                      className: "flex-none flex items-center justify-center",
                      style: { flex: "0 0 12px", height: 12, cursor: "row-resize", touchAction: "none" },
                      children: /* @__PURE__ */ s("div", { className: "rounded-full", style: { flex: "0 0 3px", width: 40, height: 3, background: "var(--border-strong, var(--border))", opacity: 0.8 } })
                    }
                  ),
                  /* @__PURE__ */ s("div", { className: "min-w-0 min-h-0 flex flex-col flex-1 overflow-hidden", children: /* @__PURE__ */ s(
                    vn,
                    {
                      t: n,
                      client: t,
                      deckPath: d.path,
                      slide: v.slides[R],
                      slideNumber: R + 1,
                      drafts: z.current,
                      refreshKey: _,
                      onSaved: (G) => {
                        q(), ue(G.rebuild, d.path);
                      }
                    }
                  ) })
                ] }) : E === "output" && he ? /* @__PURE__ */ a("div", { className: "flex flex-col gap-2 min-h-0", children: [
                  /* @__PURE__ */ s("div", { className: "text-[12px] text-muted", children: n("view.output_hint") }),
                  /* @__PURE__ */ s(
                    "div",
                    {
                      className: "w-full rounded-md border border-border overflow-hidden",
                      style: { aspectRatio: "16 / 9", background: "#111" },
                      children: /* @__PURE__ */ s(
                        "iframe",
                        {
                          ref: Z,
                          src: `${he}#${R + 1}`,
                          title: (J == null ? void 0 : J.output) ?? "output",
                          sandbox: "allow-scripts allow-same-origin",
                          className: "w-full h-full border-0"
                        },
                        _
                      )
                    }
                  )
                ] }) : /* @__PURE__ */ a(we, { children: [
                  ne && /* @__PURE__ */ s("div", { className: "mb-1 flex-none text-[12px]", style: { color: "var(--accent)" }, role: "status", children: n("select.on_hint") }),
                  /* @__PURE__ */ s(ut, { t: n, preview: v, current: R, onChange: T, reloadKey: _, selectMode: ne, frameRef: ae }),
                  /* @__PURE__ */ s(
                    Sn,
                    {
                      t: n,
                      pins: U.pins,
                      current: R,
                      activeId: ge,
                      sending: U.sending,
                      sendError: U.sendError,
                      sendLeft: U.sendLeft,
                      onComment: U.updatePinComment,
                      onRemove: U.removePin,
                      onJump: U.jumpToPin,
                      onClearAll: () => U.setPins([]),
                      onSend: () => void U.sendPins(),
                      onReply: (G, de) => void U.replyToPin(G, de),
                      onDismissDone: U.dismissDone
                    }
                  )
                ] }) : /* @__PURE__ */ s(
                  "div",
                  {
                    className: "w-full rounded-md border border-border flex items-center justify-center",
                    style: { aspectRatio: "16 / 9", borderStyle: "dashed", minHeight: 160 },
                    children: d ? N ? /* @__PURE__ */ s("p", { className: "text-sm text-center px-4", style: { color: "var(--danger)" }, children: n("error.generic", { code: N }) }) : /* @__PURE__ */ a("p", { className: "text-sm text-muted inline-flex items-center gap-2", children: [
                      /* @__PURE__ */ s(oe, {}),
                      " ",
                      n("viewer.loading")
                    ] }) : /* @__PURE__ */ s("p", { className: "text-sm text-muted text-center px-4", children: n("panel.preview.empty") })
                  }
                ) }),
                Re && d && v && /* @__PURE__ */ s("div", { className: "min-h-0 flex-none", style: { width: 300 }, children: /* @__PURE__ */ s(
                  Wn,
                  {
                    t: n,
                    client: t,
                    deckPath: d.path,
                    design: je,
                    tokensBusy: $e.tokensBusy,
                    onWriteTokens: () => void $e.writeTokens(),
                    onPreview: q,
                    onApplied: (G) => {
                      $e.onApplied(), ue(G, d.path), C();
                    },
                    onClose: () => Be(!1)
                  }
                ) })
              ] })
            ] }) }) }),
            Ut && /* @__PURE__ */ s(zn, { t: n, client: t, roots: c, decks: u, onCreated: (G, de, ce) => void Wt(G, de, ce), onClose: () => ze(!1) }),
            Ce && d && v && /* @__PURE__ */ s(
              jn,
              {
                t: n,
                client: t,
                preview: v,
                mode: Ce.mode,
                after: Ce.after,
                saveSlide: Ce.slide,
                deckPath: d.path,
                busy: Qe,
                onClose: () => Tt(null),
                onPick: Oe.insertLayout
              }
            ),
            d && v && v.slides[R] && /* @__PURE__ */ s("div", { className: "hs-right-notes min-h-0 flex flex-col", style: { flex: H.notesOpen ? "0 0 22%" : "0 0 auto", marginTop: 12 }, children: /* @__PURE__ */ s(De, { children: /* @__PURE__ */ s(
              hn,
              {
                t: n,
                client: t,
                deckPath: d.path,
                slide: v.slides[R],
                slideNumber: R + 1,
                open: H.notesOpen,
                onToggle: () => H.setNotesOpen(!H.notesOpen),
                onChanged: H.setNotesIndex,
                refreshKey: H.notesRefresh + _
              }
            ) }) }),
            $.chatOpen ? /* @__PURE__ */ s(
              "div",
              {
                role: "separator",
                "aria-orientation": "horizontal",
                "aria-label": n("split.label"),
                "aria-valuenow": Math.round(Xe * 100),
                "data-testid": "split-handle",
                onPointerDown: Ft,
                className: "flex-none flex items-center justify-center",
                style: { flex: "0 0 12px", height: 12, cursor: "row-resize", touchAction: "none" },
                children: /* @__PURE__ */ s("div", { className: "rounded-full", style: { flex: "0 0 3px", width: 40, height: 3, background: "var(--border-strong, var(--border))", opacity: 0.8 } })
              }
            ) : /* @__PURE__ */ s("div", { style: { flex: "0 0 12px", height: 12 } }),
            /* @__PURE__ */ s("div", { className: "hs-right-chat min-h-0 flex flex-col", style: { flex: $.chatOpen ? `0 0 ${Math.round(Xe * 1e3) / 10}%` : "0 0 auto" }, children: /* @__PURE__ */ s(De, { children: /* @__PURE__ */ s(
              un,
              {
                t: n,
                locale: r,
                deck: d,
                preview: v,
                build: J,
                open: $.chatOpen,
                onToggle: () => $.setChatOpen(!$.chatOpen),
                refreshKey: $.chatRefresh,
                toolbar: v ? /* @__PURE__ */ s(Fn, { t: n, slideNumber: R + 1, onRun: $.runQuickAction }) : null
              }
            ) }) })
          ] })
        ]
      }
    ),
    Ht && d && j && v && /* @__PURE__ */ s(
      Nt,
      {
        t: n,
        url: j,
        baseUrl: v.baseUrl,
        startSlide: R + 1,
        slideCount: v.slides.length,
        onClose: () => tt(!1),
        onPosition: (G) => T(G - 1),
        openPresenter: async (G) => {
          await t.present(d.path, G, "presenter", r);
        }
      }
    )
  ] });
}
function as({ conn: e }) {
  const t = e === "connected" ? "bg-ok" : e === "error" ? "bg-danger" : "bg-warn", n = e === "connected" ? "#22c55e" : e === "error" ? "#ef4444" : "#eab308";
  return /* @__PURE__ */ s(
    "span",
    {
      "aria-hidden": !0,
      className: `inline-block w-2 h-2 rounded-full ${t}`,
      style: { backgroundColor: `var(--${t.slice(3)}, ${n})` }
    }
  );
}
export {
  ds as default
};
