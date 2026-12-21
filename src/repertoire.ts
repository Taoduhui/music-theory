import type { Position } from './theory'

export type AnalysisPrompt = {
  prompt: string
  answer: string
  options: string[]
  why: string
}

export type Piece = {
  id: string
  title: string
  key: string
  measures: Position[][]
  analysis: Partial<Record<number, AnalysisPrompt[]>>
  focus: Record<number, string>
}

const n = (string: number, fret: number): Position => ({ string, fret })

export const pieces: Piece[] = [
  {
    id: 'carcassi-op60-1',
    title: 'Carcassi Op.60 No.1',
    key: 'C 大调',
    measures: [
      [n(5, 3), n(2, 1), n(2, 0), n(3, 2), n(3, 0), n(4, 3), n(4, 2), n(4, 0)],
      [n(5, 3), n(1, 0), n(2, 3), n(2, 1), n(2, 0), n(3, 2), n(3, 0), n(4, 3)],
      [n(4, 2), n(1, 3), n(1, 1), n(1, 0), n(2, 3), n(2, 1), n(2, 0), n(3, 2)],
      [n(3, 0), n(4, 4), n(4, 2), n(4, 0), n(5, 3), n(5, 2), n(5, 0), n(4, 0)],
    ],
    focus: {
      1: '只要求指出调性与所用和弦音。',
      2: '标注调性与和弦级数。',
      3: '在级数之外增加声部运动。',
      4: '标出级数、功能与终止式。',
      5: '增加低音与转位。',
      6: '观察七音、三音与解决方向。',
      7: '拆出低音与旋律，并区分和弦音与非和弦音。',
      8: '识别调外音属于哪一类半音化和声。',
      9: '找出调性区域、转调与段落终止。',
      10: '完成调性、级数、转位、功能、声部、非和弦音与结构的综合分析。',
    },
    analysis: {
      1: [
        {
          prompt: '这段 Carcassi 练习曲的开头建立在什么调性上？',
          answer: 'C 大调',
          options: ['C 大调', 'G 大调', 'A 小调'],
          why: '开头以 C 为低音，旋律音都属于 C 大调音阶，主音是 C。',
        },
        {
          prompt: '第 1 小节的低音是哪个音？',
          answer: 'C',
          options: ['C', 'G', 'E'],
          why: '第 1 小节从五弦三品的 C 开始，并在该小节保持这个低音。',
        },
        {
          prompt: '第 1 小节上方声部依次出现的音，主要属于哪一类？',
          answer: 'C 大调的音阶音',
          options: ['C 大调的音阶音', 'G 大调才有的 F♯', 'C 小调的 E♭'],
          why: '第 1 小节上方是 C、B、A、G、F、E、D，都是 C 大调的自然音。',
        },
      ],
    },
  },
]
