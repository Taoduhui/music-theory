import { describe, expect, it } from 'vitest'
import { sequence, sources } from './audio'
import { catalog, courses, drawQuiz, modules, resumeLesson } from './courses'
import { diagnoseBank } from './diagnosis'
import { pieces } from './repertoire'
import {
  arrange, candidates, chord, consonance, cSolfege, diatonicChords, frets, fullName, invertName, keys, label,
  namedInterval, noteValue, openStrings, pc, pitch, places, scale, signature, spell, strings, sung, withCSolfege,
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
    expect(namedInterval(60, 64, C)).toBe('大三')
    expect(namedInterval(60, 66, C)).toBe('增四')
    expect(namedInterval(65, 64, C)).toBe('小二')
    expect(invertName('大三')).toBe('小六')
    expect(invertName('纯五度')).toBe('纯四')
    expect(consonance('纯五')).toBe('完全协和')
    expect(consonance('大三度')).toBe('不完全协和')
    expect(consonance('增四')).toBe('不协和')
    expect(places(60, 12).some(p => p.string === 2 && p.fret === 1)).toBe(true)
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
  it('lists eleven stages with goals, practice and pass criteria', () => {
    expect(modules).toHaveLength(11)
    expect(modules.map(stage => stage.title)).toEqual([
      '基础乐理与和弦知识', '吉他指板上的和弦体系', '调内和弦与和弦级数', '基础声部进行',
      '和声功能与和弦进行', '和弦转位与低音进行', '七和弦与不协和音处理', '旋律与和声的结合',
      '半音化和声', '转调与大型音乐结构', '综合应用',
    ])
    for (const stage of modules) {
      expect(stage.chain.length).toBeGreaterThan(0)
      expect(stage.goal.length).toBeGreaterThan(0)
      expect(stage.practice.length).toBeGreaterThan(0)
      expect(stage.pass.length).toBeGreaterThan(0)
      expect(stage.lessons.length).toBeGreaterThan(0)
    }
    expect(catalog[0]).toMatchObject({ id: '0.1', path: '/learn/0/1' })
    expect(catalog.find(lesson => lesson.id === '1.1')?.title).toBe('定弦与空弦')
  })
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
    expect(resumeLesson('/learn/0/4', ['0.1', '0.2', '0.3', '0.4'])?.id).toBe('1.1')
  })
  it('covers the five diagnosis skills and a stage 1 analysis piece', () => {
    expect(new Set(diagnoseBank.map(item => item.skill))).toEqual(
      new Set(['音程', '和弦拼写', '七和弦', '转位', '调内和弦']),
    )
    expect(diagnoseBank.length).toBeGreaterThanOrEqual(5)
    expect(pieces[0]?.title).toMatch(/Carcassi/)
    expect(pieces[0]?.measures.length).toBeGreaterThanOrEqual(4)
    expect(pieces[0]?.analysis[1]?.length).toBeGreaterThan(0)
  })
  it('opens stage 1 after stage 0 lessons or a passed diagnosis', () => {
    expect(resumeLesson('', ['0.1', '0.2', '0.3', '0.4'])?.id).toBe('1.1')
    expect(resumeLesson('', [], true)?.id).toBe('0.1')
    expect(resumeLesson('/learn/1/1', [], true)?.id).toBe('1.1')
  })
})
