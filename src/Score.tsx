import { useEffect, useState, type ReactNode } from 'react'
import { chordHold } from './audio'
import { Action } from './controls'
import { useMusic } from './state'
import { candidates, enharmonics, fullName, id, letterIndex, locationName, octave, pc, pitch, scale, signature, spell, voice, withCSolfege, type Key, type Position } from './theory'
import type { StaffTone } from './courses'

const top = 108
const tab = 232
const bottom = top + 48
const marks: Record<string, string> = { '♯': '\uE262', '♭': '\uE260', '': '\uE261', '♯♯': '\uE263', '♭♭': '\uE264' }

function SymbolTarget({ x, y, active, name, click, hit, children }: {
  x: number; y: number; active: boolean; name: string; click?: () => void; hit?: number; children: ReactNode
}) {
  return <g transform={`translate(${x}, ${y})`} className={`symbol ${active ? 'active' : ''}`}
    role={click ? 'button' : undefined} tabIndex={click ? 0 : undefined} aria-label={name}
    onClick={click} onKeyDown={e => {
      if (click && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); click() }
    }}>
    <rect x={hit ? -hit : -16} y={hit ? -hit / 2 : -16} width={hit ? hit * 2 : 32} height={hit ?? 32} fill="transparent" />
    {children}
  </g>
}

