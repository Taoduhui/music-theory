import { stage0Courses, stage0Test, unitTests0 } from './stage0'
import { stage1Courses, stage1Test, unitTests1 } from './stage1'
import type { Key, PlaybackMode, Position } from './theory'

export const labs = {
  fretboard: '指板探索', staff: '谱表与六线谱', circle: '五度圈',
  chords: '和弦实验室', progressions: '进行实验室', 'figured-bass': '数字低音',
}
export const practices = {
  'find-note': '找音', ear: '听音', spell: '构唱与拼写', realize: '和声实现',
}

export type StaffTone = { midi: number; name: string }
export type Mastery = 'understand' | 'apply' | 'transfer'
export type Question = {
  prompt: string
  answer: string
  options: string[]
  why: string
  miss?: string
  skill?: string
  staff?: StaffTone[]
  listen?: PlaybackMode
  notes?: Position[]
  spell?: number
  pick?: Position
  picks?: Position[]
  anyPick?: boolean
  key?: Key
}
export type LectureBoard = { after: number; caption: string; staff: StaffTone[]; key?: Key }
export type LectureStep = { title: string; body: string; after?: 'circle' | 'staff'; boards?: LectureBoard[] }
export type Course = {
  goal: string
  text: string
  lecture?: LectureStep[]
  lectureStaff?: StaffTone[]
  lectureNotes?: Position[]
  circle?: boolean
  staff?: boolean
  fretboard?: boolean
  concert?: boolean
  harmony?: boolean
  max?: number
  showNames?: boolean
  lab: keyof typeof labs
  pretest?: Question[]
  guided: Question[]
  practice: Question[]
  apply: Question[]
  check: Record<Mastery, Question[]>
}
export type Unit = { id: string; stage: number; title: string; lessons: string[]; diagnosis: number[] }

const later = [
  {
    title: '调内和弦与和弦级数',
    chain: '调性 → 自然和弦 → 罗马数字 → 大小调和弦体系',
    goal: '理解一个调中为什么会出现这七个基本三和弦，以及它们之间有什么关系。',
    practice: '选择 C、G、D、A、F，写出七个三和弦并标注罗马数字，再把同一级数进行移调演奏。',
    pass: '任意给出一个大小调，都能够构建其基本调内三和弦，并准确使用罗马数字表达。',
    lessons: ['从音阶构建调内三和弦', '平行调与关系调', '罗马数字与和弦名称、级数、功能'],
  },
  {
    title: '基础声部进行',
    chain: '声部概念 → 声部运动 → 和弦连接 → 四部和声',
    goal: '理解和弦不仅是多个音同时发声的集合，还是多个独立声部在时间上的运动。',
    practice: '为 C–F–G–C 与 Am–Dm–E7–Am 写出四部和声，在吉他上找出可演奏排列，并分声部练习。',
    pass: '能够解释一组和弦为什么这样连接，并能在吉他上找到相对合理、可演奏的声部排列。',
    lessons: ['低音、内声部与旋律声部', '四种声部运动', '四部和声基本规则', '从 I–IV–V–I 开始的和弦连接'],
  },
  {
    title: '和声功能与和弦进行',
    chain: '主功能 → 下属功能 → 属功能 → 终止式',
    goal: '解释这些和弦为什么会按照某种顺序出现。',
    practice: '分析一首已会弹的古典吉他短曲，并写一段八小节 C 大调短乐句后在吉他上编配演奏。',
    pass: '不仅能说出某个和弦是 V 级，还能解释它为什么出现在这个位置，以及它下一步通常倾向于怎样解决。',
    lessons: ['主、下属、属三种功能', '和弦进行的基本逻辑', '终止式与乐句收束'],
  },
  {
    title: '和弦转位与低音进行',
    chain: '第一、第二转位 → 低音线条 → 数字低音 → 六四和弦',
    goal: '从只关注和弦是什么，转向关注和弦的低音如何构成音乐线条。',
    practice: '为低音 C–B–A–G–F–E–D–G–C 选择和弦，比较原位与转位，并让低音与上方声部相对独立。',
    pass: '能够根据低音线条推断和声，并在吉他上实现低音与上方声部相对独立的演奏。',
    lessons: ['三和弦转位与数字低音记号', '终止、经过与踏板四六和弦', '低音进行', '数字低音的阅读与实现'],
  },
  {
    title: '七和弦与不协和音处理',
    chain: '七和弦构成 → 七和弦转位 → 不协和音解决',
    goal: '理解七和弦的功能，掌握不协和音的倾向与解决。',
    practice: '演奏 Dm7–G7–C 与 Bm7♭5–E7–Am，先听三音与七音的移动，再扩展为完整排列与分解。',
    pass: '能够解释七和弦的不稳定性来自哪里，并能在吉他上演奏出有明确解决方向的声部进行。',
    lessons: ['调内七和弦', '属七和弦的倾向与解决', '导七、ii7 与其他七和弦'],
  },
  {
    title: '旋律与和声的结合',
    chain: '非和弦音 → 装饰性旋律 → 对位 → 多声部组织',
    goal: '理解旋律音不一定属于当前和弦，以及多个声部如何在和声框架下独立发展。',
    practice: '拆出低音与主旋律，标注和弦音与非和弦音，并尝试为一段简单低音写出独立旋律。',
    pass: '能够把一段吉他音乐拆成独立声部，识别非和弦音，并解释这些音如何在旋律与和声之间发挥作用。',
    lessons: ['和弦音与非和弦音', '旋律与和弦的关系', '二声部对位基础'],
  },
  {
    title: '半音化和声',
    chain: '副属和弦 → 离调 → 借用和弦 → 那不勒斯和弦 → 增六和弦',
    goal: '理解古典音乐为什么会使用调外音，以及这些变化如何强化调性和表达音乐情绪。',
    practice: '以 C 大调 I–IV–V–I 为底，分别加入 V/V、借用和弦、那不勒斯六和弦与增六和弦，并比较色彩。',
    pass: '在乐谱中看到调外音或特殊和弦时，能够区分副属、借用和弦、转调以及其他半音化和声。',
    lessons: ['副属和弦与离调', '平行大小调的借用和弦', '那不勒斯六和弦', '意大利、法国与德国增六和弦'],
  },
  {
    title: '转调与大型音乐结构',
    chain: '近关系调 → 转调 → 乐句 → 乐段 → 曲式与整体调性布局',
    goal: '理解作曲家如何通过和声组织一个乐句、乐段乃至整首作品。',
    practice: '选择一首有明确调性变化的古典吉他作品，标出主调、离调位置、终止式，并绘制调性结构图。',
    pass: '不仅可以解释某个小节的和弦，还能够解释这段音乐为什么在这里转调、为什么在这里形成终止，以及和声如何支持整体曲式。',
    lessons: ['转调及其与离调的区别', '和声模进', '乐句、乐段与曲式'],
  },
  {
    title: '综合应用',
    chain: '作品分析 → 旋律配和声 → 吉他编配 → 独立完成分析',
    goal: '把前面各阶段的能力合在一起，独立完成分析、配和声与吉他编配。',
    practice: '完整分析一首古典吉他作品，为一段旋律配和声，并把同一组和声编成不同的吉他织体。',
    pass: '独立分析一首中等难度的古典吉他作品，并能够给一段简单的旋律进行有逻辑的和声编配。',
    lessons: ['完整作品和声分析', '旋律配和声', '古典吉他上的重新编配'],
  },
]

