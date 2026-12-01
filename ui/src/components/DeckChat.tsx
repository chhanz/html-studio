import { ChatEmbed, useAppApi, useNavigate } from '@kirocrew/app-sdk'
import { type ReactNode, useCallback, useEffect, useState } from 'react'
import type { BuildInfo, Deck, PreviewInfo } from '../api'
import { SLOT_PREFIX, type SlotInfo, findDeckChat, listSessions, openDeckChat, writeLink } from '../chat'
import { SmallBtn } from './SmallBtn'
import { Spinner } from './Spinner'

type T = (key: string, vars?: Record<string, string | number>) => string

type Props = {
  t: T
  locale: string
  deck: Deck | null
  preview: PreviewInfo | null
  build: BuildInfo | null
  open: boolean
  onToggle: () => void
  /** Bump to look the session up again (e.g. after pins created it). */
  refreshKey?: number
  /** Rendered above the conversation (quick action chips). */
  toolbar?: ReactNode
}

type Status = 'idle' | 'checking' | 'none' | 'ready' | 'error'

/**
 * The deck's chat, embedded under the preview. Selecting a deck only LOOKS UP
 * its session (read-only), so browsing decks never litters the sidebar; the
 * user starts a session explicitly, which creates it, scopes it to the deck
 * folder and sends the one-time brief (see chat.ts).
 *
 * [Link session] lets the user point the deck at one of their EXISTING
 * sessions instead (the one that drafted the deck keeps its context); pins
 * and quick actions then go there. Unlinking returns to the deck's own session.
 */
