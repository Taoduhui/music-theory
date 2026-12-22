import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, LockKeyhole } from 'lucide-react'
import fontLicense from '@vexflow-fonts/bravura/LICENSE.txt?url'
import { Action } from './controls'
import { Analysis } from './Analysis'
import { available, catalog, courses, modules, resumeLesson, stageOpen, stageTestReady, unitReady, units } from './courses'
import { Guitar } from './Guitar'
import { Unavailable } from './Lab'
import { gateOf, openKeys, useMusic } from './state'

function Continue() {
  const { progress } = useMusic()
  const next = resumeLesson(progress.lastLesson, gateOf(progress))
  if (!next) return <Link className="primary" to="/learn">已学完开放课程 · 回顾课程 <ArrowRight /></Link>
  return <Link className="primary" to={next.path}>
    {progress.lastLesson ? '继续学习' : '开始学习'}　{next.id} {next.title}<ArrowRight size={18} />
  </Link>
}

function Path() {
  const { progress } = useMusic()
  const gate = gateOf(progress)
  return <div className="path">
    {modules.map(({ title, lessons }, i) => {
      const items = catalog.filter(l => l.module === i)
      const count = items.filter(l => progress.completed.includes(l.id)).length
      const ready = stageOpen(i, gate)
      const done = i <= 1 ? progress.stagesPassed.includes(i) : count === lessons.length
      return <Link key={title} to={`/learn/${i}`} className={`stage ${!ready ? 'muted' : ''}`}>
        <span className="serial">{String(i).padStart(2, '0')}</span>
        <strong>{title}</strong>
        <span className="count">{lessons.length} 课</span>
        <span className="state">{!ready ? <><LockKeyhole />未开放</> : done ? <><Check />已完成</> : count ? `已学 ${count} 课` : '可学习'}</span>
        <ChevronRight />
      </Link>
    })}
  </div>
}

export function Home() {
  const { progress } = useMusic()
  return <>
    <section className="hero">
      <Guitar />
      <div className="intro">
        <div className="kicker">古典吉他　/　学习手册</div>
        <h1>弦上乐理与和声</h1>
        <p>按十一个阶段学习西方古典调性和声，<br />并在古典吉他上听见、看见、弹出每一个和弦。</p>
        <Continue />
      </div>
    </section>
    <div className="rule-heading"><h2>学习路径</h2><span>已完成 {progress.completed.length} / {catalog.length} 课</span></div>
    <p>建议先做阶段 0 入学诊断。知识按依赖推进：先构建和弦，再放到指板上，然后学习级数、声部进行与功能。</p>
    <p><Link className="primary" to="/learn/0/diagnose">阶段 0 入学诊断 →</Link></p>
    <div className="rule-heading"><h2>十一个阶段</h2></div>
    <Path />
    <div className="extras">
      <Link to="/lab">实验室　<span>对照指板与谱表</span> <ArrowRight /></Link>
      <Link to="/practice">练习　<span>查看练习题型</span> <ArrowRight /></Link>
    </div>
  </>
}

