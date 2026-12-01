import { useAppApi } from '@kirocrew/app-sdk'
import { useEffect, useState } from 'react'
import { type InstalledAgent, listAgents, readAgentPref, writeAgentPref } from '../chat'

type T = (key: string, vars?: Record<string, string | number>) => string

/**
 * Which agent NEW deck sessions are created with. The dashboard fixes a
 * session's agent at creation, so changing this affects sessions created from
 * now on; existing deck sessions keep theirs. Empty means the dashboard's
 * default agent, exactly as before this control existed.
 */
export function AgentPicker({ t }: { t: T }) {
  const api = useAppApi()
  const [agents, setAgents] = useState<InstalledAgent[] | null>(null)
  const [value, setValue] = useState(readAgentPref)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    listAgents(api)
      .then((list) => {
        if (!cancelled) setAgents(list)
      })
      .catch(() => {
        if (!cancelled) {
          setAgents([])
          setFailed(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [api])

  // A saved name whose agent is gone still shows, marked, so the user sees why
  // new sessions fall back and can clear it.
  const known = agents?.some((a) => a.name === value) ?? true
  const names = agents ? agents.map((a) => a.name) : []
  if (value && agents && !known) names.push(value)

  return (
    <label className="inline-flex items-center gap-1" title={t('agent.hint')}>
      <span className="text-muted">{t('agent.label')}</span>
      <select
        className="rounded-md border border-border px-1 py-0.5 text-[12px]"
        style={{ background: 'var(--bg)', color: 'var(--text)', maxWidth: 180 }}
        value={value}
        disabled={agents === null}
        onChange={(e) => {
          setValue(e.target.value)
          writeAgentPref(e.target.value)
        }}
        data-testid="agent-picker"
        aria-label={t('agent.label')}
      >
        <option value="">{failed ? t('agent.default_unavailable') : t('agent.default')}</option>
        {names.map((n) => (
          <option key={n} value={n}>
            {n}
            {agents && !agents.some((a) => a.name === n) ? ` (${t('agent.missing')})` : ''}
          </option>
        ))}
      </select>
    </label>
  )
}
