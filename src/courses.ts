import { fullName, keys, locationName, openStrings, pitch, sung, withCSolfege, type Key, type Position } from './theory'

export const labs = {
  fretboard: '指板探索', staff: '谱表与六线谱', circle: '五度圈',
  chords: '和弦实验室', progressions: '进行实验室', 'figured-bass': '数字低音',
}
export const practices = {
  'find-note': '找音', ear: '听音', spell: '构唱与拼写', realize: '和声实现',
}
export const modules = [
  { title: '定向', lessons: ['定弦与空弦', '品位、半音与把位', '同音异名与等音', '五线谱、六线谱与移调记谱'] },
  { title: '乐理基础', lessons: ['半音、全音与变化音', '音程性质', '音程转位与协和性'] },
  { title: '调与音阶', lessons: ['大调与可移动音阶型', '调号与五度圈', '三种小调', '教会调式入门'] },
  { title: '和弦', lessons: ['三和弦性质', '转位与低音', '重复、省略与吉他排列', '常用古典吉他和弦型的推导'] },
  { title: '和声功能', lessons: ['调内三和弦与罗马数字', '主、下属、属功能', '终止式与乐句', 'I-IV-V-I 的声部进行'] },
  { title: '吉他和声实践', lessons: ['三度与六度音阶', '低音加内声部', '数字低音：两声部到四声部', '简单旋律和声化'] },
  { title: '进阶和声', lessons: ['属七与导七', '副属与离调', '那不勒斯六和弦与增六和弦', '近关系转调'] },
  { title: '曲目分析', lessons: ['教学曲片段：大调终止式', '教学曲片段：小调与关系调', '教学曲片段：模进与副属'] },
]
export const catalog = modules.flatMap((module, index) => module.lessons.map((title, i) => ({
  title, module: index, id: `${index}.${i + 1}`, path: `/learn/${index}/${i + 1}`,
})))
export type Lesson = typeof catalog[number]
export type Question = {
  prompt: string
  answer: string
  options: string[]
  why: string
  note?: Position
}
type Step = { target: Position; hint: string; key?: Key }
export type Course = {
  goal: string
  text: string
  steps: Step[]
  questions: Question[]
  lab: keyof typeof labs
}
const [C, , G] = keys
const F = keys.find(k => k.tonic === 'F' && k.mode === 'major')!
const treble = (fret: number) => ({ string: 1, fret })
const openNames = openStrings.map(p => fullName(pitch(p), C))
const openSung = openStrings.map(p => withCSolfege(fullName(pitch(p), C), pitch(p), C))
const spellingPairs = [
  ['F♯', 'G♭', 'G 大调', '第七级要用 F，升高半音得到 F♯。'],
  ['B♭', 'A♯', 'F 大调', '第四级要用 B，降低半音得到 B♭。'],
  ['C♯', 'D♭', 'D 大调', '第七级要用 C，升高半音得到 C♯。'],
  ['E♭', 'D♯', 'B♭ 大调', '第四级要用 E，降低半音得到 E♭。'],
  ['G♯', 'A♭', 'A 大调', '第七级要用 G，升高半音得到 G♯。'],
  ['A♭', 'G♯', 'E♭ 大调', '第四级要用 A，降低半音得到 A♭。'],
]

