import { useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { AudioLines, BookOpen, ChartNoAxesColumn, LibraryBig, Music2, PanelsTopLeft } from 'lucide-react'
import { Toolbar } from './controls'
import { practices } from './courses'
import { Lab, Tools, Unavailable } from './Lab'
import { LessonPage, UnitPage } from './Lesson'
import { Diagnose } from './Diagnose'
import { About, Directory, Home } from './Pages'
import { useMusic } from './state'
import './style.css'

const links = [
  { path: '/learn', title: '课程', Icon: BookOpen },
  { path: '/lab', title: '实验室', Icon: PanelsTopLeft },
  { path: '/practice', title: '练习', Icon: AudioLines },
  { path: '/repertoire', title: '曲目', Icon: Music2 },
  { path: '/progress', title: '进度', Icon: ChartNoAxesColumn },
]

export function App() {
  const { pathname } = useLocation()
  const { progress, storageError } = useMusic()
  const lab = (pathname === '/lab/fretboard' && progress.guided.includes('1.1'))
    || (pathname === '/lab/staff' && progress.guided.includes('0.1'))
  useEffect(() => { document.querySelector('main')!.scrollTop = 0 }, [pathname])
  return <>
    <header>
      <Link to="/" className="brand"><span className="seal" aria-hidden="true" />弦上乐理</Link>
      <Toolbar lab={lab} />
    </header>
    <div className="shell">
      <nav>
        {links.map(({ path, title, Icon }) => <NavLink key={path} to={path}>
          <Icon size={20} strokeWidth={1.6} />{title}
        </NavLink>)}
      </nav>
      <div className="content">
        <main>
          {storageError && <p role="status" className="wrong">当前浏览器无法保存进度，刷新后记录可能丢失。</p>}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Directory />} />
            <Route path="/learn/:moduleId" element={<Directory />} />
            <Route path="/learn/0/diagnose" element={<Diagnose />} />
            <Route path="/learn/:moduleId/unit/:unitId" element={<UnitPage />} />
            <Route path="/learn/:moduleId/:lessonId" element={<LessonPage />} />
            <Route path="/lab" element={<Tools />} />
            <Route path="/lab/:slug" element={<Lab />} />
            <Route path="/practice" element={<Tools practice />} />
            {Object.entries(practices).map(([slug, name]) =>
              <Route key={slug} path={`/practice/${slug}`} element={<Unavailable title={name} />} />)}
            <Route path="/repertoire" element={<Unavailable title="曲目目录" />} />
            <Route path="/repertoire/:pieceId" element={<Unavailable title="曲目分析" />} />
            <Route path="/progress" element={<Directory progressPage />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Unavailable title="未找到页面" reason="请检查链接，或从课程开始学习。" />} />
          </Routes>
        </main>
        <footer><Link to="/">弦上乐理 · 首页</Link><Link to="/about"><LibraryBig size={16} />关于与术语</Link></footer>
      </div>
    </div>
  </>
}
