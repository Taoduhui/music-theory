import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Action, Choices, taughtModes } from './controls'
import { available, catalog, courses, drawQuiz, labs, modules, stepMarks, stepMatches, type Course, type Lesson, type Step } from './courses'
import { Analysis } from './Analysis'
import { Fretboard, Selection } from './Fretboard'
import { Unavailable } from './Lab'
import { Score } from './Score'
import { useMusic } from './state'
import { fullName, id, intervalTitle, keyName, keys, locationName, namedInterval, pitch, withCSolfege, type DisplayMode, type Key, type Position } from './theory'

export function LessonPage() {
  const { moduleId, lessonId } = useParams()
  const lesson = catalog.find(l => l.path === `/learn/${moduleId}/${lessonId}`)
  const content = lesson && courses[lesson.id]
  if (!lesson || !content) return <Unavailable title={lesson?.title ?? '未找到课程'} />
  return <Guide lesson={lesson} content={content} key={lesson.id} />
}

function pairC(content: Course) {
  return content.cSolfege ?? false
}

function shown(midi: number, key: Key, content: Course) {
  const name = fullName(midi, key)
  return pairC(content) ? withCSolfege(name, midi, key) : name
}

function Guide({ lesson, content }: { lesson: Lesson; content: Course }) {
  const { progress, music, patch, play, save, sampler } = useMusic()
  const [stepIndex, setStepIndex] = useState(0)
  const [result, setResult] = useState<Position>()
  const [testing, setTesting] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const step = content.steps[stepIndex]
  const correct = !!result && stepMatches(step, result, music.key)
  const last = stepIndex === content.steps.length - 1
  const done = last && correct
  const staff = content.staff ?? content.lab === 'staff'
  const displayOptions = taughtModes(progress.guided)
  const max = content.max ?? (lesson.id === '1.1' ? 0 : 12)
  const names = content.showNames ?? false
  const spellC = pairC(content)
  const lab = <Link to={`/lab/${content.lab}`}>在实验室中打开 · {labs[content.lab]} →</Link>
  const marks = correct ? stepMarks(step, music.key, max) : step.keep
  useEffect(() => {
    save({ lastPath: lesson.path, lastLesson: lesson.path })
    patch({ selection: content.steps[0].keep ?? [], key: content.steps[0].key ?? keys[0], start: 1, playbackMode: 'single', displayMode: 'noteName' })
    return () => sampler.stop()
  }, [lesson.path])

  function pick(p: Position) {
    const selection = [...(step.keep ?? []), p].filter((n, i, all) => all.findIndex(other => id(other) === id(n)) === i)
    patch({ selection })
    play(selection, step.play ?? 'single')
    setResult(p)
    if (last && stepMatches(step, p, music.key) && !progress.guided.includes(lesson.id)) {
      save({ guided: [...progress.guided, lesson.id] })
    }
  }
  function advance() {
    if (last) {
      setTesting(true)
      return
    }
    const next = content.steps[stepIndex + 1]
    setResult(undefined)
    setStepIndex(stepIndex + 1)
    patch({ selection: next.keep ?? [], key: next.key ?? keys[0] })
  }
  return <>
    <div className="kicker"><Link to={`/learn/${lesson.module}`}>{modules[lesson.module].title}</Link>　/　第 {lesson.id} 课</div>
    <h1>{lesson.title}</h1>
    {!testing ? <>
      <p className="goal">目标　{content.goal}</p>
      <p className="lesson-copy">{content.text}</p>
      {reviewing ? <>
        <div className="rule-heading"><h2>课内复习</h2><span>{keyName(music.key)}</span></div>
        <p>点选本课范围内的弦位试听，再点一次取消。</p>
        {Object.keys(displayOptions).length > 1 && <Choices<DisplayMode> label="显示" options={displayOptions}
          value={music.displayMode} change={displayMode => patch({ displayMode })} />}
        {staff && <Score readOnly cSolfege={spellC} />}
        <Fretboard max={max} cSolfege={spellC} />
        <Selection cSolfege={spellC} />
        <Action className="primary" onClick={advance}>开始即时小测 →</Action>
      </> : <>
      <div className="rule-heading"><h2>指板带练</h2><span>第 {stepIndex + 1} / {content.steps.length} 步</span></div>
      <p className="instruction">{step.hint} {step.key && <small>当前：{keyName(step.key)}</small>}</p>
      <div className={max === 0 ? 'open-guide' : ''}>
        <Fretboard max={max} target={step.target} marks={marks} onPick={pick} showNames={names} cSolfege={spellC} />
        {staff && <Score readOnly cSolfege={spellC} />}
        <div className="response" aria-live="polite">
          {!result ? <p>◎ 标记本步建议位置，点选后核对。{step.keep?.length ? '根音保持选中。' : ''}</p> : <>
            <p className={correct ? 'right' : 'wrong'}>{correct ? '✓ 正确' : '再试一次'}　
              {describe(step, result, music.key, lesson, content)}
              {!correct && ` ${need(step, music.key, content)}`}</p>
            {correct && marks && marks.length > 1 && <p>同关系位置：{marks.map(locationName).join('、')}。</p>}
            <Selection cSolfege={spellC} />
            {correct && <div className="row">
              <Action className="primary" onClick={advance}>{last ? '开始即时小测' : '下一步'} →</Action>
              {last && <Action onClick={() => setReviewing(true)}>课内复习</Action>}
            </div>}
          </>}
        </div>
      </div>
      </>}
      {done && <p>{lab}</p>}
      {lesson.module >= 1 && <Analysis stage={lesson.module} />}
    </> : <>
      <Quiz lesson={lesson} content={content} />
      <div className="rule-heading"><h2>课后探索</h2></div>
      {lab}
      {lesson.module >= 1 && <Analysis stage={lesson.module} />}
    </>}
  </>
}

