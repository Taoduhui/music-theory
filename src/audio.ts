import { id, inRange, noteValue, openStrings, pc, pitch, scale, type Key, type PlaybackMode, type Position } from './theory'

export type AudioState = {
  sampleStatus: 'idle' | 'loading' | 'ready' | 'error'
  message: string
  playing: string[]
}
type Sample = { file: string; midi: number; string?: number }
export type Library = { meta: Sample[]; freepats: Sample[] }

export function sources(library: Library, p: Position) {
  const midi = pitch(p)
  const distance = (s: Sample) => Math.abs(s.midi - midi)
  const local = library.meta.filter(s => s.string === p.string && distance(s) <= 2)
    .sort((a, b) => distance(a) - distance(b))
  const adjacent = library.meta.filter(s => s.string !== p.string && s.midi === midi)
    .sort((a, b) => Math.abs(a.string! - p.string) - Math.abs(b.string! - p.string))
  const backup = [...library.freepats].sort((a, b) => distance(a) - distance(b))
  return [local[0] ?? adjacent[0], backup[0]].filter(Boolean)
}

export function sequence(positions: Position[], mode: PlaybackMode) {
  const notes = mode === 'single' ? positions.slice(-1) : [...positions].sort((a, b) => pitch(a) - pitch(b))
  return notes.map((p, i) => ({ p, delay: mode === 'arpeggio' ? 0.18 * i : 0 }))
}

export function chordHold(count: number) {
  return 0.18 * Math.max(0, count - 1) + 0.5
}

async function request(path: string) {
  const response = await fetch(`${import.meta.env.BASE_URL}samples/${path}`, { signal: AbortSignal.timeout(8000) })
  if (!response.ok) throw new Error(path)
  return response
}

export class Sampler {
  private context?: AudioContext
  private gain?: GainNode
  private library?: Promise<Library>
  private files = new Map<string, Promise<ArrayBuffer>>()
  private buffers = new Map<string, Promise<AudioBuffer>>()
  private voices = new Map<string, { node?: AudioBufferSourceNode; timer?: number }>()
  private state: AudioState = { sampleStatus: 'idle', message: '', playing: [] }
  private report: (state: AudioState) => void
  private generation = 0
  private volume = 0.7
  readonly fallbacks = new Map<string, string>()

  constructor(report: (state: AudioState) => void) {
    this.report = report
  }

  private update(changes: Partial<AudioState>) {
    this.state = { ...this.state, ...changes }
    this.report(this.state)
  }

  private manifest() {
    return this.library ??= request('manifest.json').then(async r => {
      const library: Library = await r.json()
      if (!library.meta.length && !library.freepats.length) throw new Error('无采样')
      return library
    }).catch(error => {
      this.library = undefined
      throw error
    })
  }

  private bytes(path: string) {
    if (!this.files.has(path)) {
      this.files.set(path, request(path).then(r => r.arrayBuffer()).catch(error => {
        this.files.delete(path)
        throw error
      }))
    }
    return this.files.get(path)!
  }

  private decode(path: string) {
    if (!this.buffers.has(path)) {
      this.buffers.set(path, this.bytes(path).then(bytes => {
        this.files.delete(path)
        return this.context!.decodeAudioData(bytes)
      }).catch(error => {
        this.buffers.delete(path)
        throw error
      }))
    }
    return this.buffers.get(path)!
  }

  private async load(p: Position, decode: boolean) {
    const library = await this.manifest()
    const formats = new Audio().canPlayType('audio/ogg; codecs=vorbis') ? ['ogg', 'mp3'] : ['mp3']
    for (const sample of sources(library, p)) {
      for (const ext of formats) {
        const path = `${sample.file}.${ext}`
        try {
          if (!decode) await this.bytes(path)
          const buffer = decode ? await this.decode(path) : undefined
          if (sample.string !== p.string) this.fallbacks.set(id(p), sample.file)
          else this.fallbacks.delete(id(p))
          return { sample, buffer }
        } catch {
          // Retry the alternate codec, then the nearest FreePats recording.
        }
      }
    }
    throw new Error('采样不可用')
  }

