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

export function label(midi: number, key: Key, mode: DisplayMode, root: number, overrides?: Spellings) {
  const name = spell(midi, key, overrides)
  if (mode === 'noteName') return name
  if (mode === 'interval') return interval(midi - root)
  const i = (letterIndex(name) - letterIndex(key.tonic) + 7) % 7
  const change = difference(midi - noteValue(scale(key)[i]))
  return accidental(change) + (mode === 'degree' ? String(i + 1) : ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'][i])
}

export const chordSteps = {
  major: [0, 4, 7], minor: [0, 3, 7], diminished: [0, 3, 6], augmented: [0, 4, 8],
  dominant7: [0, 4, 7, 10], major7: [0, 4, 7, 11], minor7: [0, 3, 7, 10],
  diminished7: [0, 3, 6, 9], halfDiminished7: [0, 3, 6, 10],
}
export const chord = (root: number, quality: keyof typeof chordSteps) => chordSteps[quality].map(n => root + n)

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
