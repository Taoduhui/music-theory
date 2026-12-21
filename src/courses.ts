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
  {
    title: '基础乐理与和弦知识',
    chain: '音程 → 音阶 → 和弦构成 → 和弦性质 → 转位',
    goal: '能够从音符出发构建和弦，而不是只记住吉他和弦指型。',
    practice: '以 C、G、D、A、F 写出音阶、调内三和弦与常见七和弦，拆分组成音，并在指板上分解弹奏。',
    pass: '给出一个音名和和弦性质，不依赖现成和弦表，也能写出正确的和弦组成音。',
    lessons: ['音名、升降号与等音', '半音、全音与变化音', '音程性质', '音程转位与协和性', '大小调、调号与音阶级数', '节奏与记谱', '三和弦构成与转位', '常见七和弦'],
  },
  {
    title: '吉他指板上的和弦体系',
    chain: '音名定位 → 音程定位 → 和弦音定位 → 和弦排列',
    goal: '从记忆和弦指型，过渡到理解和弦在指板上的音高结构。',
    practice: '以 C、G、D、A 大三和弦找出三种转位，标出根音、三音、五音，并比较不同把位的转换。',
    pass: '能够根据和弦组成音自主寻找吉他指法，而不是只知道几个固定开放和弦或封闭和弦。',
    lessons: ['定弦与空弦', '品位、半音与把位', '五线谱、六线谱与移调记谱', '三和弦的指板构造', '和弦排列与实际演奏'],
  },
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
  '1.1': {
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
    max: 0,
    cSolfege: true,
  },
  '1.2': {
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
    max: 12,
    cSolfege: true,
  },
  '0.1': {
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
    max: 12,
    cSolfege: true,
  },
  '1.3': {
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
    max: 0,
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

courses['0.2'] = halfSteps()
courses['0.3'] = intervalLesson()
courses['0.4'] = invertLesson()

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

export function implemented(stage: number) {
  return catalog.filter(lesson => lesson.module === stage && courses[lesson.id])
}

export function stageOpen(stage: number, completed: string[], diagnosed = false) {
  if (stage <= 0) return true
  if (stage === 1 && diagnosed) return true
  const previous = implemented(stage - 1)
  return previous.length > 0 && previous.every(lesson => completed.includes(lesson.id))
}

export function available(lesson: Lesson, completed: string[], diagnosed = false) {
  return !!courses[lesson.id] && stageOpen(lesson.module, completed, diagnosed)
}

export function resumeLesson(last: string, completed: string[], diagnosed = false) {
  const pending = catalog.filter(lesson => available(lesson, completed, diagnosed) && !completed.includes(lesson.id))
  return pending.find(lesson => lesson.path === last) ?? pending[0]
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