  async preload(key: Key) {
    const token = ++this.generation
    this.update({ sampleStatus: 'loading' })
    const notes = scale(key).map(name => pc(noteValue(name)))
    const first = openStrings.map(p => ({ ...p, fret: notes.includes(pc(pitch(p))) ? 0 : 1 }))
    try {
      await Promise.all(first.map(p => this.load(p, false)))
      if (token === this.generation) this.ready(first)
    } catch {
      if (token === this.generation) this.failed()
    }
  }

  private ready(notes: Position[]) {
    const backup = notes.some(p => this.fallbacks.has(id(p)))
    this.update({ sampleStatus: 'ready', message: backup ? '正在使用备用采样' : '' })
  }

  private failed() {
    this.update({ sampleStatus: 'error', message: '采样加载失败，点击发声可重试。' })
  }

  setVolume(volume: number) {
    this.volume = volume
    if (this.gain) this.gain.gain.value = volume
  }

  stop(name?: string) {
    if (!name) this.generation += 1
    for (const [key, voice] of this.voices) {
      if (name && name !== key) continue
      clearTimeout(voice.timer)
      voice.node?.stop()
      this.voices.delete(key)
    }
    this.update({ playing: this.state.playing.filter(key => name && key !== name) })
  }

  async play(positions: Position[], mode: PlaybackMode) {
    const notes = sequence(positions, mode)
    if (!notes.length) return
    if (notes.some(({ p }) => !inRange(pitch(p)))) {
      this.update({ message: '超出当前吉他音域（E2 至 B5）' })
      return
    }
    if (mode !== 'single') this.stop()
    const token = ++this.generation
    const group = notes.map(({ p, delay }) => {
      this.stop(id(p))
      const voice: { node?: AudioBufferSourceNode; timer?: number } = {}
      this.voices.set(id(p), voice)
      return { p, delay, voice }
    })
    this.update({ sampleStatus: 'loading', message: '' })
    try {
      // Called synchronously from the first playing gesture, never during preload.
      if (!this.context) {
        this.context = new AudioContext()
        this.gain = this.context.createGain()
        this.gain.connect(this.context.destination)
        this.setVolume(this.volume)
      }
      const ctx = this.context
      if (ctx.state !== 'running') await ctx.resume()
      const decoded = await Promise.all(group.map(({ p }) => this.load(p, true)))
      const start = ctx.currentTime + 0.01
      group.forEach(({ p, delay, voice }, i) => {
        const key = id(p)
        if (this.voices.get(key) !== voice) return
        const { sample, buffer } = decoded[i]
        const node = voice.node = ctx.createBufferSource()
        node.buffer = buffer!
        node.playbackRate.value = 2 ** ((pitch(p) - sample.midi) / 12)
        node.connect(this.gain!)
        node.onended = () => {
          if (this.voices.get(key) !== voice) return
          this.voices.delete(key)
          this.update({ playing: this.state.playing.filter(n => n !== key) })
        }
        node.start(start + delay)
        voice.timer = window.setTimeout(() => {
          this.update({ playing: mode === 'arpeggio' ? [key] : [...this.state.playing, key] })
        }, delay * 1000 + 10)
      })
      if (token === this.generation) this.ready(positions)
    } catch {
      for (const { p, voice } of group) if (this.voices.get(id(p)) === voice) this.stop(id(p))
      if (token === this.generation) this.failed()
    }
  }

  async playChord(positions: Position[]) {
    await this.play(positions, positions.length > 1 ? 'arpeggio' : 'single')
    if (positions.length < 2) return
    const token = this.generation
    await new Promise(resolve => setTimeout(resolve, chordHold(positions.length) * 1000))
    if (token !== this.generation) return
    await this.play(positions, 'block')
  }
}
