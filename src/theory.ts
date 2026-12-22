// All pitches are sounding MIDI numbers. Only the staff transposes them.
export type Position = { string: number; fret: number }
export type DisplayMode = 'noteName' | 'solfege' | 'degree' | 'interval'
export type PlaybackMode = 'single' | 'arpeggio' | 'block'
export type Key = { tonic: string; mode: 'major' | 'minor' }
export type Spellings = Record<number, string>

export const tuning = [64, 59, 55, 50, 45, 40]
export const strings = [1, 2, 3, 4, 5, 6]
export const frets = Array.from({ length: 20 }, (_, i) => i)
export const openStrings = strings.map(string => ({ string, fret: 0 })).reverse()
export const pitch = (p: Position) => tuning[p.string - 1] + p.fret
export const id = (p: Position) => `${p.string}:${p.fret}`
export const locationName = (p: Position) => `${p.string} 弦${p.fret ? ` ${p.fret} 品` : '空弦'}`
export const pc = (n: number) => ((n % 12) + 12) % 12
export const inRange = (n: number) => Number.isInteger(n) && n >= 40 && n <= 83

const letters = 'CDEFGAB'
const naturals = [0, 2, 4, 5, 7, 9, 11]
const major = 'C♭ G♭ D♭ A♭ E♭ B♭ F C G D A E B F♯ C♯'.split(' ')
const minor = 'A♭ E♭ B♭ F C G D A E B F♯ C♯ G♯ D♯ A♯'.split(' ')
export const keys: Key[] = [7, 8, 9, 10, 11, 12, 13, 14, 6, 5, 4, 3, 2, 1, 0].flatMap(i => [
  { tonic: major[i], mode: 'major' }, { tonic: minor[i], mode: 'minor' },
])
export const keyName = (key: Key) => key.tonic + (key.mode === 'major' ? ' 大调' : ' 小调')
export const signature = (key: Key) => (key.mode === 'major' ? major : minor).indexOf(key.tonic) - 7
export const letterIndex = (name: string) => letters.indexOf(name[0])
const alteration = (name: string) => (name[1] === '♯' ? 1 : -1) * (name.length - 1)
export const noteValue = (name: string) => naturals[letterIndex(name)] + alteration(name)
export const octave = (midi: number, name: string) => (midi - noteValue(name)) / 12 - 1
const accidental = (n: number) => (n > 0 ? '♯' : '♭').repeat(Math.abs(n))
const difference = (n: number) => pc(n + 6) - 6

export function scale(key: Key) {
  const count = signature(key)
  const changed = (count > 0 ? 'FCGDAEB' : 'BEADGCF').slice(0, Math.abs(count))
  const start = letterIndex(key.tonic)
  return Array.from({ length: 7 }, (_, i) => {
    const letter = letters[(i + start) % 7]
    return letter + (changed.includes(letter) ? accidental(Math.sign(count)) : '')
  })
}

export function enharmonics(midi: number) {
  return naturals.flatMap((value, i) => {
    const diff = difference(midi - value)
    return Math.abs(diff) < 2 ? [letters[i] + accidental(diff)] : []
  })
}

export function spell(midi: number, key: Key, overrides: Spellings = {}) {
  const names = enharmonics(midi)
  const preferred = signature(key) < 0 ? '♭' : '♯'
  return overrides[pc(midi)] ?? scale(key).find(name => pc(noteValue(name)) === pc(midi))
    ?? names.find(name => name.length === 1) ?? names.find(name => name.endsWith(preferred)) ?? names[0]
}

export function fullName(midi: number, key: Key, overrides?: Spellings) {
  const name = spell(midi, key, overrides)
  return name + octave(midi, name)
}

const cSyllables = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si']
export function cSolfege(midi: number, key: Key, overrides?: Spellings) {
  const name = spell(midi, key, overrides)
  return name.slice(1) + cSyllables[letterIndex(name)]
}
export function withCSolfege(text: string, midi: number, key: Key, overrides?: Spellings) {
  return `${text} ${cSolfege(midi, key, overrides)}`
}
export function sung(name: string) {
  const spelled = name.replace(/-?\d+$/, '')
  return `${name} ${spelled.slice(1)}${cSyllables[letterIndex(spelled)]}`
}

