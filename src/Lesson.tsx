import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Action, Choices, taughtModes } from './controls'
import { available, catalog, courses, drawQuiz, labs, modules, type Course, type Lesson } from './courses'
import { Fretboard, Selection } from './Fretboard'
import { Unavailable } from './Lab'
import { Score } from './Score'
import { useMusic } from './state'
import { fullName, id, keyName, keys, locationName, pitch, withCSolfege, type DisplayMode, type Position } from './theory'

export function LessonPage() {
  const { moduleId, lessonId } = useParams()
  const lesson = catalog.find(l => l.path === `/learn/${moduleId}/${lessonId}`)
  const content = lesson && courses[lesson.id]
  if (!lesson || !content) return <Unavailable title={lesson?.title ?? '未找到课程'} />
  return <Guide lesson={lesson} content={content} key={lesson.id} />
}

function Guide({ lesson, content }: { lesson: Lesson; content: Course }) {
  const { progress, music, patch, play, save, sampler } = useMusic()
  const [stepIndex, setStepIndex] = useState(0)
  const [result, setResult] = useState<Position>()
  const [testing, setTesting] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const step = content.steps[stepIndex]
  const correct = result && id(result) === id(step.target)
  const last = stepIndex === content.steps.length - 1
  const done = last && correct
  const staff = content.lab === 'staff'
  const displayOptions = taughtModes(progress.guided)
  const max = lesson.id === '0.1' || staff ? 0 : 12
  const lab = <Link to={`/lab/${content.lab}`}>在实验室中打开 · {labs[content.lab]} →</Link>
  useEffect(() => {
    save({ lastPath: lesson.path, lastLesson: lesson.path })
    patch({ selection: [], key: step.key ?? keys[0], start: 1, playbackMode: 'single', displayMode: 'noteName' })
    return () => sampler.stop()
  }, [lesson.path])

  function pick(p: Position) {
    patch({ selection: [p] })
    play([p], 'single')
    setResult(p)
    if (last && id(p) === id(step.target) && !progress.guided.includes(lesson.id)) {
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
    patch({ selection: [], key: next.key ?? keys[0] })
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
        {staff && <Score readOnly cSolfege />}
        <Fretboard max={max} cSolfege />
        <Selection cSolfege />
        <Action className="primary" onClick={advance}>开始即时小测 →</Action>
      </> : <>
      <div className="rule-heading"><h2>指板带练</h2><span>第 {stepIndex + 1} / {content.steps.length} 步</span></div>
      <p className="instruction">{step.hint} {step.key && <small>当前：{keyName(step.key)}</small>}</p>
      <div className={max === 0 ? 'open-guide' : ''}>
        <Fretboard max={max} target={step.target} onPick={pick} showNames={false} cSolfege />
        {staff && <Score readOnly cSolfege />}
        <div className="response" aria-live="polite">
          {!result ? <p>◎ 标记本步目标，点选后核对音高。</p> : <>
            <p className={correct ? 'right' : 'wrong'}>{correct ? '✓ 正确' : '再试一次'}　
              {locationName(result)} 是 {withCSolfege(fullName(pitch(result), music.key), pitch(result), music.key)}。
              {!correct && `请点${locationName(step.target)}，目标音是 ${withCSolfege(fullName(pitch(step.target), music.key), pitch(step.target), music.key)}。`}</p>
            <Selection cSolfege />
            {correct && <div className="row">
              <Action className="primary" onClick={advance}>{last ? '开始即时小测' : '下一步'} →</Action>
              {last && <Action onClick={() => setReviewing(true)}>课内复习</Action>}
            </div>}
          </>}
        </div>
      </div>
      </>}
      {done && <p>{lab}</p>}
    </> : <>
      <Quiz lesson={lesson} content={content} />
      <div className="rule-heading"><h2>课后探索</h2></div>
      {lab}
    </>}
  </>
}

function Quiz({ lesson, content }: { lesson: Lesson; content: Course }) {
  const { progress, save, play, patch, music } = useMusic()
  const [questions, setQuestions] = useState(() => drawQuiz(content.questions))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [choice, setChoice] = useState('')
  const q = questions[index]
  const done = choice && index === 4
  const next = catalog.find(l => l.id !== lesson.id && !progress.completed.includes(l.id) && available(l, progress.completed))
  const correct = choice === q.answer
  function answer(value: string) {
    if (choice) return
    setChoice(value)
    const total = score + Number(value === q.answer)
    setScore(total)
    if (value !== q.answer && q.note) {
      patch({ selection: [q.note] })
      play([q.note], 'single')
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
    <div className="row options">
      {q.options.map(option => <Action key={option} selected={option === choice} disabled={!!choice}
        className={choice && option === q.answer ? 'correct-option' : option === choice ? 'wrong-option' : ''}
        onClick={() => answer(option)}>
        {option === choice && '已选 '}{option}{choice && option === q.answer && ' ✓'}
      </Action>)}
    </div>
    {choice && <div aria-live="polite">
      <p className={correct ? 'right' : 'wrong'}>{correct ? '✓ 正确。' : `答错了。你选了 ${choice}，应选 ${q.answer}。`}{q.why}</p>
      {!correct && q.note && <><Fretboard locked max={q.note.fret || 0} target={q.note} showNames={false} cSolfege />
        <p>正确位置：{locationName(q.note)} · {withCSolfege(fullName(pitch(q.note), music.key), pitch(q.note), music.key)}</p></>}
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
