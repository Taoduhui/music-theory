import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Action, Choices } from './controls'
import { Fretboard, Selection } from './Fretboard'
import { Score } from './Score'
import { ChordDiagram } from './ChordDiagram'
import { playback, useMusic } from './state'
import { catalog, labs, practices, resumeLesson } from './courses'
import { chord, noteValue, pc } from './theory'

export function Unavailable({ title, reason = '这部分内容正在编写，暂未开放。', required, start }: {
  title: string; reason?: string; required?: string; start?: () => void
}) {
  const { progress } = useMusic()
  const lesson = required ? catalog.find(l => l.id === required) : resumeLesson(progress.lastLesson, {
    completed: progress.completed, unitsPassed: progress.unitsPassed,
    stagesPassed: progress.stagesPassed, opened: progress.opened,
  })
  return <>
    <div className="kicker">尚未开放</div><h1>{title}</h1>
    <p>{reason}</p>
    <div className="row">
      {lesson ? <Link className="primary" to={lesson.path}>前往 {lesson.id}　{lesson.title} →</Link>
        : <Link to="/learn">返回课程目录 →</Link>}
      {start && <Action className="link" onClick={start}>直接开始</Action>}
    </div>
  </>
}

export function Tools({ practice = false }: { practice?: boolean }) {
  const { progress } = useMusic()
  return <>
    <div className="kicker">{practice ? '巩固所学' : '自由对照'}</div>
    <h1>{practice ? '练习' : '实验室'}</h1>
    <p>{practice ? '独立练习尚未开放，可先进入课程完成即时小测。' : '完成对应课程的带练后，再用相同的指板自由探索。'}</p>
    {Object.entries(practice ? practices : labs).map(([slug, title]) => {
      const required = !practice && (slug === 'fretboard' ? '1.1' : slug === 'staff' ? '0.1' : undefined)
      const ready = required && (progress.guided.includes(required) || progress.opened.includes(`lab:${slug}`))
      return <Link key={slug} className={`entry ${ready ? '' : 'muted'}`} to={`/${practice ? 'practice' : 'lab'}/${slug}`}>
        <strong>{title}</strong><span>{ready ? '进入 →' : required ? `先完成 ${required} 带练 →` : '尚未开放'}</span>
      </Link>
    })}
    <p><Link to="/learn">返回课程目录 →</Link></p>
  </>
}

export function Lab() {
  const { slug = '' } = useParams()
  const { progress, save } = useMusic()
  const name = labs[slug as keyof typeof labs]
  const required = slug === 'fretboard' ? '1.1' : slug === 'staff' ? '0.1' : ''
  const ready = required && (progress.guided.includes(required) || progress.opened.includes(`lab:${slug}`))
  useEffect(() => {
    if (ready) save({ lastPath: `/lab/${slug}` })
  }, [ready, slug])
  if (!required) return <Unavailable title={name ?? '找不到该实验室'} />
  if (!ready) return <Unavailable title={name} required={required} reason={`请先在 ${required} 课完成带练，再自由对照。无需通过小测。`}
    start={() => save({ opened: [...new Set([...progress.opened, `lab:${slug}`])] })} />
  return <Workspace name={name} staff={slug === 'staff'} />
}

function Workspace({ name, staff }: { name: string; staff: boolean }) {
  const { music, progress, play, patch, sampler } = useMusic()
  const [names, setNames] = useState(true)
  const [scale, setScale] = useState(false)
  const [frame, setFrame] = useState(false)
  const [tones, setTones] = useState(false)
  const [diagram, setDiagram] = useState(false)
  const has = (lesson: string) => progress.guided.includes(lesson)
  const full = has('1.2') || staff || has('0.1')
  const { selection, start, playbackMode, key } = music
  const triad = chord(noteValue(key.tonic), key.mode).map(pc)
  return <>
    <div className="kicker"><Link to="/lab">实验室</Link>　/　{staff ? '02' : '01'}</div>
    <h1>{name}</h1>
    <p>{staff ? '点品位写入两行谱。点音符选择同音弦位，点六线谱数字试听。' : '点弦选音并试听，再点同一位置取消。可依次选中多个音。'}</p>
      {has('1.1') && <Choices label="播放" options={playback} value={playbackMode}
      change={playbackMode => { sampler.stop(); patch({ playbackMode }) }} />}
    {staff && <Score harmony={selection.length > 1} />}
    {full && <div className="row switches">
      <Action selected={names} onClick={() => setNames(!names)}>全部标签 {names ? '开' : '关'}</Action>
      {has('0.6') && <Action selected={scale} onClick={() => setScale(!scale)}>调内音阶 {scale ? '开' : '关'}</Action>}
      {has('1.6') && <Action selected={tones} onClick={() => setTones(!tones)}>主和弦音 {tones ? '开' : '关'}</Action>}
      <Action selected={frame} onClick={() => setFrame(!frame)}>把位框 {frame ? '开' : '关'}</Action>
      {(staff || frame) && <>
        <Action disabled={start === 1} onClick={() => patch({ start: start - 1 })}>上一品</Action>
        第 {start} 把位
        <Action disabled={start === 15} onClick={() => patch({ start: start + 1 })}>下一品</Action>
      </>}
    </div>}
    {frame && <p>实线：{start} 至 {start + 4} 品{start < 15 && `　虚线：伸展至 ${Math.min(start + 6, 19)} 品`}</p>}
    {tones && <p>当前调的主和弦：1 是根音，3 是三音，5 是五音。</p>}
    <Fretboard max={full ? 19 : 0} showNames={names} showScale={scale} showWindow={frame}
      chordTones={tones ? triad : undefined} />
    <Selection />
    <div className="row">
      <Action className="primary" disabled={!selection.length} onClick={() => play(selection)}>
        {playbackMode === 'single' ? '重播最后选音' : '播放选音'}
      </Action>
      <Action disabled={!selection.length} onClick={() => { sampler.stop(); patch({ selection: [] }) }}>清除选音</Action>
      {has('1.8') && <Action expanded={diagram} onClick={() => setDiagram(!diagram)}>{diagram ? '收起' : '对照'}和弦图</Action>}
    </div>
    {diagram && <ChordDiagram />}
    <p>{!full && <Link to="/learn/1/2">学习品位，开放完整指板 →</Link>}
      {!staff && has('0.1') && <Link to="/lab/staff">在谱表上对照 →</Link>}
      {staff && has('1.1') && <Link to="/lab/fretboard">返回指板探索 →</Link>}</p>
  </>
}
