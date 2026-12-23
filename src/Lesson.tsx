import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Delete } from 'lucide-react'
import { Action } from './controls'
import {
  available, catalog, courses, nextAfter, stageTestReady, stageTests, unitOf, unitReady, unitTests, units,
  type Course, type Lesson, type Mastery, type Question, type StaffTone,
} from './courses'
import { Analysis } from './Analysis'
import { Circle } from './Circle'
import { Fretboard, Selection } from './Fretboard'
import { Unavailable } from './Lab'
import { ConcertScore, Score } from './Score'
import { gateOf, openKeys, useMusic } from './state'
import { id, midiOf, scale, voice, type Key, type Position } from './theory'

const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const accidentals = ['♭♭', '♭', '', '♯', '♯♯']
const labels: Record<Mastery, string> = { understand: '理解', apply: '应用', transfer: '迁移' }

function keyScaleStaff(key: Key): StaffTone[] {
  const names = scale(key)
  let oct = 4
  let previous = -1
  return [...names, names[0]].map((name, index) => {
    const letter = 'CDEFGAB'.indexOf(name[0])
    if (index > 0 && letter <= previous) oct += 1
    previous = letter
    return { midi: midiOf(name, oct), name }
  })
}

function playable(question: Question): Position[] {
  if (question.notes?.length) return question.notes
  if (question.staff?.length) return question.staff.map(tone => voice(tone.midi))
  return []
}

function matches(question: Question, choice: string, picked: Position[]) {
  if (question.pick) return picked.some(p => id(p) === id(question.pick!))
  if (question.picks) {
    return question.anyPick
      ? picked.some(p => question.picks!.some(need => id(need) === id(p)))
      : question.picks.every(need => picked.some(p => id(p) === id(need)))
  }
  return choice === question.answer
}

export function LessonPage() {
  const { moduleId, lessonId } = useParams()
  if (lessonId === 'test') return <Exam kind="stage" stage={Number(moduleId)} />
  const lesson = catalog.find(l => l.path === `/learn/${moduleId}/${lessonId}`)
  const content = lesson && courses[lesson.id]
  if (!lesson || !content) return <Unavailable title={lesson?.title ?? '未找到课程'} />
  return <Guide lesson={lesson} content={content} key={lesson.id} />
}

export function UnitPage() {
  const { moduleId, unitId = '' } = useParams()
  const unit = units.find(item => item.id === unitId && item.stage === Number(moduleId))
  if (!unit) return <Unavailable title="未找到模块测验" />
  return <Exam kind="unit" stage={unit.stage} unitId={unit.id} />
}

