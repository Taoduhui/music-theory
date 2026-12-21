import {
  consonance, fullName, intervalTitle, invertName, keys, locationName, namedInterval, openStrings,
  pitch, places, sung, withCSolfege, type Key, type PlaybackMode, type Position,
} from './theory'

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
  notes?: Position[]
  staff?: boolean
  listen?: PlaybackMode
}
export type Step = {
  target: Position
  hint: string
  key?: Key
  keep?: Position[]
  play?: PlaybackMode
  semitones?: number
  interval?: string
  reach?: number
}
export type Course = {
  goal: string
  text: string
  steps: Step[]
  questions: Question[]
  lab: keyof typeof labs
  max?: number
  staff?: boolean
  cSolfege?: boolean
  showNames?: boolean
}
const [C, , G] = keys
const F = keys.find(k => k.tonic === 'F' && k.mode === 'major')!
const treble = (fret: number) => ({ string: 1, fret })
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
    staff: true,
    cSolfege: true,
  },
}

const C4 = { string: 2, fret: 1 }
const same = (root: Position, semitones: number) => ({ string: root.string, fret: root.fret + semitones })
const firstPlace = (root: Position, midi: number, gap: number) =>
  places(midi, 12).find(p => reachGap(root, p) === gap) ?? places(midi, 12)[0]
function reachGap(a: Position, b: Position) {
  return Math.abs(a.string - b.string)
}
function pairWhy(a: Position, b: Position, kind: string) {
  const gap = Math.abs(pitch(b) - pitch(a))
  return `${locationName(a)} 与 ${locationName(b)} 相差 ${gap} 个半音，构成${kind}。`
}

function halfSteps(): Course {
  const root = C4
  const questions: Question[] = [
    [{ string: 2, fret: 1 }, { string: 2, fret: 2 }],
    [{ string: 2, fret: 1 }, { string: 2, fret: 3 }],
    [{ string: 1, fret: 0 }, { string: 1, fret: 1 }],
    [{ string: 1, fret: 0 }, { string: 1, fret: 2 }],
    [{ string: 5, fret: 3 }, { string: 5, fret: 4 }],
    [{ string: 5, fret: 3 }, { string: 5, fret: 5 }],
    [{ string: 2, fret: 1 }, { string: 3, fret: 6 }],
    [{ string: 2, fret: 1 }, { string: 3, fret: 7 }],
    [{ string: 3, fret: 0 }, { string: 2, fret: 0 }],
    [{ string: 6, fret: 5 }, { string: 5, fret: 1 }],
  ].map(([a, b]) => {
    const gap = Math.abs(pitch(b) - pitch(a))
    const answer = gap === 1 ? '半音' : '全音'
    return {
      prompt: `${locationName(a)}与${locationName(b)}构成什么？`,
      answer, options: ['半音', '全音', '其他距离'],
      why: pairWhy(a, b, answer), notes: [a, b],
    }
  })
  return {
    goal: '在单弦和相邻弦上找出半音与全音。',
    text: '相邻两品相差半音，隔开一品相差全音；全音等于两个半音。字母相邻且只差半音的叫自然半音，例如 E 到 F、B 到 C。同一字母升高或降低得到的叫变化半音，例如 C 到 C♯。同一根弦上，半音走一品，全音走两品。换到相邻弦时，先找到与根音相同的品位关系，再按半音或全音移动。带练以二弦一品的 C 为根音，向上寻找。',
    steps: [
      { target: root, hint: `先点${locationName(root)}，把 ${fullName(pitch(root), C)} 当作根音。` },
      { target: same(root, 1), keep: [root], semitones: 1, reach: 0, play: 'arpeggio',
        hint: '从 C 向上走半音：点同一弦的下一品。这是变化半音 C 到 C♯。' },
      { target: same(root, 2), keep: [root], semitones: 2, reach: 0, play: 'arpeggio',
        hint: '从 C 向上走全音：点同一弦隔开一品的位置。' },
      { target: firstPlace(root, pitch(root) + 1, 1), keep: [root], semitones: 1, reach: 1, play: 'arpeggio',
        hint: '仍从 C 出发，在相邻弦上找出半音。可先在下方三弦找到同度的 C，再向上一品。' },
      { target: firstPlace(root, pitch(root) + 2, 1), keep: [root], semitones: 2, reach: 1, play: 'arpeggio',
        hint: '在相邻弦上找出从 C 上行的全音。' },
      { target: { string: 1, fret: 1 }, keep: [{ string: 1, fret: 0 }], semitones: 1, reach: 0, play: 'arpeggio',
        hint: '点一弦一品。空弦 E 到 F 是自然半音，字母相邻。' },
      { target: { string: 1, fret: 2 }, keep: [{ string: 1, fret: 1 }], semitones: 1, reach: 0, play: 'arpeggio',
        hint: '点一弦二品。F 到 F♯ 是变化半音，字母不变。' },
    ],
    questions, lab: 'fretboard', max: 12, showNames: true,
  }
}