export const modules = [
  {
    title: '基础乐理与和弦知识',
    chain: '音名与半音 → 音程 → 音阶调号 → 三和弦 → 七和弦',
    goal: '能够独立构建和分析弦，说明一个和弦由什么构成、为什么这样构成。',
    practice: '从陌生根音写出音阶、三和弦与七和弦，并在五线谱上标出组成音与转位。',
    pass: '不依赖现成和弦表，能够完成从音名到和弦构建的全过程。',
    lessons: [
      '音名与基本音高', '音名拼写与等音', '音程的度数', '音程的性质', '音程转位与协和性',
      '大调音阶', '小调音阶', '调号与调性判断', '三和弦构成', '三和弦转位',
      '三和弦的独立构建与识别', '七和弦构成', '七和弦转位', '七和弦综合训练',
    ],
  },
  {
    title: '吉他指板上的和弦体系',
    chain: '定弦音名 → 指板音程 → 和弦音定位 → 和弦排列 → 综合应用',
    goal: '把音程与和弦理论转化为指板上的实际音高位置和和弦排列。',
    practice: '从指定根音出发，在不同弦组构建三和弦与七和弦，并比较开放位置与高把位。',
    pass: '能够从和弦的理论构成出发，在古典吉他指板上自主寻找和弦排列。',
    lessons: [
      '标准调弦与空弦音', '品位与半音关系', '同一根弦上的音程', '相邻弦之间的音程', '八度形状与同音定位',
      '根音定位', '三音与五音定位', '构建不同弦组的三和弦', '三和弦转位与排列',
      '开放排列与密集排列', '六弦和弦的组成与重复音', '开放弦与封闭排列', '七和弦在指板上的排列',
      '和弦指法的自主设计', '从和弦名称到指板', '从指板到和弦名称', '同一和弦的不同实现', '吉他和弦小型编配',
    ],
  },
  ...later,
]

