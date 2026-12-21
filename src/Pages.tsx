import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, LockKeyhole } from 'lucide-react'
import fontLicense from '@vexflow-fonts/bravura/LICENSE.txt?url'
import { Action } from './controls'
import { available, catalog, courses, modules, resumeLesson } from './courses'
import { Guitar } from './Guitar'
import { Unavailable } from './Lab'
import { useMusic } from './state'

function Continue() {
  const { progress: { completed, lastLesson } } = useMusic()
  const next = resumeLesson(lastLesson, completed)
  if (!next) return <Link className="primary" to="/learn">已学完开放课程 · 回顾课程 <ArrowRight /></Link>
  return <Link className="primary" to={next.path}>
    {lastLesson ? '继续学习' : '开始学习'}　{next.id} {next.title}<ArrowRight size={18} />
  </Link>
}

function Path() {
  const { progress: { completed } } = useMusic()
  return <div className="path">
    {modules.map(({ title, lessons }, i) => {
      const items = catalog.filter(l => l.module === i)
      const count = items.filter(l => completed.includes(l.id)).length
      const ready = items.some(l => available(l, completed))
      const done = count === lessons.length
      return <Link key={title} to={`/learn/${i}`} className={`stage ${!ready ? 'muted' : ''}`}>
        <span className="serial">0{i}</span>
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
        <p>从六根空弦出发，对照指板与谱面，<br />听清每一个音，读懂和声的走向。</p>
        <Continue />
      </div>
    </section>
    <div className="rule-heading"><h2>学习路径</h2><span>已完成 {progress.completed.length} / {catalog.length} 课</span></div>
    <Path />
    <div className="extras">
      <Link to="/lab">实验室　<span>对照指板与谱表</span> <ArrowRight /></Link>
      <Link to="/practice">练习　<span>查看练习题型</span> <ArrowRight /></Link>
    </div>
  </>
}

export function Directory({ progressPage = false }: { progressPage?: boolean }) {
  const { moduleId } = useParams()
  const { progress } = useMusic()
  const m = moduleId === undefined ? undefined : modules[Number(moduleId)]
  if (moduleId && !m) return <Unavailable title="未找到模块" />
  return <>
    <div className="kicker">{m ? <Link to="/learn">课程目录　/　模块 0{moduleId}</Link> : '古典吉他　/　学习手册'}</div>
    <h1>{m?.title ?? (progressPage ? '学习进度' : '课程目录')}</h1>
    {!m && <><p>建议依次学习。完成每课带练后即可进入小测，答对 4 / 5 题通过。</p>
      <Continue />
      <div className="rule-heading"><h2>八个模块</h2><span>已完成 {progress.completed.length} / {catalog.length} 课</span></div>
      <Path /></>}
    {(m || progressPage) && <>
      <div className="rule-heading"><h2>{m ? '建议顺序' : '最近小测'}</h2></div>
      {catalog.filter(l => m ? l.module === Number(moduleId) : courses[l.id]).map(l => {
        const ready = available(l, progress.completed)
        const done = progress.completed.includes(l.id)
        const score = progress.scores[l.id]
        return <Link className={`entry ${ready ? '' : 'muted'}`} key={l.id} to={l.path}>
          <strong>{l.id}　{l.title}</strong>
          <span>{score !== undefined && `最近 ${score} / 5　`}
            {done ? '✓ 已完成' : ready ? '可学习 →' : '尚未开放'}</span>
        </Link>
      })}
      {m && !catalog.some(l => l.module === Number(moduleId) && available(l, progress.completed)) &&
        <><p>本模块尚未开放，可先学习已开放的课程。</p><Continue /></>}
    </>}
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
