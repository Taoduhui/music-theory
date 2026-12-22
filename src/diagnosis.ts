import type { Question } from './courses'

export type DiagnoseItem = Question & { skill: string; unit: string }

export const diagnoseBank: DiagnoseItem[] = [
  {
    skill: '音程', unit: '0.2',
    prompt: 'C 到 F♯ 是什么音程？',
    answer: '增四度',
    options: ['纯四度', '增四度', '减五度', '纯五度'],
    why: 'C 到 F 是纯四度；F 升高半音后成为增四度。',
    miss: '先数字母：C、D、E、F 是四度。再比较半音数是否比纯四度多。',
  },
  {
    skill: '小调', unit: '0.3',
    prompt: 'A 和声小调的第七个音是什么？',
    answer: 'G♯',
    options: ['G', 'G♯', 'F♯', 'A♯'],
    why: 'A 自然小调第七级是 G；和声小调把第七级升高，得到 G♯。',
    miss: '先写出 A 自然小调，再看和声小调改哪一级。',
  },
  {
    skill: '三和弦', unit: '0.4',
    prompt: 'D–F–A♭ 是什么和弦？',
    answer: 'D 减三和弦',
    options: ['D 小三和弦', 'D 减三和弦', 'D 增三和弦', 'D 大三和弦'],
    why: 'D 到 F 是小三度，D 到 A♭ 是减五度，因此是 D 减三和弦。',
    miss: '分别看根音到三音、根音到五音的音程，不要只看是否像小三和弦。',
  },
  {
    skill: '七和弦', unit: '0.5',
    prompt: 'G–B–D–F 是什么和弦？',
    answer: 'G 属七和弦',
    options: ['G 大七和弦', 'G 小七和弦', 'G 属七和弦', 'G 半减七和弦'],
    why: 'G–B–D 是大三和弦，G 到 F 是小七度。大三和弦加小七度叫属七和弦，因此这是 G 属七和弦。',
    miss: '先判断下方三和弦的性质，再看七音是大七度还是小七度。',
  },
  {
    skill: '转位', unit: '0.4',
    prompt: 'C–E–G 中，最低音为 E 时属于什么转位？',
    answer: '第一转位',
    options: ['原位', '第一转位', '第二转位', '第三转位'],
    why: '最低音是三音 E，因此是第一转位。根音仍是 C。',
    miss: '转位看最低音是根音、三音还是五音，不看根音有没有改变。',
  },
  {
    skill: '等音', unit: '0.1',
    prompt: 'C♯ 与 D♭ 在十二平均律中是什么关系？',
    answer: '同音异名',
    options: ['同音异名', '大二度', '小二度', '纯八度'],
    why: 'C♯ 与 D♭ 实际音高相同，写法不同，称为等音或同音异名。',
    miss: '先比较实际音高，再比较字母名称是否相同。',
  },
]
