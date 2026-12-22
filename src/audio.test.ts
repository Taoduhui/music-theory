import { afterEach, expect, it, vi } from 'vitest'
import { Sampler, type AudioState } from './audio'
import { keys, openStrings } from './theory'

const bank = {
  meta: openStrings.map(({ string }, i) => ({ string, midi: [40, 45, 50, 55, 59, 64][i], file: `meta/${string}` })),
  freepats: [{ midi: 41, file: 'freepats/41' }],
}

function setup() {
  const starts: number[] = []
  const stop = vi.fn()
  const resume = vi.fn()
  const rates: { value: number }[] = []
  const create = vi.fn()
  const errors = new Set<string>()
  const fetch = vi.fn(async (path: string) => {
    if (errors.has(path)) throw new Error('offline')
    return { ok: true, json: async () => bank, arrayBuffer: async () => new ArrayBuffer(1) }
  })
  vi.stubGlobal('fetch', fetch)
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('Audio', class { canPlayType() { return 'probably' } })
  vi.stubGlobal('AudioContext', class {
    constructor() { create() }
    state = 'suspended'
    currentTime = 1
    resume = resume
    createGain() { return { connect: vi.fn(), gain: {} } }
    decodeAudioData = async () => ({})
    createBufferSource() {
      const playbackRate = { value: 0 }
      rates.push(playbackRate)
      return { connect: vi.fn(), start: (time: number) => starts.push(time), stop, playbackRate }
    }
  })
  const states: AudioState[] = []
  const sampler = new Sampler(s => states.push(s))
  return { sampler, starts, stop, create, resume, errors, rates, fetch, state: () => states.at(-1) }
}

afterEach(() => { vi.unstubAllGlobals() })

it('preloads only six recordings before a gesture, reuses bytes and cancels previous groups', async () => {
  const { sampler, create, resume, fetch, starts, stop } = setup()
  await sampler.preload(keys[0])
  expect(fetch).toHaveBeenCalledTimes(7)
  expect(create).not.toHaveBeenCalled()
  await sampler.play(openStrings.slice(0, 2), 'arpeggio')
  expect(create).toHaveBeenCalledOnce()
  expect(resume).toHaveBeenCalledOnce()
  expect(fetch).toHaveBeenCalledTimes(7)
  expect(starts[1] - starts[0]).toBeCloseTo(0.18)
  await sampler.play(openStrings, 'block')
  expect(stop).toHaveBeenCalledTimes(2)
  expect(new Set(starts.slice(2)).size).toBe(1)
  sampler.stop()
})

it('plays a chord as an arpeggio and then as a block', async () => {
  vi.useFakeTimers()
  const { sampler, starts } = setup()
  const chord = openStrings.slice(0, 3)
  const done = sampler.playChord(chord)
  await vi.waitFor(() => expect(starts).toHaveLength(3))
  expect(starts[1] - starts[0]).toBeCloseTo(0.18)
  expect(starts[2] - starts[1]).toBeCloseTo(0.18)
  await vi.advanceTimersByTimeAsync(900)
  await done
  expect(starts).toHaveLength(6)
  expect(new Set(starts.slice(3)).size).toBe(1)
  sampler.stop()
  vi.useRealTimers()
})

it('tries MP3 then FreePats, retries failed requests, and never plays beyond B5', async () => {
  const { sampler, state, errors, fetch, rates } = setup()
  for (const file of ['meta/6', 'freepats/41']) {
    for (const ext of ['ogg', 'mp3']) errors.add(`${import.meta.env.BASE_URL}samples/${file}.${ext}`)
  }
  await sampler.play([openStrings[0]], 'single')
  expect(state()?.sampleStatus).toBe('error')
  expect(fetch.mock.calls.map(([path]) => path)).toEqual([`${import.meta.env.BASE_URL}samples/manifest.json`, ...errors])
  errors.delete(`${import.meta.env.BASE_URL}samples/freepats/41.ogg`)
  await sampler.play([openStrings[0]], 'single')
  expect(state()?.message).toContain('备用')
  expect(rates[0].value).toBeCloseTo(2 ** (-1 / 12))
  await sampler.play([{ string: 1, fret: 20 }], 'single')
  expect(state()?.message).toContain('超出')
  expect(rates).toHaveLength(1)
  sampler.stop()
})