function describe(step: Step, result: Position, key: Key, lesson: Lesson, content: Course) {
  const root = step.keep?.[0]
  const here = `${locationName(result)} 是 ${shown(pitch(result), key, content)}`
  if (!root) return `${here}。`
  const gap = Math.abs(pitch(result) - pitch(root))
  const kind = gap === 1 ? '半音' : gap === 2 ? '全音' : `${gap} 个半音`
  if (step.interval) return `${here}。与根音 ${shown(pitch(root), key, content)} 相差 ${gap} 个半音，本步按半音数对应 ${intervalTitle(step.interval)}。`
  if (lesson.id === '0.3' || lesson.id === '0.4' || (!step.semitones && step.keep && lesson.module >= 1)) {
    return `${here}。与根音 ${shown(pitch(root), key, content)} 相差 ${gap} 个半音，按拼写是 ${intervalTitle(namedInterval(pitch(root), pitch(result), key))}。`
  }
  return `${here}。与根音 ${shown(pitch(root), key, content)} 相差 ${gap} 个半音，构成${kind}。`
}

function need(step: Step, key: Key, content: Course) {
  if (step.semitones === 1) return '本步要找半音，也就是相差 1 品或对应的相邻弦位置。'
  if (step.semitones === 2) return '本步要找全音，也就是相差 2 个半音。'
  if (step.semitones === 0) return '本步要找与根音相同音高的另一个位置。'
  if (step.interval) return `本步要找 ${intervalTitle(step.interval)}。`
  return `请点${locationName(step.target)}，目标音是 ${shown(pitch(step.target), key, content)}。`
}

function Quiz({ lesson, content }: { lesson: Lesson; content: Course }) {
  const { progress, save, play, patch, music, audio } = useMusic()
  const [questions, setQuestions] = useState(() => drawQuiz(content.questions))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [choice, setChoice] = useState('')
  const q = questions[index]
  const done = choice && index === 4
  const next = catalog.find(l => l.id !== lesson.id && !progress.completed.includes(l.id) && available(l, progress.completed, progress.diagnosed))
  const correct = choice === q.answer
  const spellC = pairC(content)
  const max = content.max ?? 12
  useEffect(() => {
    if (!q.notes) return
    patch({ selection: q.notes ?? [], key: keys[0] })
    if (q.listen && q.notes) play(q.notes, q.listen)
  }, [q])
  function answer(value: string) {
    if (choice) return
    setChoice(value)
    const total = score + Number(value === q.answer)
    setScore(total)
    if (value !== q.answer && (q.notes || q.note)) {
      const notes = q.notes ?? (q.note ? [q.note] : [])
      patch({ selection: notes })
      play(notes, q.listen ?? (notes.length > 1 ? 'arpeggio' : 'single'))
    }
    if (index === 4) {
      const completed = new Set(progress.completed)
      if (total >= 4) completed.add(lesson.id)
      save({ completed: [...completed], scores: { ...progress.scores, [lesson.id]: total } })
    }
  }
  return <section>
    <div className="rule-heading"><h2>即时小测 · {index + 1} / 5</h2><span>答对 4 题通过</span></div>
    <p className="instruction">{q.prompt}</p>
    {q.listen && <div className="row">
      <Action onClick={() => q.notes && play(q.notes, q.listen)}>再听一次</Action>
      {audio.sampleStatus === 'error' && <span>采样暂不可用，请看谱作答。</span>}
    </div>}
    {(q.staff || q.listen && (choice || audio.sampleStatus === 'error')) && q.notes && <Score readOnly cSolfege={spellC} />}
    {q.notes && !q.staff && !q.listen && <Fretboard locked max={Math.max(max, ...q.notes.map(n => n.fret))} marks={q.notes} showNames cSolfege={spellC} />}
    <div className="row options">
      {q.options.map(option => <Action key={option} selected={option === choice} disabled={!!choice}
        className={choice && option === q.answer ? 'correct-option' : option === choice ? 'wrong-option' : ''}
        onClick={() => answer(option)}>
        {option === choice && '已选 '}{option}{choice && option === q.answer && ' ✓'}
      </Action>)}
    </div>
    {choice && <div aria-live="polite">
      <p className={correct ? 'right' : 'wrong'}>{correct ? '✓ 正确。' : `答错了。你选了 ${choice}，应选 ${q.answer}。`}{q.why}</p>
      {!correct && q.notes && <><Fretboard locked max={Math.max(max, ...q.notes.map(n => n.fret))} target={q.note} marks={q.notes} showNames cSolfege={spellC} />
        <p>正确位置：{q.notes.map(p => `${locationName(p)} · ${shown(pitch(p), music.key, content)}`).join('　/　')}</p></>}
      {!correct && !q.notes && q.note && <><Fretboard locked max={q.note.fret || 0} target={q.note} showNames={false} cSolfege={spellC} />
        <p>正确位置：{locationName(q.note)} · {shown(pitch(q.note), music.key, content)}</p></>}
      {done ? <>
        <h2>本次答对 {score} / 5 题 · {score >= 4 ? '已通过' : '未通过'}</h2>
        <div className="row">
          {score >= 4 && <Link className="primary" to={next?.path ?? '/learn'}>
            {next ? `继续学习 · ${next.title}` : '查看课程目录'} →</Link>}
          <Action className={score < 4 ? 'primary' : ''} onClick={() => {
            setQuestions(drawQuiz(content.questions))
            setScore(0)
            setIndex(0)
            setChoice('')
          }}>重新测验</Action>
        </div>
      </> : <Action className="primary" onClick={() => { setChoice(''); setIndex(index + 1) }}>下一题 →</Action>}
    </div>}
  </section>
}