export function interval(semitones: number) {
  const n = Math.abs(semitones)
  const simple = ['纯一', '小二', '大二', '小三', '大三', '纯四', '增四', '纯五', '小六', '大六', '小七', '大七']
  if (n === 12) return '纯八'
  return (n > 12 ? `${Math.floor(n / 12)}八+` : '') + simple[n % 12]
}

const degreeName = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五']
const perfectSimple = new Set([1, 4, 5])
const majorSpan: Record<number, number> = { 2: 2, 3: 4, 6: 9, 7: 11 }
const perfectSpan: Record<number, number> = { 1: 0, 4: 5, 5: 7 }

export function namedInterval(low: number, high: number, key: Key, overrides?: Spellings) {
  if (high < low) [low, high] = [high, low]
  const from = spell(low, key, overrides)
  const to = spell(high, key, overrides)
  const number = letterIndex(to) - letterIndex(from) + 7 * (octave(high, to) - octave(low, from)) + 1
  const simple = ((number - 1) % 7) + 1
  const relative = high - low - Math.floor((number - 1) / 7) * 12
  const quality = perfectSimple.has(simple)
    ? relative === perfectSpan[simple] ? '纯' : relative === perfectSpan[simple] + 1 ? '增' : relative === perfectSpan[simple] - 1 ? '减' : relative > perfectSpan[simple] ? '倍增' : '倍减'
    : relative === majorSpan[simple] ? '大' : relative === majorSpan[simple] - 1 ? '小' : relative === majorSpan[simple] + 1 ? '增' : relative === majorSpan[simple] - 2 ? '减' : relative > majorSpan[simple] ? '倍增' : '倍减'
  return quality + degreeName[number - 1]
}

export function intervalTitle(name: string) {
  return name.endsWith('度') ? name : `${name}度`
}

export function invertName(name: string) {
  const short = name.replace(/度$/, '')
  const quality = short[0]
  const degree = degreeName.indexOf(short.slice(1)) + 1
  const flipped = quality === '纯' ? '纯' : quality === '大' ? '小' : quality === '小' ? '大' : quality === '增' ? '减' : quality === '减' ? '增' : quality === '倍增' ? '倍减' : '倍增'
  return flipped + degreeName[8 - degree]
}

export function consonance(name: string) {
  const short = name.replace(/度$/, '')
  if (['纯一', '纯四', '纯五', '纯八'].includes(short)) return '完全协和'
  if (['小三', '大三', '小六', '大六'].includes(short)) return '不完全协和'
  return '不协和'
}

export function places(midi: number, max = 19) {
  return strings.flatMap(string => {
    const fret = midi - tuning[string - 1]
    return fret >= 0 && fret <= max ? [{ string, fret }] : []
  })
}

export function reach(root: Position, other: Position) {
  return Math.abs(root.string - other.string)
}