export function Score({ readOnly = false, cSolfege = false }: { readOnly?: boolean; cSolfege?: boolean }) {
  const { music, patch, play, audio, progress } = useMusic()
  const { selection, key, start, spellings, focus } = music
  const [choosing, setChoosing] = useState<string>()
  const current = selection.find(p => id(p) === choosing)
  const count = signature(key)
  const keyY = count > 0 ? [0, 3, -1, 2, 5, 1, 4] : [4, 1, 5, 2, 6, 3, 7]
  const notes = scale(key)
  const first = 105 + Math.abs(count) * 14
  // Align a chord on one beat. Additional notes on the same string need a new beat.
  const beats: Position[][] = []
  for (const p of selection) {
    const beat = beats.find(group => group.every(n => n.string !== p.string))
    if (beat) beat.push(p)
    else beats.push([p])
  }
  const width = Math.max(readOnly ? 390 : 580, first + beats.length * 105)
  const accidentals = new Map<number, string>()
  const positions = beats.flatMap((beat, i) => {
    const x = first + (width - first - 30) * (i + 0.5) / beats.length
    let previous = Infinity
    let shifted = false
    let accidentalY = Infinity
    let lane = 0
    return [...beat].sort((a, b) => pitch(a) - pitch(b)).map(p => {
      const written = pitch(p) + 12
      const name = spell(written, key, spellings)
      const line = octave(written, name) * 7 + letterIndex(name)
      const y = bottom - (line - 30) * 6
      const prior = accidentals.get(line) ?? notes.find(n => n[0] === name[0])
      const mark = prior !== name ? marks[name.slice(1)] : ''
      accidentals.set(line, name)
      if (mark) {
        lane = accidentalY - y < 34 ? lane + 1 : 0
        accidentalY = y
      }
      const duplicate = previous === y
      shifted = previous - y <= 6 && !shifted
      previous = y
      const ledgers = []
      for (let l = top - 12; l >= y; l -= 12) ledgers.push(l)
      for (let l = bottom + 12; l <= y; l += 12) ledgers.push(l)
      return { x, y, p, mark, lane, ledgers, duplicate, offset: shifted ? 14 : 0 }
    })
  })

  function locate(p: Position, viaStaff: boolean) {
    const options = candidates(pitch(p), start)
    const preferred = options.find(n => !selection.some(other => id(other) === id(n) && id(other) !== id(p)))
    const next = viaStaff && preferred ? preferred : p
    patch({ selection: selection.map(n => id(n) === id(p) ? next : n), focus: next })
    setChoosing(viaStaff && options.length > 1 ? id(next) : undefined)
    play([next], 'single')
  }

  const active = (p: Position) => audio.playing.length ? audio.playing.includes(id(p)) : !!focus && id(focus) === id(p)
  return <div className="score">
    <div className="score-scroll">
      <svg viewBox={`0 0 ${width} 345`} style={{ minWidth: readOnly ? 0 : width }} aria-label="高音谱表与六线谱">
        {Array.from({ length: 11 }, (_, i) => {
          const y = i < 5 ? top + 12 * i : tab + 19 * (i - 5)
          return <path key={i} d={`M10 ${y}H${width - 10}`} stroke="currentColor" />
        })}
        {[10, width - 10].map(x => <path key={x} d={`M${x} ${top}V${tab + 95}`} stroke="currentColor" strokeWidth="2" />)}
        <text className="glyph" x="20" y={bottom - 12}>{'\uE050'}</text>
        {keyY.slice(0, Math.abs(count)).map((step, i) => <text key={i} className="glyph"
          x={63 + i * 14} y={top + step * 6}>{marks[count > 0 ? '♯' : '♭']}</text>)}
        {['T', 'A', 'B'].map((c, i) => <text key={c} x="26" y={tab + 27 + i * 26} className="tab">{c}</text>)}
        {!selection.length && <text x={first} y="198">点选指板上的音，在这里对照两种记谱。</text>}
        {positions.map(({ x, y, p, mark, lane, ledgers, duplicate, offset }) =>
          <g key={id(p)}>
            {ledgers.map(l => <path key={l} d={`M${x + offset - 12} ${l}h24`} stroke="currentColor" />)}
            {mark && <text className="glyph" x={x - 26 - lane * 14} y={y}>{mark}</text>}
            {!duplicate && <SymbolTarget x={x + offset} y={y}
              name={`记谱音 ${cSolfege ? withCSolfege(fullName(pitch(p) + 12, key, spellings), pitch(p) + 12, key, spellings) : fullName(pitch(p) + 12, key, spellings)}`}
              active={selection.some(n => pitch(n) === pitch(p) && active(n))}
              click={readOnly ? () => play([p], 'single') : () => locate(p, true)}>
              <ellipse rx="8" ry="5.6" transform="rotate(-18)" />
              <path d="M7 0v-33" stroke="currentColor" strokeWidth="1.6" />
            </SymbolTarget>}
            <SymbolTarget x={x} y={tab + (p.string - 1) * 19} name={`六线谱 ${locationName(p)}`}
              active={active(p)} click={readOnly ? () => play([p], 'single') : () => locate(p, false)}>
              <rect x="-12" y="-9" width="24" height="18" className="tab-bg" />
              <text textAnchor="middle" y="6" fontWeight="bold">{p.fret}</text>
            </SymbolTarget>
          </g>)}
      </svg>
    </div>
    <div className="row captions">{selection.map(p => <span key={id(p)} className={active(p) ? 'highlight' : ''}>
      {active(p) && '✓ '}记谱 {cSolfege ? withCSolfege(fullName(pitch(p) + 12, key, spellings), pitch(p) + 12, key, spellings) : fullName(pitch(p) + 12, key, spellings)} · 实际 {cSolfege ? withCSolfege(fullName(pitch(p), key, spellings), pitch(p), key, spellings) : fullName(pitch(p), key, spellings)}
    </span>)}</div>
    {current && <div className="row">
      同音弦位
      {candidates(pitch(current), start).map(p => <Action key={id(p)} selected={id(p) === id(current)}
        disabled={id(p) !== id(current) && selection.some(s => id(s) === id(p))}
        onClick={() => {
          patch({ selection: selection.map(n => id(n) === id(current) ? p : n), focus: p })
          play([p], 'single')
          setChoosing(undefined)
        }}>{locationName(p)}</Action>)}
    </div>}
    {!readOnly && focus && progress.guided.includes('0.2') && <div className="row">
      等音拼写
      {enharmonics(pitch(focus)).map(name => <Action key={name} selected={spell(pitch(focus), key, spellings) === name}
        onClick={() => patch({ spellings: { ...spellings, [pc(pitch(focus))]: name } })}>{name}</Action>)}
    </div>}
  </div>
}

function staffY(tone: StaffTone, concertBottom: number) {
  const line = octave(tone.midi, tone.name) * 7 + letterIndex(tone.name)
  return concertBottom - (line - 30) * 6
}

