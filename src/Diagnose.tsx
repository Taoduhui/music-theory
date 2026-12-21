import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Action } from './controls'
import { diagnoseBank } from './diagnosis'
import { useMusic } from './state'

export function Diagnose() {
  const { progress, save } = useMusic()
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState('')
  const [score, setScore] = useState(0)
  const [missed, setMissed] = useState<string[]>([])
  const item = diagnoseBank[index]
  const done = !!choice && index === diagnoseBank.length - 1
  const passed = score >= 4
  function answer(value: string) {
    if (choice) return
    setChoice(value)
    const correct = value === item.answer
    const total = score + Number(correct)
    setScore(total)
    if (!correct) setMissed(prev => [...prev, item.skill])
    if (index === diagnoseBank.length - 1 && total >= 4) save({ diagnosed: true })
  }
  return <>
    <div className="kicker"><Link to="/learn/0">阶段 0</Link>　/　基础诊断</div>
    <h1>阶段 0 基础诊断</h1>
    <p>用少量题目检查音程、和弦拼写、七和弦、转位与调内和弦。通过后可以从阶段 1 开始；未通过则先补阶段 0。</p>
    {progress.diagnosed && <p className="right">此前诊断已通过。可以进入阶段 1，或继续补阶段 0。</p>}
    <div className="rule-heading"><h2>诊断 · {index + 1} / {diagnoseBank.length}</h2><span>答对 4 题通过</span></div>
    <p className="instruction">{item.skill}　{item.prompt}</p>
    <div className="row options">
      {item.options.map(option => <Action key={option} selected={option === choice} disabled={!!choice}
        className={choice && option === item.answer ? 'correct-option' : option === choice ? 'wrong-option' : ''}
        onClick={() => answer(option)}>
        {option === choice && '已选 '}{option}{choice && option === item.answer && ' ✓'}
      </Action>)}
    </div>
    {choice && <div aria-live="polite">
      <p className={choice === item.answer ? 'right' : 'wrong'}>
        {choice === item.answer ? '✓ 正确。' : `答错了。你选了 ${choice}，应选 ${item.answer}。`}{item.why}
      </p>
      {done ? <>
        <h2>本次答对 {score} / {diagnoseBank.length} 题 · {passed ? '已通过' : '未通过'}</h2>
        {!passed && missed.length > 0 && <p>需要补齐：{missed.join('、')}。</p>}
        <div className="row">
          {passed
            ? <Link className="primary" to="/learn/1/1">开始阶段 1 · 定弦与空弦 →</Link>
            : <Link className="primary" to="/learn/0/1">先补阶段 0 →</Link>}
          <Action onClick={() => { setIndex(0); setChoice(''); setScore(0); setMissed([]) }}>重新诊断</Action>
        </div>
      </> : <Action className="primary" onClick={() => { setChoice(''); setIndex(index + 1) }}>下一题 →</Action>}
    </div>}
  </>
}