export function label(midi: number, key: Key, mode: DisplayMode, root: number, overrides?: Spellings) {
  const name = spell(midi, key, overrides)
  if (mode === 'noteName') return name
  if (mode === 'interval') return namedInterval(root, midi, key, overrides)
  const i = (letterIndex(name) - letterIndex(key.tonic) + 7) % 7
  const change = difference(midi - noteValue(scale(key)[i]))
  return accidental(change) + (mode === 'degree' ? String(i + 1) : ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'][i])
}

export const chordSteps = {
  major: [0, 4, 7], minor: [0, 3, 7], diminished: [0, 3, 6], augmented: [0, 4, 8],
  dominant7: [0, 4, 7, 10], major7: [0, 4, 7, 11], minor7: [0, 3, 7, 10],
  diminished7: [0, 3, 6, 9], halfDiminished7: [0, 3, 6, 10], minorMajor7: [0, 3, 7, 11],
}
export const chord = (root: number, quality: keyof typeof chordSteps) => chordSteps[quality].map(n => root + n)
export const chordTitles = {
  major: '大三和弦', minor: '小三和弦', diminished: '减三和弦', augmented: '增三和弦',
  major7: '大七和弦', dominant7: '属七和弦', minor7: '小七和弦',
  halfDiminished7: '半减七和弦', diminished7: '减七和弦', minorMajor7: '小大七和弦',
} as const
export type ChordQuality = keyof typeof chordSteps
export type ScaleForm = 'major' | 'natural' | 'harmonic' | 'melodic'

function raiseName(name: string) {
  const letter = name[0]
  const target = noteValue(name) + 1
  let diff = ((target - naturals[letterIndex(letter)]) % 12 + 12) % 12
  if (diff > 6) diff -= 12
  return letter + accidental(diff)
}

export function scaleNotes(tonic: string, form: ScaleForm) {
  if (form === 'major') return scale({ tonic, mode: 'major' })
  const notes = scale({ tonic, mode: 'minor' })
  if (form === 'natural') return notes
  const raised = notes.map((name, i) => (form === 'harmonic' ? i === 6 : i >= 5) ? raiseName(name) : name)
  return raised
}

export function spellChord(root: string, quality: ChordQuality) {
  const start = letterIndex(root)
  const rootValue = noteValue(root)
  return chordSteps[quality].map((offset, i) => {
    const letter = letters[(start + i * 2) % 7]
    let diff = ((rootValue + offset - naturals[letterIndex(letter)]) % 12 + 12) % 12
    if (diff > 6) diff -= 12
    return letter + accidental(diff)
  })
}

export function chordText(root: string, quality: ChordQuality) {
  return spellChord(root, quality).join('–')
}

export function diatonicChords(key: Key) {
  const notes = scale(key)
  return notes.map((root, i) => {
    const tones = [root, notes[(i + 2) % 7], notes[(i + 4) % 7]]
    const small = pc(noteValue(tones[1]) - noteValue(root)) === 3
    const dim = pc(noteValue(tones[2]) - noteValue(root)) === 6
    const numeral = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i]
    return {
      tones, name: root + (dim ? '°' : small ? 'm' : ''),
      roman: (small ? numeral.toLowerCase() : numeral) + (dim ? '°' : ''),
    }
  })
}

export function candidates(midi: number, start: number, width = 5) {
  const distance = ({ fret }: Position) => Math.max(0, start - fret, fret - start - width + 1)
  return strings.map(string => ({ string, fret: midi - tuning[string - 1] }))
    .filter(p => frets.includes(p.fret))
    .sort((a, b) => distance(a) - distance(b) || Math.abs(a.fret - start) - Math.abs(b.fret - start))
}

export function arrange(pitches: number[], start: number): Position[] | null {
  const sorted = [...pitches].sort((a, b) => a - b)
  for (const width of [5, 7]) {
    function assign(i: number, below: number): Position[] | null {
      if (i === sorted.length) return []
      for (let string = below - 1; string >= 1; string--) {
        const fret = sorted[i] - tuning[string - 1]
        if (fret !== 0 && (fret < start || fret >= start + width || fret > 19)) continue
        const rest = assign(i + 1, string)
        if (rest) return [{ string, fret }, ...rest]
      }
      return null
    }
    const result = assign(0, 7)
    if (result) return result
  }
  return null
}

export function midiOf(name: string, oct: number) {
  return noteValue(name) + (oct + 1) * 12
}

export function voice(midi: number): Position {
  return places(midi, 19)[0] ?? { string: 1, fret: Math.max(0, Math.min(19, midi - 64)) }
}

export function spelledInterval(from: string, to: string) {
  let number = letterIndex(to) - letterIndex(from) + 1
  let semis = noteValue(to) - noteValue(from)
  if (number <= 0) number += 7
  if (semis < 0) semis += 12
  const simple = ((number - 1) % 7) + 1
  const relative = semis
  const quality = perfectSimple.has(simple)
    ? relative === perfectSpan[simple] ? '纯' : relative === perfectSpan[simple] + 1 ? '增' : relative === perfectSpan[simple] - 1 ? '减' : relative > perfectSpan[simple] ? '倍增' : '倍减'
    : relative === majorSpan[simple] ? '大' : relative === majorSpan[simple] - 1 ? '小' : relative === majorSpan[simple] + 1 ? '增' : relative === majorSpan[simple] - 2 ? '减' : relative > majorSpan[simple] ? '倍增' : '倍减'
  return quality + degreeName[number - 1]
}

export function fifths() {
  return ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F']
}
