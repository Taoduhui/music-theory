import type { Question } from './courses'

export type DiagnoseItem = Question & { skill: '音程' | '和弦拼写' | '七和弦' | '转位' | '调内和弦' }

export const diagnoseBank: DiagnoseItem[] = [
  {
    skill: '音程',
    prompt: 'C 到降 E 构成什么音程？',
    answer: '小三度',
    options: ['小三度', '大三度', '纯四度'],
    why: 'C 到 E 是大三度；E 降低半音后，C 到降 E 是小三度。',
  },
  {
    skill: '和弦拼写',
    prompt: '以 C 为根音的小三和弦由哪些音组成？',
    answer: 'C–E♭–G',
    options: ['C–E♭–G', 'C–E–G', 'C–E♭–G♭'],
    why: '小三和弦是小三度加纯五度，C 小三和弦写作 C–E♭–G。',
  },
  {
    skill: '七和弦',
    prompt: '以 G 为根音的属七和弦由哪些音组成？',
    answer: 'G–B–D–F',
    options: ['G–B–D–F', 'G–B–D–F♯', 'G–B♭–D–F'],
    why: '属七和弦是大三和弦加小七度，G 属七写作 G–B–D–F。',
  },
  {
    skill: '转位',
    prompt: 'E–G–C 是 C 大三和弦的哪种位置？',
    answer: '第一转位',
    options: ['第一转位', '原位', '第二转位'],
    why: '最低音是三音 E，因此是第一转位。排列改变不等于根音改变。',
  },
  {
    skill: '调内和弦',
    prompt: 'C 大调的 V 级三和弦是什么？',
    answer: 'G–B–D',
    options: ['G–B–D', 'F–A–C', 'G–B–D–F'],
    why: 'C 大调第五级是 G，按三度叠置得到 G–B–D。',
  },
]
