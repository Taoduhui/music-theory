// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { App } from './App'
import { courses, lessonQuestions } from './courses'
import { MusicProvider, storageKey } from './state'

function visit(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><MusicProvider><App /></MusicProvider></MemoryRouter>)
}
const progress = () => JSON.parse(localStorage.getItem(storageKey)!)
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text))
const current = (id: string) => lessonQuestions(courses[id]!).find(q => screen.queryByText(q.prompt))

function answer(id: string, correct = true) {
  const question = current(id)!
  if (question.spell) {
    for (const note of question.answer.split('–')) {
      fireEvent.click(screen.getAllByText(note[0]).find(node => node.closest('.spell'))!)
      const acc = note.slice(1)
      if (acc) fireEvent.click(screen.getByText(acc))
    }
    click('提交拼写')
    return
  }
  if (question.pick || question.picks) {
    const targets = question.picks ?? (question.pick ? [question.pick] : [])
    for (const target of correct ? targets : [{ string: 1, fret: 0 }]) {
      const label = `${target.string} 弦${target.fret ? ` ${target.fret} 品` : '空弦'}`
      const cell = screen.getAllByLabelText(new RegExp(label)).at(-1)
      if (cell) fireEvent.click(cell)
    }
    click('核对该位置')
    return
  }
  const value = correct ? question.answer : question.options.find(option => option !== question.answer)!
  click(value)
}

function finish(id: string, until?: string) {
  for (let step = 0; step < 80; step++) {
    if (until && screen.queryByText(until)) return
    if (progress().completed?.includes(id) && screen.queryByText(/继续 ·/)) return
    if (screen.queryByText('继续 →')) {
      click('继续 →')
      continue
    }
    if (screen.queryByText('下一题 →')) {
      click('下一题 →')
      continue
    }
    if (screen.queryByText('重新作答')) {
      click('重新作答')
      continue
    }
    if (!current(id)) return
    answer(id)
  }
  throw new Error(`lesson ${id} did not finish`)
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('scrollTo', vi.fn())
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('discloses only taught tools and keeps the page usable offline', async () => {
  const { container } = visit('/lab/staff')
  expect(await screen.findByText('采样失败 · 重试')).toBeTruthy()
  expect(screen.getByText(/请先在 0.1/)).toBeTruthy()
  expect(container.querySelector('button,input,select,textarea,.board')).toBeNull()
  click(/前往 0.1/)
  expect(screen.getByText('音名与基本音高')).toBeTruthy()
  expect(container.querySelector('.score')).toBeTruthy()
})

it('explains a first mistake, then lets the learner retry without showing the answer', async () => {
  visit('/learn/0/1')
  await screen.findByText('采样失败 · 重试')
  expect(screen.queryByLabelText(/弦/)).toBeNull()
  click('开始引导推导 →')
  click('0')
  expect(screen.getByText(/再试一次/)).toBeTruthy()
  expect(screen.queryByText(/应选/)).toBeNull()
  click('重新作答')
  click('1')
  expect(screen.getByText(/✓ 正确/)).toBeTruthy()
})

it('walks lesson 0.1 through the five-part loop and records mastery', async () => {
  visit('/learn/0/1')
  await screen.findByText('采样失败 · 重试')
  click('开始引导推导 →')
  finish('0.1', '专项练习 · 1 / 5')
  expect(progress().guided).toEqual(['0.1'])
  finish('0.1')
  expect(progress().completed).toContain('0.1')
  expect(progress().mastery['0.1'].understand).toBe(true)
  expect(progress().mastery['0.1'].apply).toBe(true)
})

it('writes spelling notes as soon as a letter or accidental is clicked', async () => {
  visit('/learn/0/1')
  await screen.findByText('采样失败 · 重试')
  click('开始引导推导 →')
  finish('0.1', '把 F 升高半音后应写成什么？')
  fireEvent.click(screen.getAllByText('F').find(node => node.closest('.spell'))!)
  expect(screen.getByText(/已写\s+F/)).toBeTruthy()
  fireEvent.click(screen.getByText('♯'))
  expect(screen.getByText(/已写\s+F♯/)).toBeTruthy()
  expect(screen.queryByText(/写入/)).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: '回退' }))
  expect(screen.getByText(/尚未拼写/)).toBeTruthy()
})

it('teaches key signatures from the circle of fifths', async () => {
  localStorage.setItem(storageKey, JSON.stringify({
    catalogVersion: 3, completed: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7'],
    unitsPassed: ['0.1', '0.2'],
  }))
  visit('/learn/0/8')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('先看没有调号的谱')).toBeTruthy()
  expect(screen.getByText(/把 F 升高，音阶就顺了/)).toBeTruthy()
  expect(screen.getByText('先按原样从 G 走到 G。E 到 F 是半音，F 到 G 是全音。')).toBeTruthy()
  expect(screen.getByText('把 F 升高以后。F♯ 到 G 才是半音。')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'D 大调 · F♯ C♯' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'F 大调 · B♭' })).toBeTruthy()
  expect(screen.getByRole('group', { name: '五度圈' })).toBeTruthy()
  expect(screen.getByText(/现在是 C 大调/)).toBeTruthy()
  expect(screen.getAllByLabelText('谱音 F').length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('button', { name: 'G 大调 · F♯' }))
  expect(screen.getByText(/现在是 G 大调/)).toBeTruthy()
  expect(screen.getByText(/调号把 F♯ 升高/)).toBeTruthy()
  expect(screen.getAllByLabelText('谱音 F♯').length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('button', { name: 'C 大调 · 空' }))
  fireEvent.click(screen.getByRole('button', { name: '改看关系调 A 小调' }))
  expect(screen.getByText(/现在是 A 小调/)).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'C 大调 · 空' }))
  fireEvent.click(screen.getByRole('button', { name: '改看平行调 C 小调' }))
  expect(screen.getByText(/现在是 C 小调/)).toBeTruthy()
  expect(screen.getByText(/调号把 B♭、E♭、A♭ 降低/)).toBeTruthy()
}, 15000)