const intervalRoots = C4
const intervalPlan: { name: string; semis: number; hint: string }[] = [
  { name: '纯一', semis: 0, hint: '纯一度是同度，半音数为 0。点另一个弦上的 C。' },
  { name: '小二', semis: 1, hint: '小二度有 1 个半音。点出与 C 构成小二度的音。' },
  { name: '大二', semis: 2, hint: '大二度有 2 个半音。点出与 C 构成大二度的音。' },
  { name: '小三', semis: 3, hint: '小三度有 3 个半音。点出与 C 构成小三度的音。' },
  { name: '大三', semis: 4, hint: '大三度有 4 个半音。点出与 C 构成大三度的音。' },
  { name: '纯四', semis: 5, hint: '纯四度有 5 个半音。点出与 C 构成纯四度的音。' },
  { name: '增四', semis: 6, hint: '增四度有 6 个半音。点出与 C 构成增四度的音。' },
  { name: '纯五', semis: 7, hint: '纯五度有 7 个半音。点出与 C 构成纯五度的音。' },
  { name: '小六', semis: 8, hint: '小六度有 8 个半音。点出与 C 构成小六度的音。' },
  { name: '大六', semis: 9, hint: '大六度有 9 个半音。点出与 C 构成大六度的音。' },
  { name: '小七', semis: 10, hint: '小七度有 10 个半音。点出与 C 构成小七度的音。' },
  { name: '大七', semis: 11, hint: '大七度有 11 个半音。点出与 C 构成大七度的音。' },
  { name: '纯八', semis: 12, hint: '纯八度有 12 个半音。点出比 C 高八度的音。' },
]

function intervalLesson(): Course {
  const root = intervalRoots
  const questions: Question[] = [
    { notes: [{ string: 1, fret: 0 }, { string: 1, fret: 1 }], staff: true },
    { notes: [root, { string: 2, fret: 3 }], staff: true },
    { notes: [root, { string: 1, fret: 0 }], staff: true },
    { notes: [root, { string: 1, fret: 1 }], staff: true },
    { notes: [root, { string: 1, fret: 3 }], staff: true },
    { notes: [root, { string: 1, fret: 5 }], staff: true },
    { notes: [root, { string: 2, fret: 5 }], listen: 'arpeggio' as const },
    { notes: [root, { string: 1, fret: 8 }], listen: 'block' as const },
    { notes: [{ string: 1, fret: 0 }, { string: 1, fret: 1 }], listen: 'arpeggio' as const },
    { notes: [{ string: 1, fret: 0 }, { string: 1, fret: 2 }], listen: 'block' as const },
    { notes: [root, { string: 3, fret: 5 }], staff: true },
    { notes: [root, { string: 2, fret: 7 }], staff: true },
  ].map((item, i) => {
    const [a, b] = item.notes
    const name = namedInterval(pitch(a), pitch(b), C)
    const title = intervalTitle(name)
    const semis = Math.abs(pitch(b) - pitch(a))
    const near = ['纯一度', '小二度', '大二度', '小三度', '大三度', '纯四度', '增四度', '纯五度', '小六度', '大六度', '小七度', '大七度', '纯八度']
    const options = [title, near[(near.indexOf(title) + 1) % near.length], near[(near.indexOf(title) + near.length - 1) % near.length]]
    const prompt = item.listen
      ? `听辨第 ${i + 1} 组：这两个音构成什么音程？`
      : `看谱：${fullName(pitch(a) + 12, C)} 与 ${fullName(pitch(b) + 12, C)} 构成什么音程？`
    return {
      prompt, answer: title, options,
      why: `${fullName(pitch(a), C)} 到 ${fullName(pitch(b), C)} 是 ${title}，含 ${semis} 个半音。`,
      notes: item.notes, staff: true, listen: item.listen, note: b,
    }
  })
  return {
    goal: '识别纯一度到纯八度的常用音程，并说出其半音数。',
    text: '音程用度数和性质命名。度数按字母计算，C 到 E 中间经过 C、D、E，所以是三度。性质看半音数：小二度 1、大二度 2、小三度 3、大三度 4、纯四度 5、增四度 6、纯五度 7、小六度 8、大六度 9、小七度 10、大七度 11、纯八度 12；纯一度半音数为 0。先后出现的叫旋律音程，同时发声的叫和声音程。带练固定根音 C，在指板上点出指定音程；点对后会标出其余同音程位置。',
    steps: intervalPlan.map(item => {
      const target = item.semis === 0
        ? { string: 3, fret: 5 }
        : places(pitch(root) + item.semis, 12).find(p => p.string === 1 || p.string === 2) ?? places(pitch(root) + item.semis, 12)[0]
      return {
        target, keep: [root], semitones: item.semis, interval: item.name, play: 'arpeggio' as const,
        hint: item.hint,
      }
    }),
    questions, lab: 'fretboard', max: 12, staff: true, showNames: true,
  }
}

