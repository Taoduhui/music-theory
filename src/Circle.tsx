import { Action } from './controls'
import { useMusic } from './state'
import { fifths, keyName, keys, midiOf, scale, signature, voice, type Key } from './theory'

const width = 1180
const height = 1180
const cx = 590
const cy = 560
const radius = 390
const marks: Record<string, string> = { '♯': '\uE262', '♭': '\uE260' }
const twins: Record<string, { major: string; minor: string }> = {
  B: { major: 'C♭', minor: 'A♭' },
  'F♯': { major: 'G♭', minor: 'E♭' },
  'D♭': { major: 'C♯', minor: 'A♯' },
}

function polar(distance: number, angle: number) {
  return { x: cx + distance * Math.cos(angle), y: cy + distance * Math.sin(angle) }
}

function altered(key: Key) {
  const count = signature(key)
  if (!count) return []
  const letters = count > 0 ? 'FCGDAEB' : 'BEADGCF'
  const sign = count > 0 ? '♯' : '♭'
  return [...letters.slice(0, Math.abs(count))].map(letter => letter + sign)
}

function mark(key: Key) {
  const notes = altered(key)
  return notes.length ? notes.join(' ') : '空'
}

function relativeOf(key: Key) {
  return keys.find(item => item.mode !== key.mode && signature(item) === signature(key))
}

function parallelOf(key: Key) {
  return keys.find(item => item.tonic === key.tonic && item.mode !== key.mode)
}

function majorOf(tonic: string): Key {
  return keys.find(item => item.tonic === tonic && item.mode === 'major') ?? { tonic, mode: 'major' }
}

function scaleVoices(key: Key) {
  const names = scale(key)
  let oct = 4
  let previous = -1
  return [...names, names[0]].map((name, index) => {
    const letter = 'CDEFGAB'.indexOf(name[0])
    if (index > 0 && letter <= previous) oct += 1
    previous = letter
    return voice(midiOf(name, oct))
  })
}

function MiniStaff({ keySig, x, y, staffWidth = 148, stepX = 12, onPlay }: {
  keySig: Key; x: number; y: number; staffWidth?: number; stepX?: number; onPlay: () => void
}) {
  const count = signature(keySig)
  const steps = count > 0 ? [0, 3, -1, 2, 5, 1, 4] : [4, 1, 5, 2, 6, 3, 7]
  const gap = 7
  const names = altered(keySig)
  return <g className="mini-staff" role="button" tabIndex={0}
    aria-label={`播放 ${keyName(keySig)} 音阶`}
    onClick={onPlay} onKeyDown={event => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      onPlay()
    }}>
    <rect x={x - 4} y={y - 10} width={staffWidth + 8} height="62" fill="transparent" />
    {Array.from({ length: 5 }, (_, i) =>
      <path key={i} d={`M${x} ${y + i * gap}H${x + staffWidth}`} stroke="currentColor" strokeWidth="1" />)}
    <text className="glyph" x={x + 2} y={y + 26}>{'\uE050'}</text>
    {steps.slice(0, Math.abs(count)).map((step, i) =>
      <text key={i} className="glyph" x={x + 28 + i * stepX} y={y + step * 3.5}>{marks[count > 0 ? '♯' : '♭']}</text>)}
    <text className="sig" x={x + staffWidth / 2} y={y + 50} textAnchor="middle">{names.length ? names.join(' ') : '空'}</text>
  </g>
}

function KeyButton({ keySig, x, y, label, kind, pressed, onPick, hit = 156 }: {
  keySig: Key; x: number; y: number; label: string; kind: 'major' | 'minor'; pressed: boolean; onPick: () => void; hit?: number
}) {
  return <g className={`key-name ${kind} ${pressed ? 'pressed' : ''}`} role="button" tabIndex={0}
    aria-pressed={pressed} aria-label={`${keyName(keySig)} · ${mark(keySig)}`}
    onClick={onPick} onKeyDown={event => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      onPick()
    }}>
    <rect x={x - hit / 2} y={y - 13} width={hit} height="24" fill="transparent" />
    <text x={x} y={y + 4}>{label}</text>
  </g>
}

function minorOf(tonic: string): Key {
  return keys.find(item => item.tonic === tonic && item.mode === 'minor') ?? { tonic, mode: 'minor' }
}

