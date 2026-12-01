import type { AppApi } from '@kirocrew/app-sdk'
import type { BuildInfo, Deck, PreviewInfo } from './api'

/**
 * One chat session per deck.
 *
 * The dashboard's `POST /api/chat/slots` is get-or-create by `name`, so a
 * stable name derived from the deck path gives us the mapping for free: no
 * bookkeeping in the backend, and a session the user deleted is simply
 * recreated (and re-seeded) next time. The session's project directory is the
 * deck folder, so the agent reads and edits slides directly and file search is
 * scoped to the deck. The brief is sent only to a brand-new session.
 */

export type SlotInfo = { key: string; messages?: number; title?: string; project?: string; agent?: string }

export const SLOT_PREFIX = 'html-studio-'

export async function slotNameFor(deckPath: string): Promise<string> {
  const bytes = new TextEncoder().encode(deckPath)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
  return SLOT_PREFIX + hex.slice(0, 12)
}

export type BriefInput = {
  deck: Deck
  preview: PreviewInfo | null
  build: BuildInfo | null
  /** Language the agent should answer in ('ko' | 'en'). */
  language: string
}

/** The first message of a deck session: what the deck is and how to work on it. */
export function deckBrief({ deck, preview, build, language }: BriefInput): string {
  const count = preview?.slides.length ?? deck.slideCount
  const layout =
    deck.kind === 'single'
      ? `single file: ${count} <section class="slide"> blocks in ${deck.entry ?? 'index.html'}`
      : `slides folder: ${count} slides in ${deck.slidesDir}/ (one <section class="slide"> fragment per file, ordered by filename)`
  const css = preview?.css ? `Stylesheet: ${preview.css}` : 'Stylesheet: none (the studio applies its default theme)'
  let buildLine = 'Build: not applicable'
  if (build?.command) buildLine = `Build: run \`${build.command}\`, which writes ${build.output}`
  else if (build?.builtin && build.buildable) buildLine = `Build: HTML Studio's built-in assembler writes ${build.output}`
  const lang = language.startsWith('ko') ? 'Korean' : 'English'
  return [
    'You are attached to an HTML slide deck managed by HTML Studio.',
    `Deck: ${deck.name}`,
    `Path: ${deck.path} (this session's project directory)`,
    `Layout: ${layout}`,
    css,
    buildLine,
    '',
    'Conventions:',
    '- Edit the slide source files, never the built output.',
    '- Every slide is a 1280×720 stage; keep content inside it.',
    '- Speaker notes belong in notes/<slide>.md, never inside slide HTML.',
    '- No em/en dashes or middle dots (\u2014 \u2013 \u00b7 \u2022) in slide text; use plain punctuation or a pipe as a separator.',
    '- The studio previews files as saved; no server restart is needed after edits.',
    ...(deck.hasDesignMd
      ? ['- Design rules: follow DESIGN.md in the deck folder (colours, type, spacing, radii). Its CSS variables live in tokens.css (--color-<name>, --font-sans, --space-<name>, --radius-<name>, --type-<name>-size/weight/leading/tracking); use them instead of hard-coded values.']
      : []),
    `- Answer in ${lang} throughout this session unless the user switches language.`,
    '',
    `Reply with a one-line acknowledgement in ${lang} and wait for instructions.`,
  ].join('\n')
}

/**
 * The short brief sent once when an EXISTING session (one the user made
 * elsewhere, say while drafting the deck) is linked to a deck. That session
 * already knows the deck; what it lacks is the studio's conventions and the
 * fact that pins will arrive, so this is the deck brief minus the introduction.
 */
export function linkBrief({ deck, preview, language }: BriefInput): string {
  const count = preview?.slides.length ?? deck.slideCount
  const where =
    deck.kind === 'single'
      ? `${deck.entry ?? 'index.html'} (${count} <section class="slide"> blocks)`
      : `${deck.slidesDir}/ (${count} slide files, one <section class="slide"> fragment each)`
  const lang = language.startsWith('ko') ? 'Korean' : 'English'
  return [
    'HTML Studio has linked this session to a slide deck. Requests about it (pins from the visual editor, quick actions) will arrive here from now on.',
    `Deck: ${deck.name}`,
    `Path: ${deck.path}`,
    `Slides: ${where}`,
    '',
    'Conventions for edits to this deck:',
    '- Edit the slide source files, never the built output.',
    '- Every slide is a 1280×720 stage; keep content inside it.',
    '- Speaker notes belong in notes/<slide>.md, never inside slide HTML.',
    '- No em/en dashes or middle dots (\u2014 \u2013 \u00b7 \u2022) in slide text; use plain punctuation or a pipe as a separator.',
    '- Pin batches name the file, selector and text of each element and tell you how to report; follow those instructions exactly.',
    `- Answer in ${lang} for deck work unless the user switches language.`,
    '',
    `Reply with a one-line acknowledgement in ${lang} and wait for instructions.`,
  ].join('\n')
}