export function Directory({ progressPage = false }: { progressPage?: boolean }) {
  const { moduleId } = useParams()
  const { progress, reset, save } = useMusic()
  const [cleared, setCleared] = useState(false)
  const gate = gateOf(progress)
  const m = moduleId === undefined ? undefined : modules[Number(moduleId)]
  if (moduleId && !m) return <Unavailable title="未找到阶段" />
  const stage = Number(moduleId)
  const stageUnits = units.filter(unit => unit.stage === stage)
  const doneUnits = units.filter(unit => progress.unitsPassed.includes(unit.id)).length
  return <>
    <div className="kicker">{m ? <Link to="/learn">课程目录　/　阶段 {moduleId}</Link> : '古典吉他　/　学习手册'}</div>
    <h1>{m?.title ?? (progressPage ? '学习进度' : '课程目录')}</h1>
    {!m && <><p>建议依次学习。每课按讲解、引导推导、专项练习、实际应用和掌握检查推进。</p>
      <Continue />
      <p><Link to="/learn/0/diagnose">阶段 0 入学诊断 →</Link></p>
      <div className="rule-heading"><h2>十一个阶段</h2><span>已完成 {progress.completed.length} / {catalog.length} 课</span></div>
      <Path /></>}
    {progressPage && <>
      <div className="rule-heading"><h2>阶段 0–1 模块</h2><span>{doneUnits} / {units.length}　{Math.round(doneUnits / units.length * 100)}%</span></div>
      {units.map(unit => {
        const done = unit.lessons.filter(id => progress.completed.includes(id)).length
        const percent = Math.round(done / unit.lessons.length * 100)
        return <p key={unit.id}>{unit.id}　{unit.title}　{done} / {unit.lessons.length}　{percent}%　{progress.unitsPassed.includes(unit.id) ? '✓ 已完成' : '未完成'}</p>
      })}
      <p>学习记录只保存在此浏览器中。重置会清除课程与练习记录，并恢复默认调性、显示和音量。</p>
      <Action onClick={() => { reset(); setCleared(true) }}>重置本地进度</Action>
      {cleared && <p role="status">已恢复初始设置。<Link to="/learn/0/1">从第一课开始 →</Link></p>}
    </>}
    {m && <>
      <p className="goal">目标　{m.goal}</p>
      <p>知识依赖　{m.chain}</p>
      <p>实践任务　{m.practice}</p>
      <p>通过标准　{m.pass}</p>
      {stage === 0 && <p><Link className="primary" to="/learn/0/diagnose">开始入学诊断 →</Link></p>}
    </>}
    {(m || progressPage) && stageUnits.length > 0 && m && stageUnits.map(unit => <section key={unit.id}>
      <div className="rule-heading"><h2>{unit.id}　{unit.title}</h2><span>{unit.lessons.length} 课</span></div>
      {unit.lessons.map(id => {
        const lesson = catalog.find(item => item.id === id)!
        const ready = available(lesson, gate)
        const done = progress.completed.includes(lesson.id)
        const mastery = progress.mastery[lesson.id]
        return <Link className={`entry ${ready ? '' : 'muted'}`} key={lesson.id} to={lesson.path}>
          <strong>{lesson.id}　{lesson.title}</strong>
          <span>{mastery && `理解${mastery.understand ? '✓' : '·'} 应用${mastery.apply ? '✓' : '·'} 迁移${mastery.transfer ? '✓' : '·'}　`}
            {done ? '✓ 已完成' : ready ? '可学习 →' : courses[lesson.id] ? '尚未开放' : '正在编写'}</span>
        </Link>
      })}
      <Link className={`entry ${unitReady(unit, gate) ? '' : 'muted'}`} to={`/learn/${unit.stage}/unit/${unit.id}`}>
        <strong>{unit.title}模块测验</strong>
        <span>{progress.unitsPassed.includes(unit.id) ? '✓ 已通过' : unitReady(unit, gate) ? '可测验 →' : '尚未开放'}</span>
      </Link>
    </section>)}
    {m && (stage === 0 || stage === 1) &&
      <Link className={`entry ${stageTestReady(stage, gate) ? '' : 'muted'}`} to={`/learn/${stage}/test`}>
        <strong>阶段 {stage} 最终测试</strong>
        <span>{progress.stagesPassed.includes(stage) ? '✓ 已通过' : stageTestReady(stage, gate) ? '可测验 →' : '尚未开放'}</span>
      </Link>}
    {(m || progressPage) && !stageUnits.length && <>
      <div className="rule-heading"><h2>{m ? '建议顺序' : '最近小测'}</h2></div>
      {catalog.filter(l => m ? l.module === stage : courses[l.id]).map(l => {
        const ready = available(l, gate)
        const done = progress.completed.includes(l.id)
        return <Link className={`entry ${ready ? '' : 'muted'}`} key={l.id} to={l.path}>
          <strong>{l.id}　{l.title}</strong>
          <span>{done ? '✓ 已完成' : ready ? '可学习 →' : courses[l.id] ? '尚未开放' : '正在编写'}</span>
        </Link>
      })}
    </>}
    {m && !stageOpen(stage, gate) &&
      <><p>本阶段尚未开放，可先学习已开放的课程。</p>
        <p><Action className="primary" onClick={() => save({ opened: openKeys(progress, [`stage:${stage}`]) })}>直接开始</Action></p>
        <Continue /></>}
    {m && stage >= 1 && stageOpen(stage, gate) && <Analysis stage={stage} />}
  </>
}

export function About() {
  const { reset } = useMusic()
  const [cleared, setCleared] = useState(false)
  return <article>
    <div className="kicker">弦上乐理　/　附录</div>
    <h1>关于与术语</h1>
    <h2>标准定弦与记谱</h2>
    <p>从六弦到一弦，空弦实际音高是 E2、A2、D3、G3、B3、E4。相邻弦之间通常为纯四度，三弦与二弦之间为大三度。高音谱号下的吉他记谱比实际发声高一个八度，六线谱从上到下为一弦到六弦。</p>
    <h2>术语表</h2>
    <dl>
      <dt>空弦</dt><dd>左手不按品时拨响的弦，六线谱记为 0。</dd>
      <dt>半音与把位</dt><dd>相邻品相差半音，左手食指所在品决定把位。</dd>
      <dt>音名与唱名</dt><dd>C 大调中，C D E F G A B 对应 do re mi fa sol la si。换调后，主音仍唱 do。</dd>
      <dt>等音</dt><dd>同一实际音高的不同写法，如 F♯ 与 G♭。</dd>
      <dt>半音与全音</dt><dd>半音是最小的音高距离，全音等于两个半音。字母相邻的半音叫自然半音，同一字母变化得到的叫变化半音。</dd>
      <dt>音程度数与性质</dt><dd>度数按字母计算，性质看半音数，例如大三度、纯五度。</dd>
      <dt>音程转位与协和</dt><dd>上下方音互换八度位置即转位。纯一度、纯四度、纯五度、纯八度为完全协和；大小三度与大小六度为不完全协和。</dd>
      <dt>和弦与横按</dt><dd>多个音按一定关系组成和弦；同一手指按住同品多根弦称横按。</dd>
    </dl>
    <h2>采样来源</h2>
    <p>主库：<a href="https://github.com/facebookincubator/Meta-open-sound">Meta Nylon Guitar</a> · CC0<br />
      备用库：<a href="http://freepats.zenvoid.org/Guitar/acoustic-guitar.html">FreePats Spanish Classical Guitar</a> · CC0</p>
    <p>乐谱字体：Bravura · <a href={fontLicense}>SIL 开放字体许可 1.1</a></p>
    <h2>本地进度</h2>
    <p>学习记录只保存在此浏览器中。重置会清除课程与练习记录，并恢复默认调性、显示和音量。</p>
    <Action onClick={() => { reset(); setCleared(true) }}>重置本地进度</Action>
    {cleared && <p role="status">已恢复初始设置。<Link to="/learn/0/1">从第一课开始 →</Link></p>}
  </article>
}
