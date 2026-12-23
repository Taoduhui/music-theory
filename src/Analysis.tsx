import { useState } from 'react'
import { Action } from './controls'
import { Fretboard, Selection } from './Fretboard'
import { Score } from './Score'
import { pieces, type AnalysisPrompt } from './repertoire'
import { useMusic } from './state'

export function Analysis({ stage }: { stage: number }) {
  const piece = pieces[0]
  const { play, patch } = useMusic()
  const [measure, setMeasure] = useState(0)
  const questions = piece.analysis[stage] ?? []
  const notes = piece.measures[measure]
  function show(index: number) {
    setMeasure(index)
    patch({ selection: piece.measures[index], playbackMode: 'arpeggio' })
    play(piece.measures[index], 'arpeggio')
  }
  return <section>
    <div className="rule-heading"><h2>本阶段作品分析</h2><span>{piece.key}</span></div>
    <p className="goal">{piece.title}</p>
    <p>{piece.focus[stage]} 先听、再看谱与指板，然后回答本阶段的问题。</p>
    <div className="row">
      {piece.measures.map((_, index) => <Action key={index} selected={measure === index} onClick={() => show(index)}>
        第 {index + 1} 小节
      </Action>)}
    </div>
    <Score readOnly harmony />
    <Fretboard locked max={5} marks={notes} showNames />
    <Selection />
    {questions.length > 0
      ? <AnalysisQuiz questions={questions} />
      : <p>本阶段的交互分析题正在编写。可先听这四小节，并按上面的任务自行观察。</p>}
  </section>
}

function AnalysisQuiz({ questions }: { questions: AnalysisPrompt[] }) {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState('')
  const item = questions[index]
  const done = !!choice && index === questions.length - 1
  return <>
    <div className="rule-heading"><h2>分析提问 · {index + 1} / {questions.length}</h2></div>
    <p className="instruction">{item.prompt}</p>
    <div className="row options">
      {item.options.map(option => <Action key={option} selected={option === choice} disabled={!!choice}
        className={choice && option === item.answer ? 'correct-option' : option === choice ? 'wrong-option' : ''}
        onClick={() => !choice && setChoice(option)}>
        {option === choice && '已选 '}{option}{choice && option === item.answer && ' ✓'}
      </Action>)}
    </div>
    {choice && <div aria-live="polite">
      <p className={choice === item.answer ? 'right' : 'wrong'}>
        {choice === item.answer ? '✓ 正确。' : `答错了。你选了 ${choice}，应选 ${item.answer}。`}{item.why}
      </p>
      {done
        ? <Action onClick={() => { setIndex(0); setChoice('') }}>再分析一次</Action>
        : <Action className="primary" onClick={() => { setChoice(''); setIndex(index + 1) }}>下一题 →</Action>}
    </div>}
  </>
}