export type OpenDeckChatResult = { key: string; created: boolean; linked: boolean }

// ---- Preferences (kept in localStorage like the language and the pin drafts) ----

const AGENT_KEY = 'hs.chat.agent'
const LINK_KEY = 'hs.chat.link:'
const BRIEFED_KEY = 'hs.chat.link.briefed:'

function read(key: string): string {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

function write(key: string, value: string | null): void {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    /* storage unavailable: the choice lives for this page only */
  }
}

/** Agent new deck sessions are created with; '' means the dashboard's default agent. */
export function readAgentPref(): string {
  return read(AGENT_KEY)
}

export function writeAgentPref(name: string): void {
  write(AGENT_KEY, name || null)
}

/** Key of the existing session the user linked to this deck, if any. */
export function readLink(deckPath: string): string {
  return read(LINK_KEY + deckPath)
}

export function writeLink(deckPath: string, slotKey: string | null): void {
  write(LINK_KEY + deckPath, slotKey)
  if (!slotKey) write(BRIEFED_KEY + deckPath, null)
}

export type InstalledAgent = { name: string; description?: string; source?: string }

/** Installed agents the user can pick for new deck sessions. */
export async function listAgents(api: AppApi): Promise<InstalledAgent[]> {
  const list = (await api.get('/api/agents/installed')) as unknown
  return Array.isArray(list) ? (list as InstalledAgent[]).filter((a) => a && typeof a.name === 'string' && a.name) : []
}

/** Every session the app may see: the user's own sessions plus the deck sessions it created. */
export async function listSessions(api: AppApi): Promise<SlotInfo[]> {
  const list = (await api.get('/api/chat/slots')) as unknown
  return Array.isArray(list) ? (list as SlotInfo[]).filter((s) => s && typeof s.key === 'string') : []
}

/**
 * The session this deck currently talks to, if it exists: the linked session
 * when one is set and still alive, else the deck's own session. Read-only, so
 * browsing decks creates nothing. A link whose session is gone is dropped.
 */
export async function findDeckChat(api: AppApi, deckPath: string): Promise<(SlotInfo & { linked: boolean }) | null> {
  const name = await slotNameFor(deckPath)
  const slots = await listSessions(api)
  const link = readLink(deckPath)
  if (link) {
    const linked = slots.find((s) => s.key === link)
    if (linked) return { ...linked, linked: true }
    writeLink(deckPath, null)
  }
  const own = slots.find((s) => s.key === name)
  return own ? { ...own, linked: false } : null
}

/**
 * Ensure the session this deck talks to exists and knows the deck, and return
 * its key (navigate with `/chat?sid=<key>`).
 *
 * Linked session: it is the user's, so it is neither created nor re-pointed;
 * the short link brief is sent once per link. Deck session: get-or-create by
 * name with the preferred agent (the dashboard fixes a session's agent at
 * creation, so later sends pass none), point it at the deck folder, and seed a
 * brand-new one with the full brief.
 */
export async function openDeckChat(api: AppApi, input: BriefInput, title: string): Promise<OpenDeckChatResult> {
  const link = readLink(input.deck.path)
  if (link) {
    const slots = await listSessions(api)
    if (slots.some((s) => s.key === link)) {
      if (read(BRIEFED_KEY + input.deck.path) !== link) {
        await api.post('/api/chat?ws=1', { message: linkBrief(input), slot: link, agent: '' })
        write(BRIEFED_KEY + input.deck.path, link)
      }
      return { key: link, created: false, linked: true }
    }
    writeLink(input.deck.path, null)
  }
  const name = await slotNameFor(input.deck.path)
  const slot = (await api.post('/api/chat/slots', { name, agent: readAgentPref(), title })) as SlotInfo
  const key = slot?.key || name
  await api.post(`/api/chat/slots/${encodeURIComponent(key)}/project`, { project: input.deck.path })
  const created = !slot?.messages
  if (created) {
    await api.post('/api/chat?ws=1', { message: deckBrief(input), slot: key, agent: '' })
  }
  return { key, created, linked: false }
}
