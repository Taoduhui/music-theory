import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Action } from './controls'
import { diagnoseBank } from './diagnosis'
import { useMusic } from './state'

export function Diagnose() {
  const { progress, save } = useMusic()
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState('')
  const [tries, setTries] = useState(0)
  const [settled, setSettled] = useState(false)
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<number[]>([])
  const item = diagnoseBank[index]
  const firstMiss = tries === 1 && !settled && !!choice
  const done = settled && index === diagnoseBank.length - 1
  function answer(value: string) {
    if (settled) return
    setChoice(value)
    if (value !== item.answer && tries === 0) {
      setTries(1)
      return
    }
    const correct = value === item.answer
    setSettled(true)
    setScore(score + Number(correct))
    const nextMissed = correct ? missed : [...missed, index]
    if (!correct) setMissed(nextMissed)
    if (index === diagnoseBank.length - 1) save({ diagnosed: true, diagnosisMissed: nextMissed })
  }
  return <>
    <div className="kicker"><Link to="/learn/0">阶段 0</Link>　/　入学诊断</div>
    <h1>阶段 0 入学诊断</h1>
    <p>6 道题，不查资料。答错不会影响后续学习，也不会直接跳过阶段 0。诊断后从第 1 课开始。</p>
    {progress.diagnosed && <p className="right">此前已完成诊断。可从第 1 课继续，或按薄弱项复习。</p>}
    <div className="rule-heading"><h2>诊断 · {index + 1} / {diagnoseBank.length}</h2><span>记录薄弱项</span></div>
    <p className="instruction">{item.prompt}</p>
    <div className="row options">
      {item.options.map(option => <Action key={option} selected={option === choice} disabled={settled}
        className={settled && option === item.answer ? 'correct-option' : option === choice && settled ? 'wrong-option' : ''}
        onClick={() => answer(option)}>
        {option === choice && '已选 '}{option}{settled && option === item.answer && ' ✓'}
      </Action>)}
    </div>
    {(firstMiss || settled) && <div aria-live="polite">
      {firstMiss
        ? <p className="wrong">再试一次。{item.miss}</p>
        : <p className={choice === item.answer ? 'right' : 'wrong'}>
          {choice === item.answer ? '✓ 正确。' : '这一题还没有完成。'}{item.why}
        </p>}
      {firstMiss
        ? <Action className="primary" onClick={() => setChoice('')}>重新作答</Action>
        : done ? <>
          <h2>本次答对 {score} / {diagnoseBank.length} 题</h2>
          {missed.length > 0 && <p>需要留意：{[...new Set(missed.map(i => diagnoseBank[i].skill))].join('、')}。</p>}
          <div className="row">
            <Link className="primary" to="/learn/0/1">从第 1 课开始 →</Link>
            <Action onClick={() => { setIndex(0); setChoice(''); setTries(0); setSettled(false); setScore(0); setMissed([]) }}>重新诊断</Action>
          </div>
        </> : <Action className="primary" onClick={() => { setChoice(''); setTries(0); setSettled(false); setIndex(index + 1) }}>下一题 →</Action>}
    </div>}
  </>
}
