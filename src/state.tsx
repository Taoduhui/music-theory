import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Sampler, type AudioState } from './audio'
import { id, keys, pitch, type DisplayMode, type Key, type PlaybackMode, type Position, type Spellings } from './theory'

export const storageKey = 'classical-guitar-theory-progress'
export const modes = { noteName: '音名', solfege: '唱名', degree: '级数', interval: '音程' }
export const playback = { single: '单音', arpeggio: '分解', block: '柱式' }
type Preferences = { key: Key; displayMode: DisplayMode; volume: number }
export type MasteryRecord = { understand: boolean; apply: boolean; transfer: boolean }
export type Progress = {
  completed: string[]
  guided: string[]
  scores: Record<string, number>
  mastery: Record<string, MasteryRecord>
  unitsPassed: string[]
  stagesPassed: number[]
  opened: string[]
  practice: Record<string, { attempts: number; correct: number; recentErrors: string[] }>
  lastPath: string
  lastLesson: string
  diagnosed: boolean
  diagnosisMissed: number[]
  catalogVersion: number
}
const catalogVersion = 3
type Music = Preferences & {
  selection: Position[]
  pitchSet: number[]
  playbackMode: PlaybackMode
  capo: 0
  staffMode: 'both'
  start: number
  spellings: Spellings
  focus?: Position
}

function initialMusic(): Music {
  return {
    key: keys[0], displayMode: 'noteName', volume: 0.7, playbackMode: 'single',
    capo: 0, staffMode: 'both', start: 1, spellings: {}, selection: [], pitchSet: [],
  }
}
function initialProgress(): Progress {
  return {
    completed: [], guided: [], scores: {}, mastery: {}, unitsPassed: [], stagesPassed: [], opened: [],
    practice: {}, lastLesson: '', lastPath: '', diagnosed: false, diagnosisMissed: [], catalogVersion,
  }
}

function restore() {
  const music = initialMusic()
  const progress = initialProgress()
  try {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    music.key = keys.find(k => k.tonic === data.key?.tonic && k.mode === data.key?.mode) ?? music.key
    if (Object.hasOwn(modes, data.displayMode)) music.displayMode = data.displayMode
    if (typeof data.volume === 'number' && data.volume >= 0 && data.volume <= 1) music.volume = data.volume
    const current = data.catalogVersion === catalogVersion
    if (current) {
      for (const field of ['completed', 'guided', 'unitsPassed', 'opened'] as const) {
        if (Array.isArray(data[field])) progress[field] = data[field]
      }
      if (Array.isArray(data.stagesPassed)) progress.stagesPassed = data.stagesPassed.filter((n: unknown) => n === 0 || n === 1)
      if (Array.isArray(data.diagnosisMissed)) progress.diagnosisMissed = data.diagnosisMissed.filter((n: unknown) => typeof n === 'number')
      if (data.scores && typeof data.scores === 'object') progress.scores = data.scores
      if (data.mastery && typeof data.mastery === 'object') progress.mastery = data.mastery
      if (data.practice && typeof data.practice === 'object') progress.practice = data.practice
      for (const field of ['lastPath', 'lastLesson'] as const) {
        if (typeof data[field] === 'string') progress[field] = data[field]
      }
      if (typeof data.diagnosed === 'boolean') progress.diagnosed = data.diagnosed
    }
    progress.catalogVersion = catalogVersion
  } catch {
    // A damaged or inaccessible local record must not prevent reading the lessons.
  }
  return { music, progress }
}

function useStore() {
  const [initial] = useState(restore)
  const [music, setMusic] = useState(initial.music)
  const [progress, setProgress] = useState(initial.progress)
  const [storageError, setStorageError] = useState(false)
  const [audio, setAudio] = useState<AudioState>({ sampleStatus: 'idle', message: '', playing: [] })
  const [sampler] = useState(() => new Sampler(setAudio))
  const { key, volume, displayMode } = music
  useEffect(() => {
    sampler.preload(initial.music.key)
    return () => sampler.stop()
  }, [initial, sampler])
  useEffect(() => sampler.setVolume(volume), [volume, sampler])
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...progress, key, volume, displayMode }))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [progress, key, volume, displayMode])

  function save(changes: Partial<Progress>) {
    setProgress(prev => ({ ...prev, ...changes }))
  }
  function patch(changes: Partial<Music>) {
    setMusic(prev => ({
      ...prev,
      ...(changes.key && { spellings: {} }),
      ...(changes.selection && { pitchSet: [...new Set(changes.selection.map(pitch))], focus: changes.selection.at(-1) }),
      ...changes,
    }))
  }
  function play(notes: Position[], mode = music.playbackMode) {
    void sampler.play(notes, mode)
  }
  function playChord(notes: Position[]) {
    void sampler.playChord(notes)
  }
  function toggle(p: Position) {
    const rest = music.selection.filter(n => id(n) !== id(p))
    if (rest.length < music.selection.length) {
      sampler.stop(id(p))
      patch({ selection: rest })
    } else {
      const selection = [...rest, p]
      patch({ selection })
      play(selection)
    }
  }
  function reset() {
    sampler.stop()
    setMusic(initialMusic())
    setProgress(initialProgress())
  }
  return { music, patch, progress, save, audio, play, playChord, toggle, sampler, reset, storageError }
}

const Store = createContext<ReturnType<typeof useStore> | null>(null)
export const useMusic = () => useContext(Store)!

export function MusicProvider({ children }: { children: ReactNode }) {
  return <Store.Provider value={useStore()}>{children}</Store.Provider>
}

export function gateOf(progress: Progress) {
  return {
    completed: progress.completed, unitsPassed: progress.unitsPassed,
    stagesPassed: progress.stagesPassed, opened: progress.opened,
  }
}

export function openKeys(progress: Progress, keys: string[]) {
  return [...new Set([...progress.opened, ...keys])]
}