export function DeckChat({ t, locale, deck, preview, build, open, onToggle, refreshKey = 0, toolbar }: Props) {
  const api = useAppApi()
  const navigate = useNavigate()
  const [status, setStatus] = useState<Status>('idle')
  const [slotKey, setSlotKey] = useState<string | null>(null)
  const [slotTitle, setSlotTitle] = useState<string>('')
  const [slotProject, setSlotProject] = useState<string>('')
  const [linked, setLinked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lookup, setLookup] = useState(0)

  useEffect(() => {
    let cancelled = false
    setSlotKey(null)
    setLinked(false)
    setError(null)
    if (!deck) {
      setStatus('idle')
      return
    }
    setStatus('checking')
    findDeckChat(api, deck.path)
      .then((slot) => {
        if (cancelled) return
        if (slot) {
          setSlotKey(slot.key)
          setSlotTitle(slot.title || slot.key)
          setSlotProject(slot.project || '')
          setLinked(slot.linked)
          setStatus('ready')
        } else setStatus('none')
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : String(e))
        setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [api, deck, refreshKey, lookup])

  const start = useCallback(async () => {
    if (!deck) return
    setStatus('checking')
    setError(null)
    try {
      const res = await openDeckChat(api, { deck, preview, build, language: locale }, t('chat.title', { name: deck.name }))
      setSlotKey(res.key)
      setLinked(res.linked)
      setStatus('ready')
      setLookup((k) => k + 1)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setStatus('error')
    }
  }, [api, deck, preview, build, locale, t])

  // ---- Link an existing session ----
  const [picking, setPicking] = useState(false)
  const [sessions, setSessions] = useState<SlotInfo[] | null>(null)
  const [pickError, setPickError] = useState<string | null>(null)
  const [choice, setChoice] = useState('')

  const openPicker = useCallback(async () => {
    setPicking(true)
    setSessions(null)
    setPickError(null)
    setChoice('')
    try {
      const all = await listSessions(api)
      // The user's sessions only: the deck sessions this app created are not
      // candidates (linking a deck to another deck's session makes no sense).
      setSessions(all.filter((s) => !s.key.startsWith(SLOT_PREFIX)))
    } catch (e) {
      setPickError(e instanceof Error ? e.message : String(e))
      setSessions([])
    }
  }, [api])

  const link = useCallback(async () => {
    if (!deck || !choice) return
    writeLink(deck.path, choice)
    setPicking(false)
    await start()
  }, [deck, choice, start])

  const unlink = useCallback(() => {
    if (!deck) return
    writeLink(deck.path, null)
    setLookup((k) => k + 1)
  }, [deck])

  // A drafting session usually has a wider project folder than the deck; the
  // agent still gets absolute paths, so this is a note, not an error.
  const linkedProjectDiffers = linked && !!deck && !!slotProject && slotProject !== deck.path

  const picker = picking && deck && (
    <div className="flex flex-col gap-2 text-[12px] rounded-md border border-border p-2 mt-1" data-testid="chat-link-picker">
      <div className="text-muted">{t('chat.link.pick')}</div>
      {sessions === null && <Spinner />}
      {pickError && (
        <div style={{ color: 'var(--danger)' }} role="alert">
          {pickError}
        </div>
      )}
      {sessions && sessions.length === 0 && !pickError && <div className="text-muted">{t('chat.link.none')}</div>}
      {sessions && sessions.length > 0 && (
        <div className="flex flex-col gap-1 overflow-y-auto" style={{ maxHeight: 180 }} role="radiogroup" aria-label={t('chat.link.pick')}>
          {sessions.map((s) => (
            <label key={s.key} className="flex items-start gap-2 cursor-pointer rounded-md px-1 py-0.5 hover:bg-bg-hover">
              <input type="radio" name="hs-link-session" value={s.key} checked={choice === s.key} onChange={() => setChoice(s.key)} className="mt-0.5" />
              <span className="min-w-0 flex flex-col">
                <span className="text-text-strong truncate">{s.title || s.key}</span>
                <span className="text-muted truncate">
                  {t('chat.link.messages', { count: s.messages ?? 0 })}
                  {s.agent ? ` | ${s.agent}` : ''}
                  {s.project ? ` | ${s.project}` : ''}
                </span>
              </span>
            </label>
          ))}
        </div>
      )}
      <div className="flex gap-1">
        <SmallBtn onClick={() => void link()} disabled={!choice} active={!!choice} data-testid="chat-link-confirm">
          {t('chat.link.confirm')}
        </SmallBtn>
        <SmallBtn onClick={() => setPicking(false)}>{t('chat.link.cancel')}</SmallBtn>
      </div>
    </div>
  )

  return (
    <div className="hs-fill min-h-0 flex flex-col" data-testid="deck-chat" data-status={status} data-linked={linked ? '1' : '0'}>
      <div className="flex items-center gap-2 flex-none">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="deck-chat-body"
          title={t('chat.tagline')}
          className="flex-1 min-w-0 flex items-center gap-2 py-1 px-1 -mx-1 rounded-md text-[15px] font-semibold text-text-strong hover:bg-bg-hover cursor-pointer bg-transparent border-0 text-left"
        >
          <span
            aria-hidden
            className="inline-flex items-center justify-center w-5 h-5 text-[14px] text-muted transition-transform"
            style={{ transform: open ? 'rotate(90deg)' : 'none' }}
          >
            ▸
          </span>
          {t('panel.chat')}

        </button>
        <div className="flex gap-1 items-center flex-none">
          {status === 'checking' && <Spinner />}
          {deck && status !== 'checking' && (
            <SmallBtn onClick={() => void openPicker()} title={t('chat.link.hint')} data-testid="chat-link">
              {t('chat.link')}
            </SmallBtn>
          )}
          {slotKey && (
            <SmallBtn onClick={() => navigate(`/chat?sid=${encodeURIComponent(slotKey)}`)} title={t('chat.open_full_hint')}>
              {t('chat.open_full')} ↗
            </SmallBtn>
          )}
        </div>
      </div>
      {open && (
        <div id="deck-chat-body" className="hs-fill min-h-0 flex flex-col mt-1">
          {picker}
          {deck && linked && status === 'ready' && (
            <div className="flex items-center gap-2 text-[12px] text-muted flex-none" data-testid="chat-linked">
              <span className="truncate">{t('chat.linked', { title: slotTitle })}</span>
              {linkedProjectDiffers && <span className="truncate">{t('chat.linked.project_differs')}</span>}
              <SmallBtn onClick={unlink} data-testid="chat-unlink">
                {t('chat.unlink')}
              </SmallBtn>
            </div>
          )}
          {deck && toolbar}
          {!deck && <p className="text-sm text-muted">{t('panel.chat.empty')}</p>}
          {deck && status === 'none' && (
            <div className="flex flex-col items-start gap-2">
              <p className="text-sm text-muted">{t('chat.none', { name: deck.name })}</p>
              <SmallBtn onClick={() => void start()}>{t('chat.start')}</SmallBtn>
            </div>
          )}
          {deck && status === 'error' && (
            <div className="text-[12px]" style={{ color: 'var(--danger)' }} role="alert">
              {t('chat.failed')}
              <span className="block text-muted break-all">{error}</span>
              <SmallBtn onClick={() => void start()} className="mt-1">{t('chat.retry')}</SmallBtn>
            </div>
          )}
          {deck && status === 'ready' && slotKey && (
            <div className="hs-fill min-h-0 flex flex-col" data-testid="deck-chat-embed" data-slot={slotKey}>
              <ChatEmbed slotKey={slotKey} frameless startAtBottom placeholder={t('chat.placeholder', { name: deck.name })} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