// Content is independent of the page shell. Missing lessons remain visible in the catalog.
export const courses: Partial<Record<string, Course>> = {
  '0.1': {
    goal: '按六弦到一弦的顺序，找到六根空弦并说出它们的音名和音高。',
    text: '左手不按品，直接拨响的弦叫空弦。最粗的六弦在图的最下方，最细的一弦在最上方。由下向上依次是 E2、A2、D3、G3、B3、E4。字母是音名，数字区分不同的八度；两根 E 弦相隔两个八度。C 大调唱名把 C、D、E、F、G、A、B 依次唱作 do、re、mi、fa、sol、la、si，因此六根空弦对应 mi、la、re、sol、si、mi。',
    steps: openStrings.map((target, i) => ({
      target, hint: `点琴枕左侧的 ${target.string} 弦空弦，听 ${openSung[i]}。`,
    })),
    questions: openStrings.map((note, i) => ({
      prompt: `第 ${note.string} 弦不按品时，实际音高是什么？`, answer: openSung[i],
      options: openSung, why: `从最粗的六弦向上数，第 ${i + 1} 根是 ${openSung[i]}。`, note,
    })),
    lab: 'fretboard',
  },
  '0.2': {
    goal: '在一弦上找到高八度的 E，并根据品位说出音名。',
    text: '把空弦记作 0。向右每跨一品，音高升一个半音，两个音之间的距离叫音程。E 到 F、B 到 C 只隔一品，其余相邻字母隔两品。一弦从 E4 开始，在 1、3、5、7、8、10、12 品依次是 F、G、A、B、C、D、E。左手食指对准第几品，就称第几把位。',
    steps: Array.from({ length: 13 }, (_, fret) => ({
      target: treble(fret),
      hint: fret === 12 ? `点一弦 12 品，听比空弦高一个八度的 ${withCSolfege('E5', 76, C)}。`
        : `点${locationName(treble(fret))}，${fret ? '听比上一步高半音的声音' : `记住起点 ${withCSolfege('E4', 64, C)}`}。`,
    })),
    questions: [1, 3, 5, 7, 8, 10, 12].map(fret => ({
      prompt: `一弦 ${fret} 品的实际音高是什么？`, answer: sung(fullName(64 + fret, C)),
      options: ['F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5'].map(sung),
      why: `从 ${sung('E4')} 升高 ${fret} 个半音就是 ${sung(fullName(64 + fret, C))}。`, note: treble(fret),
    })),
    lab: 'fretboard',
  },
  '0.3': {
    goal: '在同一品位认出两种等音写法，并按调性选择音名。',
    text: '升号（♯）把音升高半音，降号（♭）把音降低半音。F 升高和 G 降低听起来一样，叫等音。调名的第一个音是主音，从它开始按字母排列的七个音叫音阶。大调各级依次唱 do、re、mi、fa、sol、la、si。第七级在主音下方一品，第四级在主音上方五品，每个字母只用一次。C 大调全用自然音；G 大调的第七级是 F♯，F 大调的第四级是 B♭。',
    steps: [
      { target: treble(1), key: C, hint: `在 C 大调里，点一弦 1 品的 ${withCSolfege('F', 65, C)}。` },
      { target: treble(2), key: G, hint: `现在是 G 大调。点一弦 2 品，听第七级 ${withCSolfege('F♯', 66, G)}。` },
      { target: treble(2), key: F, hint: `换到 F 大调，再点一弦 2 品。这里把调外音写成 ${withCSolfege('G♭', 66, F)}，声音不变。` },
      { target: treble(6), key: F, hint: `点一弦 6 品，听 F 大调第四级 ${withCSolfege('B♭', 70, F)}。` },
    ],
    questions: spellingPairs.map(([answer, other, key, why], i) => ({
      prompt: `${key}的第${i % 2 ? '四' : '七'}级应怎样写？`, answer: sung(answer),
      options: [answer, other, answer[0]].map(sung),
      why: why.replace(/[A-G][♯♭]?/g, sung),
    })),
    lab: 'fretboard',
  },
  '0.4': {
    goal: '用六线谱找到弦位，并从五线谱的记谱音推算实际音高。',
    text: '五线谱左侧的高音谱号把从下数第二条线定为 G4。沿线与间交替向上，每步升一个字母，超出五线就加短线。吉他记谱比实际声音高一个八度：看到 E3，听到的是 E2。下方六线谱的每条线对应一根弦，从上到下是一至六弦，数字表示品位。竖直对齐的音可同时弹成和弦，也可从低到高分解弹出。',
    steps: openStrings.map((target, i) => ({
      target, hint: `点${locationName(target)}，核对六线谱的 0 和记谱音 ${withCSolfege(fullName(pitch(target) + 12, C), pitch(target) + 12, C)}，听实际音 ${openSung[i]}。`,
    })),
    questions: openStrings.map((note, i) => ({
      prompt: `吉他谱上写着 ${sung(fullName(pitch(note) + 12, C))}，实际听到什么音？`, answer: openSung[i],
      options: [openSung[i], sung(fullName(pitch(note) + 12, C)), sung(fullName(pitch(note) - 12, C))],
      why: `吉他实际发声比记谱低一个八度，音名与唱名不变，八度数减一。`, note,
    })),
    lab: 'staff',
  },
}

export function available(lesson: Lesson, completed: string[]) {
  return !!courses[lesson.id] && catalog.filter(l => l.module === lesson.module - 1).every(l => completed.includes(l.id))
}

export function resumeLesson(last: string, completed: string[]) {
  const pending = catalog.filter(l => available(l, completed) && !completed.includes(l.id))
  return pending.find(l => l.path === last) ?? pending[0]
}

function shuffle<T>(items: T[]) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function drawQuiz(bank: Question[]) {
  const unique = new Map(bank.map(q => [q.prompt, q]))
  if (unique.size < 5) throw new Error('每课至少需要五个不同题干')
  return shuffle([...unique.values()]).slice(0, 5).map(q => ({ ...q, options: shuffle(q.options) }))
}
