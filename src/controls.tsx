import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronDown, Volume2 } from 'lucide-react'
import { keyName, keys, type DisplayMode } from './theory'
import { modes, useMusic } from './state'

type ActionProps = {
  children: ReactNode
  onClick: () => void
  className?: string
  disabled?: boolean
  selected?: boolean
  expanded?: boolean
  label?: string
}

export function Action({ children, onClick, className = '', disabled, selected, expanded, label }: ActionProps) {
  return <span role="button" aria-label={label} aria-pressed={selected} aria-expanded={expanded}
    aria-disabled={disabled} tabIndex={disabled ? -1 : 0} className={`action ${className}`}
    onClick={() => !disabled && onClick()}
    onKeyDown={e => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      if (!disabled && !e.repeat) onClick()
    }}>{children}</span>
}

export function Choices<T extends string>({ label, options, value, change }: {
  label: string; options: Partial<Record<T, string>>; value: T; change: (v: T) => void
}) {
  return <div className="row choices" role="group" aria-label={label}>
    <span>{label}</span>
    {(Object.keys(options) as T[]).map(k => <Action key={k} selected={value === k} onClick={() => change(k)}>
      {value === k && <Check size={15} />}{options[k]}
    </Action>)}
  </div>
}

export function taughtModes(guided: string[]) {
  return {
    noteName: modes.noteName,
    ...(guided.includes('0.1') && { solfege: modes.solfege, degree: modes.degree }),
    ...(guided.includes('0.3') && { interval: modes.interval }),
  }
}

function Menu({ name, value, children }: { name: string; value: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    function close(e: Event) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
    }
  }, [open])
  return <div ref={ref} className="menu" onKeyDown={e => {
    if (e.key === 'Escape') {
      setOpen(false)
      ref.current?.querySelector<HTMLElement>('[role=button]')?.focus()
    }
  }}>
    <Action expanded={open} onClick={() => setOpen(!open)}>
      {name} {value}<ChevronDown size={14} />
    </Action>
    {open && <div className="popover" onClick={() => setOpen(false)}>{children}</div>}
  </div>
}

export function Toolbar({ lab }: { lab: boolean }) {
  const { music, patch, progress, audio, sampler } = useMusic()
  const { volume, key, displayMode } = music
  const taughtKey = progress.guided.includes('0.1')
  const choices = Object.keys(taughtModes(progress.guided)) as DisplayMode[]
  const status = { idle: '待加载', loading: '加载中', ready: '已就绪', error: '失败 · 重试' }[audio.sampleStatus]
  const changeVolume = (by: number) => patch({ volume: Math.min(1, Math.max(0, Math.round(volume * 10 + by) / 10)) })
  return <div className="toolbar">
    {lab && taughtKey && <Menu name="调性" value={keyName(key)}>
      {keys.map(k => <Action key={keyName(k)} selected={keyName(key) === keyName(k)}
        onClick={() => patch({ key: k })}>{keyName(key) === keyName(k) && '✓ '}{keyName(k)}</Action>)}
    </Menu>}
    {lab && choices.length > 1 && <Menu name="显示" value={modes[displayMode]}>
      {choices.map(m => <Action key={m} selected={displayMode === m} onClick={() => patch({ displayMode: m })}>
          {m === displayMode && '✓ '}{modes[m]}</Action>)}
    </Menu>}
    <div className="row volume">
      <Volume2 size={17} /><span>音量</span>
      <Action label="减小音量" disabled={volume === 0} onClick={() => changeVolume(-1)}>−</Action>
      <span>{Math.round(volume * 100)}%</span>
      <Action label="增大音量" disabled={volume === 1} onClick={() => changeVolume(1)}>+</Action>
    </div>
    <div className={`sound ${audio.sampleStatus}`} role="status">
      {audio.sampleStatus === 'error'
        ? <Action onClick={() => sampler.preload(key)}>采样{status}</Action>
        : <>{audio.message.includes('备用') ? '备用采样' : '采样'}{status}</>}
    </div>
  </div>
}