function Guide({ lesson, content }: { lesson: Lesson; content: Course }) {
  const { progress, patch, save, sampler, music, play } = useMusic()
  const unit = unitOf(lesson.id)
  const strong = !!unit && unit.lessons[0] === lesson.id && progress.diagnosed
    && unit.diagnosis.length > 0 && unit.diagnosis.every(index => !progress.diagnosisMissed.includes(index))
  const [phase, setPhase] = useState(strong && content.pretest ? -1 : 0)
  const ready = available(lesson, gateOf(progress)) || progress.completed.includes(lesson.id)
  useEffect(() => {
    save({ lastPath: lesson.path, lastLesson: lesson.path })
    patch({
      selection: content.lectureNotes ?? (content.lectureStaff ?? []).map(tone => voice(tone.midi)),
      start: 1, playbackMode: 'single', displayMode: 'noteName',
      key: { tonic: 'C', mode: 'major' as const }, spellings: {},
    })
    return () => sampler.stop()
  }, [lesson.path])
  if (!ready) return <Unavailable title={lesson.title} reason="请按顺序完成前面的课程与模块测验。"
    start={() => save({ opened: openKeys(progress, [lesson.id, `stage:${lesson.module}`]) })} />
  return <>
    <div className="kicker"><Link to={`/learn/${lesson.module}`}>阶段 {lesson.module}</Link>　/　第 {lesson.id} 课</div>
    <h1>{lesson.title}</h1>
    <p className="goal">目标　{content.goal}</p>
    {phase === -1 && content.pretest && <>
      <p>诊断显示本模块基础较好。先做短测；全部正确可跳过讲解，直接进入应用。</p>
      <QuizBlock title="先测再学" questions={content.pretest} content={content}
        onDone={score => setPhase(score === content.pretest!.length ? 3 : 0)} />
    </>}
    {phase === 0 && <>
      <div className="rule-heading"><h2>知识讲解</h2><span>1 / 5</span></div>
      {content.lecture
        ? content.lecture.map(step => <section className="lecture-step" key={step.title}>
          <h3>{step.title}</h3>
          {step.body.split('\n\n').map((paragraph, index) => <div key={paragraph}>
            <p className="lesson-copy">{paragraph}</p>
            {step.boards?.filter(board => board.after === index).map(board => <div className="lecture-board" key={board.caption}>
              <p>{board.caption}</p>
              <ConcertScore tones={board.staff} keySig={board.key} harmony={content.harmony} />
            </div>)}
          </div>)}
          {step.after === 'staff' && content.concert && <ConcertScore tones={content.lectureStaff ?? []} harmony={content.harmony} />}
          {step.after === 'circle' && <>
            {content.circle && <Circle />}
            {content.concert && <ConcertScore tones={keyScaleStaff(music.key)} keySig={music.key} />}
          </>}
        </section>)
        : <>
          {content.text.split('\n\n').map(paragraph => <p className="lesson-copy" key={paragraph}>{paragraph}</p>)}
          {content.circle && <Circle />}
          {content.concert && <ConcertScore
            tones={content.circle ? keyScaleStaff(music.key) : content.lectureStaff ?? []}
            keySig={content.circle ? music.key : undefined} harmony={content.harmony} />}
        </>}
      {content.fretboard && <>
        <Fretboard max={content.max ?? 12} showNames={content.showNames} onPick={p => {
          if (!music.selection.some(n => id(n) === id(p))) patch({ selection: [...music.selection, p] })
          else patch({ focus: p })
          play([p], 'single')
        }} />
        {content.staff && !content.concert && <Score readOnly harmony={content.harmony} />}
        <Selection />
      </>}
      <Action className="primary" onClick={() => setPhase(1)}>开始引导推导 →</Action>
    </>}
    {phase === 1 && <QuizBlock title="引导推导" questions={content.guided} content={content}
      onDone={() => {
        if (!progress.guided.includes(lesson.id)) save({ guided: [...progress.guided, lesson.id] })
        setPhase(2)
      }} />}
    {phase === 2 && <QuizBlock title="专项练习" questions={content.practice} content={content} adaptive
      onDone={() => setPhase(3)} />}
    {phase === 3 && <QuizBlock title="实际应用" questions={content.apply} content={content}
      onDone={() => setPhase(4)} />}
    {phase === 4 && <MasteryCheck lesson={lesson} content={content} />}
    {progress.completed.includes(lesson.id) &&
      <p><Link to={`/lab/${content.lab}`}>在实验室中打开 →</Link></p>}
    {lesson.module >= 1 && progress.stagesPassed.includes(0) && <Analysis stage={lesson.module} />}
  </>
}

function MasteryCheck({ lesson, content }: { lesson: Lesson; content: Course }) {
  const { progress, save } = useMusic()
  const [mastery, setMastery] = useState<Mastery>('understand')
  const [failed, setFailed] = useState(false)
  return <>
    <div className="rule-heading"><h2>掌握检查 · {labels[mastery]}</h2><span>5 / 5</span></div>
    <QuizBlock key={mastery} title={labels[mastery]} questions={content.check[mastery]} content={content}
      onDone={score => {
        const passed = score >= Math.ceil(content.check[mastery].length * 0.6)
        const previous = progress.mastery[lesson.id]
        const record = {
          understand: previous?.understand ?? false,
          apply: previous?.apply ?? false,
          transfer: previous?.transfer ?? false,
        }
        record[mastery] = passed
        const nextMastery = mastery === 'understand' ? 'apply' : mastery === 'apply' ? 'transfer' : undefined
        if (nextMastery) {
          save({ mastery: { ...progress.mastery, [lesson.id]: record }, scores: { ...progress.scores, [lesson.id]: score } })
          setMastery(nextMastery)
          return
        }
        const completed = new Set(progress.completed)
        if (record.understand && record.apply) completed.add(lesson.id)
        else setFailed(true)
        save({
          mastery: { ...progress.mastery, [lesson.id]: record },
          scores: { ...progress.scores, [lesson.id]: score },
          completed: [...completed],
        })
      }} />
    {progress.completed.includes(lesson.id) && <Finish lesson={lesson} />}
    {failed && <p className="wrong">理解与应用尚未同时达标。请重做本课，并按错因把对应步骤再练一遍。</p>}
  </>
}