function invertLesson(): Course {
  const thirdLow = C4
  const thirdHigh = { string: 1, fret: 0 }
  const sixthLow = { string: 3, fret: 5 }
  const sixthHigh = { string: 1, fret: 5 }
  const invertHigh = { string: 1, fret: 8 }
  const questions: Question[] = [
    ['大三', '写出转位'], ['纯五', '写出转位'], ['小二', '写出转位'], ['大六', '写出转位'],
    ['纯四', '判断协和'], ['大三', '判断协和'], ['小六', '判断协和'], ['增四', '判断协和'],
    ['纯八', '判断协和'], ['小七', '判断协和'],
  ].map(([name, kind]) => {
    if (kind === '写出转位') {
      const answer = intervalTitle(invertName(name))
      return {
        prompt: `${intervalTitle(name)}转位后是什么音程？`,
        answer, options: [answer, intervalTitle(name), ['小三度', '大六度', '纯八度', '小七度'].find(item => item !== answer && item !== intervalTitle(name))!],
        why: `转位后度数相加为九，${intervalTitle(name)}变成${answer}。大变小、小变大，纯音程仍为纯。`,
      }
    }
    const answer = consonance(name)
    return {
      prompt: `${intervalTitle(name)}属于哪一类？`,
      answer, options: ['完全协和', '不完全协和', '不协和'],
      why: `${intervalTitle(name)}属于${answer}。完全协和是纯一度、纯四度、纯五度、纯八度；不完全协和是大小三度与大小六度；其余常用音程为不协和。`,
    }
  })
  return {
    goal: '完成音程转位，并区分完全协和、不完全协和与不协和。',
    text: '把下方音移高八度，或把上方音移低八度，叫音程转位。转位后度数相加为九：三度变六度，四度变五度。纯音程仍为纯，大变小、小变大，增变减、减变增。完全协和是纯一度、纯四度、纯五度、纯八度；不完全协和是大三度、小三度、大六度、小六度；二度、七度、增四度与减五度是不协和。吉他上大三度常出现在相邻弦，大六度常出现在隔开一根弦的两弦。',
    steps: [
      { target: thirdLow, hint: `点${locationName(thirdLow)}，作为大三度的下方音 C。` },
      { target: thirdHigh, keep: [thirdLow], interval: '大三', reach: 1, play: 'block',
        hint: '在相邻的一弦上点出 E，与 C 构成大三度。两音同时发声，这是和声音程。' },
      { target: sixthLow, hint: `改以三弦五品的 C 为下方音，点${locationName(sixthLow)}。` },
      { target: sixthHigh, keep: [sixthLow], interval: '大六', reach: 2, play: 'block',
        hint: '隔开二弦，点一弦五品的 A。C 到 A 是大六度，也是大三度的转位音程。' },
      { target: thirdHigh, hint: `把原来的上方音 E 当作下方音，点${locationName(thirdHigh)}。` },
      { target: invertHigh, keep: [thirdHigh], interval: '小六', play: 'arpeggio',
        hint: '点一弦八品的 C。E 到上方八度的 C 是小六度，大三度转位完成。' },
    ],
    questions, lab: 'staff', max: 12, staff: true, showNames: true,
  }
}

courses['1.1'] = halfSteps()
courses['1.2'] = intervalLesson()
courses['1.3'] = invertLesson()

export function stepMatches(step: Step, picked: Position, key: Key) {
  const root = step.keep?.[0]
  if (!root) return picked.string === step.target.string && picked.fret === step.target.fret
  if (picked.string === root.string && picked.fret === root.fret) return false
  if (step.reach !== undefined && Math.abs(picked.string - root.string) !== step.reach) return false
  if (step.semitones !== undefined) {
    const gap = pitch(picked) - pitch(root)
    return step.semitones === 0 ? gap === 0 : gap === step.semitones
  }
  if (step.interval) return namedInterval(pitch(root), pitch(picked), key) === step.interval && pitch(picked) >= pitch(root)
  return picked.string === step.target.string && picked.fret === step.target.fret
}

export function stepMarks(step: Step, key: Key, max = 12) {
  const root = step.keep?.[0]
  if (!root) return []
  const midi = step.semitones === 0 ? pitch(root) : pitch(root) + (step.semitones ?? pitch(step.target) - pitch(root))
  return places(midi, max).filter(p => stepMatches(step, p, key))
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