export function Circle() {
  const { music, patch, play } = useMusic()
  function hear(key: Key) {
    patch({ key })
    play(scaleVoices(key), 'arpeggio')
  }
  const ring = fifths()
  const current = music.key
  const changed = altered(current)
  const relative = relativeOf(current)
  const parallel = parallelOf(current)
  const pair = signature(current)
  return <div className="circle">
    <p>从正上方的 C 往右走，每一格多一个升号；往左走，每一格多一个降号。点调名，下面会换成这个调。点中间那行小谱，可以听这个调的音阶。最底下三格里，同一个音高有两种写法，所以放在一起。</p>
    <svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label="五度圈">
      <text className="dir" x={cx - 198} y="36" textAnchor="end">逆时针 · 加降号</text>
      <text className="dir" x={cx + 198} y="36">顺时针 · 加升号</text>
      <circle className="ring" cx={cx} cy={cy} r="148" />
      <text className="hub" x={cx} y={cy - 8}>五度圈</text>
      <text className="hub-sub" x={cx} y={cy + 16}>{keyName(current)}</text>
      {ring.map((tonic, index) => {
        const key = majorOf(tonic)
        const minor = relativeOf(key)
        const twin = twins[tonic]
        const otherMajor = twin ? majorOf(twin.major) : undefined
        const otherMinor = twin ? minorOf(twin.minor) : undefined
        const selected = signature(key) === pair || (!!otherMajor && signature(otherMajor) === pair)
        const angle = -Math.PI / 2 + index * Math.PI / 6
        const at = polar(twin ? radius + 36 : radius, angle)
        const boxW = 176
        const boxH = twin ? 292 : 156
        const left = at.x - boxW / 2
        const top = at.y - boxH / 2
        if (twin && minor && otherMajor && otherMinor) {
          return <g key={tonic} className={`cell ${selected ? 'selected' : ''}`}>
            <rect className="card" x={left} y={top} width={boxW} height={boxH} rx="4" />
            <KeyButton keySig={key} x={at.x} y={top + 18} label={`${tonic} 大调`} kind="major"
              pressed={current.tonic === key.tonic && current.mode === 'major'}
              onPick={() => patch({ key })} />
            <MiniStaff keySig={key} x={at.x - 74} y={top + 40} onPlay={() => hear(key)} />
            <KeyButton keySig={minor} x={at.x} y={top + 112} label={`${minor.tonic} 小调`} kind="minor"
              pressed={current.tonic === minor.tonic && current.mode === 'minor'}
              onPick={() => patch({ key: minor })} />
            <KeyButton keySig={otherMajor} x={at.x} y={top + 148} label={`${twin.major} 大调`} kind="major"
              pressed={current.tonic === otherMajor.tonic && current.mode === 'major'}
              onPick={() => patch({ key: otherMajor })} />
            <MiniStaff keySig={otherMajor} x={at.x - 74} y={top + 170} onPlay={() => hear(otherMajor)} />
            <KeyButton keySig={otherMinor} x={at.x} y={top + 248} label={`${twin.minor} 小调`} kind="minor"
              pressed={current.tonic === otherMinor.tonic && current.mode === 'minor'}
              onPick={() => patch({ key: otherMinor })} />
          </g>
        }
        return <g key={tonic} className={`cell ${selected ? 'selected' : ''}`}>
          <rect className="card" x={left} y={top} width={boxW} height={boxH} rx="4" />
          <KeyButton keySig={key} x={at.x} y={top + 18} label={`${tonic} 大调`} kind="major"
            pressed={current.tonic === key.tonic && current.mode === 'major'}
            onPick={() => patch({ key })} />
          <MiniStaff keySig={key} x={at.x - 74} y={top + 42} onPlay={() => hear(key)} />
          {minor && <KeyButton keySig={minor} x={at.x} y={top + 128} label={`${minor.tonic} 小调`} kind="minor"
            pressed={current.tonic === minor.tonic && current.mode === 'minor'}
            onPick={() => patch({ key: minor })} />}
        </g>
      })}
    </svg>
    <div className="circle-read">
      <p>现在是 {keyName(current)}。{changed.length ? `调号把 ${changed.join('、')} ${signature(current) > 0 ? '升高' : '降低'}。` : '调号是空的，七个字母都按原样来弹。'}</p>
      <p>音阶是 {scale(current).join('、')}。</p>
      {relative && <p>关系调是 {keyName(relative)}，用的是同一套调号，中心音不同。</p>}
      {parallel && <p>平行调是 {keyName(parallel)}，主音相同，调号不同。</p>}
      <div className="row">
        {relative && <Action onClick={() => patch({ key: relative })}>改看关系调 {keyName(relative)}</Action>}
        {parallel && <Action onClick={() => patch({ key: parallel })}>改看平行调 {keyName(parallel)}</Action>}
      </div>
    </div>
  </div>
}