function Finish({ lesson }: { lesson: Lesson }) {
  const { progress } = useMusic()
  const next = nextAfter(lesson, gateOf(progress))
  return <div className="row">
    <Link className="primary" to={next?.path ?? '/learn'}>{next ? `继续 · ${next.title}` : '查看课程目录'} →</Link>
  </div>
}

function QuizBlock({ title, questions, content, onDone, adaptive }: {
  title: string
  questions: Question[]
  content?: Course
  onDone: (score: number) => void
  adaptive?: boolean
}) {
  const { play, playChord, patch, audio } = useMusic()
  const [queue, setQueue] = useState(questions)
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [tries, setTries] = useState(0)
  const [choice, setChoice] = useState('')
  const [spell, setSpell] = useState<string[]>([])
  const [picked, setPicked] = useState<Position[]>([])
  const [settled, setSettled] = useState(false)
  const [correct, setCorrect] = useState(false)
  const q = queue[index]
  const concert = content?.concert
  const fretboard = content?.fretboard
  useEffect(() => {
    setSpell([])
    setPicked([])
    setChoice('')
    setTries(0)
    setSettled(false)
    setCorrect(false)
    const notes = playable(q)
    if (notes.length) {
      patch({ selection: notes })
      if (q.listen) content?.harmony ? playChord(notes) : play(notes, q.listen)
    } else if (q.staff?.length) {
      patch({ selection: q.staff.map(tone => voice(tone.midi)) })
    }
  }, [q])
  function grade(value: string, positions = picked) {
    if (settled) return
    const ok = matches(q, value, positions)
    setChoice(value || '未完成')
    if (!ok && tries === 0) {
      setTries(1)
      return
    }
    setSettled(true)
    setCorrect(ok)
    setScore(prev => prev + Number(ok))
    if (!ok) {
      const notes = playable(q)
      if (notes.length) {
        patch({ selection: notes })
        content?.harmony ? playChord(notes) : play(notes, q.listen ?? (notes.length > 1 ? 'arpeggio' : 'single'))
      }
      if (adaptive) {
        const extra = questions[Math.max(0, questions.indexOf(q) - 1)] ?? questions[0]
        if (extra.prompt !== q.prompt) setQueue(prev => [...prev, extra])
      }
    }
  }
  function pick(p: Position) {
    if (settled) return
    const next = picked.some(item => id(item) === id(p)) ? picked.filter(item => id(item) !== id(p)) : [...picked, p]
    setPicked(next)
    patch({ selection: next })
    if (content?.harmony && next.length > 1) playChord(next)
    else play(next, next.length > 1 ? 'arpeggio' : 'single')
  }
  const firstMiss = tries === 1 && !settled && !!choice
  const last = index === queue.length - 1
  return <section>
    <div className="rule-heading"><h2>{title} · {index + 1} / {queue.length}</h2></div>
    <p className="instruction">{q.prompt}</p>
    {q.listen && <div className="row">
      <Action onClick={() => content?.harmony ? playChord(playable(q)) : play(playable(q), q.listen!)}>再听一次</Action>
      {audio.sampleStatus === 'error' && <span>采样暂不可用，请看谱或按音名作答。</span>}
    </div>}
    {concert && !!q.staff?.length && <ConcertScore tones={q.staff} keySig={q.key} harmony={content?.harmony} />}
    {fretboard && <>
      <Fretboard max={content?.max ?? 12} showNames onPick={q.pick || q.picks ? pick : undefined} marks={q.pick || q.picks ? picked : q.notes} />
      {content?.staff && !concert && <Score readOnly harmony={content.harmony} />}
      <Selection />
      {(q.pick || q.picks) && !settled && <Action className="primary" onClick={() => grade(q.answer, picked)}>核对该位置</Action>}
    </>}
    {q.spell ? <SpellPad count={q.spell} value={spell} change={setSpell} disabled={settled} submit={() => grade(spell.join('–'))} />
      : !q.pick && !q.picks && <div className="row options">
        {q.options.map(option => <Action key={option} selected={option === choice} disabled={settled}
          className={settled && option === q.answer ? 'correct-option' : option === choice && settled ? 'wrong-option' : ''}
          onClick={() => grade(option)}>
          {option === choice && '已选 '}{option}{settled && option === q.answer && ' ✓'}
        </Action>)}
      </div>}
    {(firstMiss || settled) && <div aria-live="polite">
      {firstMiss
        ? <p className="wrong">再试一次。{q.miss ?? '回到定义，按步骤重算，先不要看最终答案。'}</p>
        : <p className={correct ? 'right' : 'wrong'}>{correct ? '✓ 正确。' : '这一步还没有完成。'}{q.why}</p>}
      {firstMiss
        ? <Action className="primary" onClick={() => { setChoice(''); setSpell([]); setPicked([]) }}>重新作答</Action>
        : last
          ? <><h2>本段完成 {score} / {queue.length}</h2><Action className="primary" onClick={() => onDone(score)}>继续 →</Action></>
          : <Action className="primary" onClick={() => setIndex(index + 1)}>下一题 →</Action>}
    </div>}
  </section>
}

