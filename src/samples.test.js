import { statSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { sources } from './audio'
import { frets, pitch, strings } from './theory'

it('ships two codecs and real same-string and backup mappings for every playable position', () => {
  const root = new URL('../public/samples/', import.meta.url)
  const library = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'))
  const entries = [...library.meta, ...library.freepats]
  expect(new Set(entries.map(e => e.file)).size).toBe(entries.length)
  for (const { file } of entries) {
    for (const extension of ['ogg', 'mp3']) {
      expect(statSync(new URL(`${file}.${extension}`, root)).size).toBeGreaterThan(1000)
    }
  }
  for (const string of strings) for (const fret of frets) {
    const position = { string, fret }
    const [primary, backup] = sources(library, position)
    expect(primary.string).toBe(string)
    expect(Math.abs(primary.midi - pitch(position))).toBeLessThanOrEqual(1)
    expect(backup.file).toMatch(/^freepats\//)
    expect(Math.abs(backup.midi - pitch(position))).toBeLessThanOrEqual(1)
  }
})