function ledgersFor(y: number, concertTop: number, concertBottom: number) {
  const ledgers = []
  for (let l = concertTop - 12; l >= y; l -= 12) ledgers.push(l)
  for (let l = concertBottom + 12; l <= y; l += 12) ledgers.push(l)
  return ledgers
}

export function ConcertScore({ tones, keySig, harmony }: { tones: StaffTone[]; keySig?: Key; harmony?: boolean }) {
  const { play, playChord, audio } = useMusic()
  const [hearing, setHearing] = useState<number[]>([])
  const [phase, setPhase] = useState<'idle' | 'split' | 'block'>('idle')
  const key = keySig ?? { tonic: 'C', mode: 'major' as const }
  const count = signature(key)
  const keyY = count > 0 ? [0, 3, -1, 2, 5, 1, 4] : [4, 1, 5, 2, 6, 3, 7]
  const scaleNotes = scale(key)
  const first = 105 + Math.abs(count) * 14
  const stacked = !!harmony && tones.length > 1
  const width = Math.max(390, first + Math.max(1, tones.length) * 70 + (stacked ? 120 : 0))
  const concertTop = 56
  const concertBottom = concertTop + 48
  const chordX = width - 58
  const melodyEnd = stacked ? chordX - 54 : width - 30
  const accidentals = new Map<number, string>()
  const positions = tones.map((tone, i) => {
    const x = first + (melodyEnd - first) * (i + 0.5) / Math.max(1, tones.length)
    const y = staffY(tone, concertBottom)
    const prior = accidentals.get(octave(tone.midi, tone.name) * 7 + letterIndex(tone.name))
      ?? scaleNotes.find(n => n[0] === tone.name[0])
    const mark = prior !== tone.name ? marks[tone.name.slice(1)] ?? marks[tone.name.slice(1, 2)] ?? '' : ''
    accidentals.set(octave(tone.midi, tone.name) * 7 + letterIndex(tone.name), tone.name)
    return { x, y, tone, mark, ledgers: ledgersFor(y, concertTop, concertBottom), offset: 0, lane: 0 }
  })
  const chordAccidentals = new Map<number, string>()
  const chordNotes = stacked ? [...tones].sort((a, b) => a.midi - b.midi).map(tone => {
    const y = staffY(tone, concertBottom)
    const line = octave(tone.midi, tone.name) * 7 + letterIndex(tone.name)
    const prior = chordAccidentals.get(line) ?? scaleNotes.find(n => n[0] === tone.name[0])
    const mark = prior !== tone.name ? marks[tone.name.slice(1)] ?? marks[tone.name.slice(1, 2)] ?? '' : ''
    chordAccidentals.set(line, tone.name)
    return { y, tone, mark, ledgers: ledgersFor(y, concertTop, concertBottom), offset: 0, lane: 0 }
  }) : []
  let previousY = Infinity
  let shifted = false
  for (const note of chordNotes) {
    note.offset = previousY - note.y <= 6 && !shifted ? 14 : 0
    shifted = note.offset > 0
    previousY = note.y
  }
  let accidentalY = Infinity
  let lane = 0
  for (const note of [...chordNotes].reverse()) {
    if (!note.mark) continue
    lane = accidentalY - note.y < 34 ? lane + 1 : 0
    accidentalY = note.y
    note.lane = lane
  }
  const chordYs = chordNotes.map(note => note.y)
  const stemUp = !chordYs.length || Math.max(...chordYs) - (concertTop + 24) > (concertTop + 24) - Math.min(...chordYs)
  const ink = [
    concertTop - 28, concertBottom + 24,
    ...positions.flatMap(({ y, mark, ledgers }) => [y - 36, y + 12, ...ledgers, ...(mark ? [y - 22, y + 18] : [])]),
    ...chordNotes.flatMap(({ y, mark, ledgers }) => [stemUp ? y - 36 : y + 36, y + 12, y - 12, ...ledgers, ...(mark ? [y - 22, y + 18] : [])]),
  ]
  const viewTop = Math.min(...ink) - 8
  const viewHeight = Math.max(...ink) - viewTop + 8
  const sounding = (tone: StaffTone) => hearing.includes(tone.midi) && audio.playing.includes(id(voice(tone.midi)))
  useEffect(() => {
    if (phase !== 'split' || !stacked) return
    const timer = window.setTimeout(() => setPhase('block'), chordHold(tones.length) * 1000)
    return () => clearTimeout(timer)
  }, [phase, stacked, tones.length])
  function hear(tone: StaffTone) {
    setPhase('idle')
    setHearing([tone.midi])
    play([voice(tone.midi)], 'single')
  }
  function hearAll() {
    setHearing(tones.map(tone => tone.midi))
    const notes = tones.map(tone => voice(tone.midi))
    if (harmony) {
      setPhase('split')
      playChord(notes)
    } else play(notes, tones.length > 1 ? 'arpeggio' : 'single')
  }
  const splitActive = (tone: StaffTone) => sounding(tone) && phase !== 'block'
  const blockActive = (tone: StaffTone) => sounding(tone) && phase === 'block'
  return <div className="score concert">
    <div className="score-scroll">
      <svg viewBox={`0 ${viewTop} ${width} ${viewHeight}`} aria-label="五线谱">
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M10 ${concertTop + 12 * i}H${width - 10}`} stroke="currentColor" />)}
        {[10, width - 10].map(x => <path key={x} d={`M${x} ${concertTop}V${concertBottom}`} stroke="currentColor" strokeWidth="2" />)}
        <text className="glyph" x="20" y={concertBottom - 12}>{'\uE050'}</text>
        {keyY.slice(0, Math.abs(count)).map((step, i) => <text key={i} className="glyph"
          x={63 + i * 14} y={concertTop + step * 6}>{marks[count > 0 ? '♯' : '♭']}</text>)}
        {!tones.length && <text x={first} y={concertBottom + 8}>本课用五线谱对照音名与音程。</text>}
        {positions.map(({ x, y, tone, mark, ledgers }) =>
          <g key={`${tone.midi}-${tone.name}-${x}`}>
            {ledgers.map(l => <path key={l} d={`M${x - 12} ${l}h24`} stroke="currentColor" />)}
            {mark && <text className="glyph" x={x - 26} y={y}>{mark}</text>}
            <SymbolTarget x={x} y={y} name={`谱音 ${tone.name}`} active={splitActive(tone)} click={() => hear(tone)}>
              <ellipse rx="8" ry="5.6" transform="rotate(-18)" />
              <path d="M7 0v-33" stroke="currentColor" strokeWidth="1.6" />
            </SymbolTarget>
          </g>)}
        {!!chordNotes.length && <g>
          {stemUp
            ? <path d={`M${chordX + 7} ${Math.max(...chordYs)}V${Math.min(...chordYs) - 33}`} stroke="currentColor" strokeWidth="1.6" />
            : <path d={`M${chordX - 7} ${Math.min(...chordYs)}V${Math.max(...chordYs) + 33}`} stroke="currentColor" strokeWidth="1.6" />}
          {chordNotes.map(({ y, tone, mark, ledgers, offset, lane }) =>
            <g key={`chord-${tone.midi}-${tone.name}`}>
              {ledgers.map(l => <path key={l} d={`M${chordX + offset - 12} ${l}h24`} stroke="currentColor" />)}
              {mark && <text className="glyph" x={chordX - 26 - lane * 14} y={y}>{mark}</text>}
              <SymbolTarget x={chordX + offset} y={y} hit={10} name={`柱式 ${tone.name}`} active={blockActive(tone)} click={() => hear(tone)}>
                <ellipse rx="8" ry="5.6" transform="rotate(-18)" />
              </SymbolTarget>
            </g>)}
        </g>}
      </svg>
    </div>
    <div className="row captions">
      {tones.map(tone => <span key={`${tone.midi}-${tone.name}`} className={sounding(tone) ? 'highlight' : ''}>{tone.name}</span>)}
      {!!tones.length && <Action onClick={hearAll}>播放这行谱</Action>}
    </div>
  </div>
}