function SpellPad({ count, value, change, disabled, submit }: {
  count: number; value: string[]; change: (value: string[]) => void; disabled: boolean; submit: () => void
}) {
  const [acc, setAcc] = useState('')
  function writeLetter(letter: string) {
    if (disabled || value.length >= count) return
    change([...value, `${letter}${acc}`])
    setAcc('')
  }
  function writeAcc(next: string) {
    if (disabled) return
    if (value.length) {
      const last = value[value.length - 1]
      change([...value.slice(0, -1), `${last[0]}${next}`])
    }
    setAcc(next)
  }
  return <div className="spell">
    <div className="row written">
      <p>已写　{value.join('–') || '尚未拼写'}</p>
      <Action label="回退" disabled={disabled || !value.length} onClick={() => change(value.slice(0, -1))}><Delete size={16} /></Action>
    </div>
    <div className="row options">{letters.map(item =>
      <Action key={item} disabled={disabled || value.length >= count} onClick={() => writeLetter(item)}>{item}</Action>)}</div>
    <div className="row options">{accidentals.map(item =>
      <Action key={item || 'nat'} selected={acc === item} disabled={disabled} onClick={() => writeAcc(item)}>{item || '还原'}</Action>)}</div>
    <div className="row">
      <Action className="primary" disabled={disabled || value.length !== count} onClick={submit}>提交拼写</Action>
    </div>
  </div>
}

function Exam({ kind, stage, unitId }: { kind: 'unit' | 'stage'; stage: number; unitId?: string }) {
  const { progress, save } = useMusic()
  const questions = kind === 'unit' ? unitTests[unitId!] : stageTests[stage]
  const unit = units.find(item => item.id === unitId)
  const title = kind === 'unit' ? `${unit?.title}模块测验` : `阶段 ${stage} 最终测试`
  const gate = gateOf(progress)
  const ready = kind === 'unit' ? !!unit && unitReady(unit, gate) : stageTestReady(stage, gate)
  const [result, setResult] = useState<number>()
  if (!questions) return <Unavailable title={title} />
  if (!ready) return <Unavailable title={title} reason="请先完成本范围的全部课程。"
    start={() => save({ opened: openKeys(progress, kind === 'unit' ? [unitId!, `stage:${stage}`] : [`${stage}.test`, `stage:${stage}`]) })} />
  const pass = Math.ceil(questions.length * 0.7)
  const passed = kind === 'unit' ? progress.unitsPassed.includes(unitId!) : progress.stagesPassed.includes(stage)
  return <>
    <div className="kicker"><Link to={`/learn/${stage}`}>阶段 {stage}</Link>　/　{title}</div>
    <h1>{title}</h1>
    {result === undefined && <QuizBlock title={title} questions={questions}
      content={{ concert: stage === 0, fretboard: stage === 1, max: 12 } as Course}
      onDone={score => {
        setResult(score)
        const next = { scores: { ...progress.scores, [kind === 'unit' ? unitId! : `${stage}.test`]: score } }
        if (score >= pass) {
          if (kind === 'unit') save({ ...next, unitsPassed: [...new Set([...progress.unitsPassed, unitId!])] })
          else save({ ...next, stagesPassed: [...new Set([...progress.stagesPassed, stage])] })
        } else save(next)
      }} />}
    {result !== undefined && <p className={result >= pass ? 'right' : 'wrong'}>
      本次答对 {result} / {questions.length} 题 · {result >= pass ? '已通过' : '未通过'}
    </p>}
    {passed && <p className="right">已通过。<Link to="/learn">返回目录 →</Link></p>}
  </>
}
