import { describe, expect, it } from 'vitest'
import { sequence, sources } from './audio'
import { courses, drawQuiz, resumeLesson } from './courses'
import {
  arrange, candidates, chord, cSolfege, diatonicChords, frets, fullName, keys, label, noteValue,
  openStrings, pc, pitch, scale, signature, spell, strings, sung, withCSolfege,
} from './theory'

const [C, Am, G] = keys
describe('调性与指板', () => {
  it('uses sounding pitch from low E to high B, with a written octave offset', () => {
    expect(openStrings.map(n => fullName(pitch(n), C))).toEqual(['E2', 'A2', 'D3', 'G3', 'B3', 'E4'])
    expect(fullName(pitch({ string: 1, fret: 19 }) + 12, C)).toBe('B6')
    expect(fullName(60, { tonic: 'C♯', mode: 'major' })).toBe('B♯3')
    expect(fullName(59, { tonic: 'C♭', mode: 'major' })).toBe('C♭4')
  })
  it('spells every scale and chromatic fret without changing its pitch class', () => {
    expect(scale(G)).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F♯'])
    for (const k of keys) {
      const notes = scale(k)
      expect(notes[0]).toBe(k.tonic)
      expect(notes.filter(n => n.length > 1)).toHaveLength(Math.abs(signature(k)))
      for (const fret of frets) for (const string of strings) {
        const midi = pitch({ string, fret })
        expect(pc(noteValue(spell(midi, k)))).toBe(pc(midi))
      }
    }
  })
  it('labels relative to tonic or lowest selected pitch', () => {
    expect(label(69, Am, 'degree', 40)).toBe('1')
    expect(label(67, G, 'solfege', 40)).toBe('do')
    expect(label(61, C, 'degree', 40)).toBe('♯1')
    expect(label(67, C, 'interval', 60)).toBe('纯五')
    expect(label(66, G, 'noteName', 60, { 6: 'G♭' })).toBe('G♭')
    expect(openStrings.map(n => cSolfege(pitch(n), C))).toEqual(['mi', 'la', 're', 'sol', 'si', 'mi'])
    expect(cSolfege(66, G)).toBe('♯fa')
    expect(cSolfege(66, G, { 6: 'G♭' })).toBe('♭sol')
    expect(withCSolfege(fullName(64, C), 64, C)).toBe('E4 mi')
    expect(sung('E2')).toBe('E2 mi')
    expect(sung('F♯')).toBe('F♯ ♯fa')
    expect(sung('G♭4')).toBe('G♭4 ♭sol')
    expect(chord(60, 'dominant7')).toEqual([60, 64, 67, 70])
    expect(diatonicChords(C).map(c => c.roman)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'])
  })
  it('orders unisons by position and assigns distinct strings with a seven-fret fallback', () => {
    expect(candidates(64, 5)[0]).toEqual({ string: 2, fret: 5 })
    expect(candidates(64, 9)[0]).toEqual({ string: 3, fret: 9 })
    expect(arrange([55, 48, 52], 1)).toEqual([{ string: 5, fret: 3 }, { string: 4, fret: 2 }, { string: 3, fret: 0 }])
    expect(arrange([46], 1)).toEqual([{ string: 5, fret: 1 }])
    expect(arrange([46, 47], 1)).toEqual([{ string: 6, fret: 6 }, { string: 5, fret: 2 }])
    expect(arrange([40, 40], 1)).toBeNull()
  })
})

describe('采样映射与播放顺序', () => {
  const bank = {
    meta: [{ string: 6, midi: 45, file: 'a' }, { string: 5, midi: 45, file: 'b' }],
    freepats: [{ midi: 55, file: 'c' }, { midi: 44, file: 'd' }],
  }
  it('selects the correct string, transposes up to two semitones and falls back by proximity', () => {
    expect(sources(bank, { string: 6, fret: 5 }).map(s => s.file)).toEqual(['a', 'd'])
    expect(sources(bank, { string: 5, fret: 0 })[0].file).toBe('b')
    expect(sources(bank, { string: 6, fret: 7 })[0].file).toBe('a')
    expect(sources(bank, { string: 6, fret: 8 })[0].file).toBe('d')
    expect(sources({ ...bank, meta: bank.meta.slice(1) }, { string: 6, fret: 5 })[0].file).toBe('b')
  })
  it('retains unisons on distinct strings and schedules arpeggios from low to high', () => {
    const selection = [{ string: 5, fret: 0 }, { string: 6, fret: 5 }, { string: 6, fret: 0 }]
    expect(sequence(selection, 'single')).toEqual([{ p: selection[2], delay: 0 }])
    expect(sequence(selection, 'arpeggio').map(n => [pitch(n.p), n.delay])).toEqual([[40, 0], [45, 0.18], [45, 0.36]])
    expect(sequence(selection, 'block').map(n => n.delay)).toEqual([0, 0, 0])
  })
})

describe('课程路径', () => {
  it('draws five distinct answerable questions per open lesson', () => {
    for (const course of Object.values(courses)) {
      const questions = drawQuiz(course!.questions)
      expect(questions).toHaveLength(5)
      expect(new Set(questions.map(q => q.prompt)).size).toBe(5)
      for (const q of questions) expect(q.options).toContain(q.answer)
    }
  })
  it('resumes only unfinished lessons, never a tool', () => {
    expect(resumeLesson('/lab/staff', ['0.1'])?.id).toBe('0.2')
    expect(resumeLesson('/learn/0/4', [])?.id).toBe('0.4')
    expect(resumeLesson('/learn/0/4', ['0.4'])?.id).toBe('0.1')
  })
})