it('teaches triad spelling from a root and quality', async () => {
  localStorage.setItem(storageKey, JSON.stringify({
    catalogVersion: 3, completed: ['0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8'],
    unitsPassed: ['0.1', '0.2', '0.3'],
  }))
  visit('/learn/0/9')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('三和弦构成')).toBeTruthy()
  expect(screen.getAllByRole('button', { name: '柱式和弦' }).length).toBeGreaterThan(0)
  fireEvent.click(screen.getAllByRole('button', { name: '柱式 C' })[0])
  fireEvent.click(screen.getAllByRole('button', { name: '柱式和弦' })[0])
  click('开始引导推导 →')
  expect(screen.getByText(/以 C 为根音的大三和弦由哪些音组成/)).toBeTruthy()
})

it('lets a locked sequential page start directly', async () => {
  visit('/learn/0/2')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('尚未开放')).toBeTruthy()
  expect(screen.getByText('音名拼写与等音')).toBeTruthy()
  click('直接开始')
  expect(screen.getByText('开始引导推导 →')).toBeTruthy()
  expect(progress().opened).toContain('0.2')
})

it('shows eleven stages, diagnosis and locked stage 1', async () => {
  visit('/')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('十一个阶段')).toBeTruthy()
  expect(screen.getByText('基础乐理与和弦知识')).toBeTruthy()
  expect(screen.getByText('综合应用')).toBeTruthy()
  fireEvent.click(screen.getByRole('link', { name: /阶段 0 入学诊断/ }))
  expect(screen.getByText('阶段 0 入学诊断')).toBeTruthy()
  expect(screen.getByText(/C 到 F♯ 是什么音程/)).toBeTruthy()
  cleanup()
  visit('/learn/1')
  expect(screen.getAllByText(/尚未开放/).length).toBeGreaterThan(0)
  cleanup()
  localStorage.setItem(storageKey, JSON.stringify({ catalogVersion: 3, stagesPassed: [0] }))
  visit('/learn/1/1')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('标准调弦与空弦音')).toBeTruthy()
  expect(screen.getByText('Carcassi Op.60 No.1')).toBeTruthy()
})

it('synchronizes all 120 positions, score, tablature and spelling', async () => {
  localStorage.setItem(storageKey, JSON.stringify({ guided: ['1.1', '1.2', '0.1', '0.2'], catalogVersion: 3 }))
  const { container } = visit('/lab/staff')
  await screen.findByText('采样失败 · 重试')
  expect(container.querySelectorAll('.cell')).toHaveLength(120)
  fireEvent.click(screen.getByLabelText('1 弦空弦 E4'))
  expect(screen.getByLabelText('六线谱 1 弦空弦')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('记谱音 E5'))
  click('3 弦 9 品')
  fireEvent.click(screen.getByLabelText('六线谱 3 弦 9 品'))
  expect(screen.getByLabelText('3 弦 9 品 E4').getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(screen.getByLabelText('1 弦 2 品 F♯4'))
  fireEvent.click(screen.getByRole('button', { name: 'G♭' }))
  expect(screen.getByLabelText('记谱音 G♭5')).toBeTruthy()
  expect(screen.getByLabelText('1 弦 2 品 G♭4').getAttribute('aria-pressed')).toBe('true')
  click('清除选音')
  await waitFor(() => expect(container.querySelector('.symbol')).toBeNull())
})

it('shows ten stage 0-1 modules with completion counts on the progress page', async () => {
  localStorage.setItem(storageKey, JSON.stringify({ catalogVersion: 3, completed: ['0.1'], guided: ['0.1'] }))
  visit('/progress')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('阶段 0–1 模块')).toBeTruthy()
  expect(screen.getByText((_, node) => node?.textContent === '0.1　音高与音名　1 / 2　50%　未完成')).toBeTruthy()
  expect(screen.getByText((_, node) => node?.textContent === '1.5　综合应用　0 / 4　0%　未完成')).toBeTruthy()
  click('重置本地进度')
  expect(progress().completed).toEqual([])
})

it('resets local progress from the about page', async () => {
  localStorage.setItem(storageKey, JSON.stringify({ catalogVersion: 3, completed: ['0.1'], guided: ['0.1'] }))
  visit('/about')
  await screen.findByText('采样失败 · 重试')
  click('重置本地进度')
  expect(progress().completed).toEqual([])
  expect(progress().guided).toEqual([])
})
