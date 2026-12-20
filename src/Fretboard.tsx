import { useEffect, useRef, type CSSProperties } from 'react'
import { Action } from './controls'
import { useMusic } from './state'
import { frets, fullName, id, label, locationName, noteValue, pc, pitch, scale, strings, type Position } from './theory'

type BoardProps = {
  target?: Position
  onPick?: (p: Position) => void
  max?: number
  showNames?: boolean
  showScale?: boolean
  showWindow?: boolean
  chordTones?: number[]
  locked?: boolean
}
const dots = [3, 5, 7, 9, 12, 15, 17, 19]

export function Fretboard({ target, onPick, max = 19, showNames = true, showScale, showWindow, chordTones, locked }: BoardProps) {
  const { music, audio, toggle } = useMusic()
  const { key, selection, start, spellings, displayMode, pitchSet } = music
  const tones = scale(key).map(name => pc(noteValue(name)))
  const root = pitchSet.length ? Math.min(...pitchSet) : 60 + pc(noteValue(key.tonic))
  const columns = frets.slice(0, max + 1)
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const cell = scroll.current?.querySelector<HTMLElement>('.target')
    if (cell && scroll.current) scroll.current.scrollLeft = cell.offsetLeft - scroll.current.clientWidth / 2
  }, [target])

  return <div className="board-scroll" ref={scroll}>
    <div className={`board ${max === 0 ? 'open-only' : ''} ${displayMode === 'interval' || chordTones ? 'long-labels' : ''}`}
      style={{ '--columns': columns.length } as CSSProperties}>
      <div className="string-row numbers">
        <span>弦</span>
        {columns.map(fret => <span key={fret}>{fret || '空弦'}{dots.includes(fret) && <i>{fret === 12 ? '••' : '•'}</i>}</span>)}
      </div>
      {strings.map(string => <div key={string} className="string-row wire"
        style={{ '--weight': `${0.8 + string * 0.31}px` } as CSSProperties}>
        <b>{string}</b>
        {columns.map(fret => {
          const p = { string, fret }
          const n = pitch(p)
          const selected = selection.some(s => id(s) === id(p))
          const focused = music.focus && id(music.focus) === id(p)
          const active = target && id(target) === id(p)
          const playing = audio.playing.includes(id(p))
          const degree = tones.indexOf(pc(n))
          const tone = chordTones?.indexOf(pc(n)) ?? -1
          const within = fret >= start && fret < start + 5
          const show = showNames || active || selected || (showScale && degree >= 0) || tone >= 0
          const text = label(n, key, onPick ? 'noteName' : displayMode, root, spellings)
          const classes = ['cell', active && 'target', playing && 'playing', focused && 'focused',
            showScale && (degree < 0 ? 'outside' : 'inside'), tone >= 0 && 'chord-tone',
            showWindow && (within ? 'within' : fret >= start + 5 && fret < start + 7 && 'extended'),
          ].filter(Boolean).join(' ')
          return <Action key={fret} className={classes} disabled={locked} selected={selected}
            label={`${active ? '目标 ' : ''}${locationName(p)} ${fullName(n, key, spellings)}`}
            onClick={() => (onPick ?? toggle)(p)}>
            <span data-degree={showScale ? degree + 1 : undefined}>
              {active && !selected && '◎'}{selected && <i>✓</i>}{show && text}
              {tone >= 0 && <sup>{tone * 2 + 1}</sup>}
            </span>
          </Action>
        })}
      </div>)}
    </div>
  </div>
}

export function Selection() {
  const { music, audio } = useMusic()
  return <div className="selection" aria-live="polite">
    {music.selection.length > 0 && <span>已选　{music.selection.map(p =>
      `${locationName(p)} · ${fullName(pitch(p), music.key, music.spellings)}`).join('　/　')}</span>}
    {audio.message && <span className={audio.sampleStatus === 'error' ? 'wrong' : ''}>{audio.message}</span>}
  </div>
}
