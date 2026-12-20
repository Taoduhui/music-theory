import { useState } from 'react'
import { Action } from './controls'
import { useMusic } from './state'
import { pitch, spell } from './theory'

type Shape = {
  start: number
  frets: number[]
  fingers: number[]
  barre?: [number, number, number]
}

// Entries run from the sixth to the first string. -1 is muted.
const cMajor: Shape[] = [
  { start: 1, frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  { start: 3, frets: [-1, 3, 5, 5, 5, 3], fingers: [0, 1, 2, 3, 4, 1], barre: [1, 5, 3] },
  { start: 8, frets: [8, 10, 10, 9, 8, 8], fingers: [1, 3, 4, 2, 1, 1], barre: [0, 5, 8] },
]

export function ChordDiagram({ shapes = cMajor, name = 'C 大三和弦' }: { shapes?: Shape[]; name?: string }) {
  const [index, setIndex] = useState(0)
  const { music, patch, play } = useMusic()
  const { start, frets, fingers, barre } = shapes[index]
  const x = (i: number) => 24 + i * 31
  const y = (fret: number) => 56 + (fret - start) * 32
  const notes = frets.flatMap((fret, i) => fret < 0 ? [] : [{ string: 6 - i, fret }])
  return <section className="diagram row">
    <svg viewBox="0 0 204 236" aria-label={`${name}，第 ${start} 品起`}>
      {frets.map((fret, i) => <g key={i}>
        <path d={`M${x(i)} 40V200M24 ${40 + i * 32}H179`} stroke="currentColor" />
        {fret <= 0 && <text x={x(i)} y="28">{fret < 0 ? '×' : '○'}</text>}
        <text x={x(i)} y="223">{fret < 0 ? '–' : spell(pitch({ string: 6 - i, fret }), music.key, music.spellings)}</text>
      </g>)}
      {barre && <path d={`M${x(barre[0])} ${y(barre[2])}H${x(barre[1])}`} stroke="currentColor" strokeWidth="14" />}
      {frets.map((fret, i) => fret > 0 && <g key={i}>
        <circle cx={x(i)} cy={y(fret)} r="12" fill="currentColor" />
        <text x={x(i)} y={y(fret) + 5} fill="white">{fingers[i]}</text>
      </g>)}
    </svg>
    <div>
      <h3>{name} · 第 {start} 品起</h3>
      <p>从左到右为六弦至一弦。○ 空弦，× 不弹。<br />数字 1 至 4 表示食指至小指，连线表示横按。</p>
      <div className="row">
        <Action disabled={!index} onClick={() => setIndex(index - 1)}>上一把位</Action>
        {index + 1} / {shapes.length}
        <Action disabled={index === shapes.length - 1} onClick={() => setIndex(index + 1)}>下一把位</Action>
      </div>
      <Action onClick={() => {
        const playbackMode = music.playbackMode === 'single' ? 'block' : music.playbackMode
        patch({ selection: notes, start, playbackMode })
        play(notes, playbackMode)
      }}>在指板上选中并播放</Action>
    </div>
  </section>
}