export const units: Unit[] = [
  { id: '0.1', stage: 0, title: '音高与音名', lessons: ['0.1', '0.2'], diagnosis: [5] },
  { id: '0.2', stage: 0, title: '音程体系', lessons: ['0.3', '0.4', '0.5'], diagnosis: [0] },
  { id: '0.3', stage: 0, title: '音阶与调号', lessons: ['0.6', '0.7', '0.8'], diagnosis: [1] },
  { id: '0.4', stage: 0, title: '三和弦', lessons: ['0.9', '0.10', '0.11'], diagnosis: [2, 4] },
  { id: '0.5', stage: 0, title: '七和弦', lessons: ['0.12', '0.13', '0.14'], diagnosis: [3] },
  { id: '1.1', stage: 1, title: '标准调弦与音名', lessons: ['1.1', '1.2'], diagnosis: [] },
  { id: '1.2', stage: 1, title: '指板音程关系', lessons: ['1.3', '1.4', '1.5'], diagnosis: [] },
  { id: '1.3', stage: 1, title: '和弦音定位', lessons: ['1.6', '1.7', '1.8', '1.9'], diagnosis: [] },
  { id: '1.4', stage: 1, title: '和弦排列', lessons: ['1.10', '1.11', '1.12', '1.13', '1.14'], diagnosis: [] },
  { id: '1.5', stage: 1, title: '综合应用', lessons: ['1.15', '1.16', '1.17', '1.18'], diagnosis: [] },
]

export const catalog = modules.flatMap((module, index) => module.lessons.map((title, i) => ({
  title, module: index, id: `${index}.${i + 1}`, path: `/learn/${index}/${i + 1}`,
})))
export type Lesson = typeof catalog[number]
export type Resume = { id: string; title: string; path: string }

export const courses: Partial<Record<string, Course>> = { ...stage0Courses, ...stage1Courses }
export const unitTests: Record<string, Question[]> = { ...unitTests0, ...unitTests1 }
export const stageTests: Record<number, Question[]> = { 0: stage0Test, 1: stage1Test }

export function unitOf(lessonId: string) {
  return units.find(unit => unit.lessons.includes(lessonId))
}

export function implemented(stage: number) {
  return catalog.filter(lesson => lesson.module === stage && courses[lesson.id])
}

type Gate = {
  completed: string[]
  unitsPassed: string[]
  stagesPassed: number[]
  opened: string[]
}

export function stageOpen(stage: number, gate: Gate) {
  if (stage <= 0) return true
  if (gate.opened.includes(`stage:${stage}`)) return true
  if (stage === 1) return gate.stagesPassed.includes(0)
  if (stage === 2) return gate.stagesPassed.includes(1)
  const previous = implemented(stage - 1)
  return previous.length > 0 && previous.every(lesson => gate.completed.includes(lesson.id))
}

export function available(lesson: Lesson, gate: Gate) {
  if (!courses[lesson.id]) return false
  if (gate.opened.includes(lesson.id)) return true
  if (!stageOpen(lesson.module, gate)) return false
  const list = catalog.filter(item => item.module === lesson.module)
  const index = list.findIndex(item => item.id === lesson.id)
  if (index <= 0) return true
  const previous = list[index - 1]
  if (!gate.completed.includes(previous.id)) return false
  const unit = unitOf(previous.id)
  if (unit && unit.lessons.at(-1) === previous.id && !gate.unitsPassed.includes(unit.id)) return false
  return true
}

export function unitReady(unit: Unit, gate: Gate) {
  if (gate.opened.includes(unit.id)) return true
  return unit.lessons.every(id => gate.completed.includes(id)) && stageOpen(unit.stage, gate)
}

export function stageTestReady(stage: number, gate: Gate) {
  if (gate.opened.includes(`${stage}.test`)) return true
  const stageUnits = units.filter(unit => unit.stage === stage)
  return stageUnits.every(unit => gate.unitsPassed.includes(unit.id))
}

export function resumeLesson(last: string, gate: Gate): Resume | undefined {
  if (!gate.completed.includes('0.1') && last !== '/learn/0/diagnose') {
    const first = catalog[0]
    if (!gate.completed.length) return { id: first.id, title: first.title, path: first.path }
  }
  for (const unit of units) {
    if (unitReady(unit, gate) && !gate.unitsPassed.includes(unit.id)) {
      return { id: unit.id, title: `${unit.title}模块测验`, path: `/learn/${unit.stage}/unit/${unit.id}` }
    }
  }
  for (const stage of [0, 1]) {
    if (stageTestReady(stage, gate) && !gate.stagesPassed.includes(stage)) {
      return { id: `${stage}.test`, title: `阶段 ${stage} 最终测试`, path: `/learn/${stage}/test` }
    }
  }
  const pending = catalog.filter(lesson => available(lesson, gate) && !gate.completed.includes(lesson.id))
  const hit = pending.find(lesson => lesson.path === last) ?? pending[0]
  return hit ? { id: hit.id, title: hit.title, path: hit.path } : undefined
}

export function nextAfter(lesson: Lesson, gate: Gate) {
  return resumeLesson(lesson.path, gate)
}

export function lessonQuestions(course: Course) {
  return [...course.guided, ...course.practice, ...course.apply, ...course.check.understand, ...course.check.apply, ...course.check.transfer]
}
