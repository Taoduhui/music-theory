// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { App } from './App'
import { courses } from './courses'
import { MusicProvider, storageKey } from './state'

function visit(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><MusicProvider><App /></MusicProvider></MemoryRouter>)
}
const progress = () => JSON.parse(localStorage.getItem(storageKey)!)
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text))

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
  expect(screen.getByText(/请先在 1.3/)).toBeTruthy()
  expect(container.querySelector('button,input,select,textarea,.board')).toBeNull()
  click(/前往 1.3/)
  expect(screen.getByText('五线谱、六线谱与移调记谱')).toBeTruthy()
  expect(container.querySelector('.score')).toBeTruthy()
})

it('guides one step at a time, permits retry, passes at four, persists and resets', async () => {
  localStorage.setItem(storageKey, JSON.stringify({ diagnosed: true, catalogVersion: 2 }))
  const page = visit('/learn/1/1')
  await screen.findByText('采样失败 · 重试')
  fireEvent.click(screen.getByLabelText('1 弦空弦 E4 mi'))
  expect(screen.getByText(/再试一次/)).toBeTruthy()
  expect(screen.getByText(/1 弦空弦 是 E4 mi/)).toBeTruthy()
  expect(screen.queryByText('下一步 →')).toBeNull()
  for (let i = 0; i < 6; i++) {
    fireEvent.click(screen.getByLabelText(/^目标 /))
    click(i === 5 ? '开始即时小测 →' : '下一步 →')
  }
  expect(progress().guided).toEqual(['1.1'])
  for (const target of [3, 4]) {
    for (let i = 0; i < 5; i++) {
      const question = courses['1.1']!.questions.find(q => screen.queryByText(q.prompt))!
      const answer = i < target ? question.answer : question.options.find(o => o !== question.answer)!
      click(answer)
      if (i !== 4) click('下一题 →')
    }
    expect(progress().scores['1.1']).toBe(target)
    if (target === 3) {
      expect(progress().completed).toEqual([])
      click('重新测验')
    }
  }
  expect(progress().completed).toEqual(['1.1'])
  click(/在实验室中打开/)
  expect(screen.getByText('指板探索')).toBeTruthy()
  expect(progress().lastPath).toBe('/lab/fretboard')
  expect(progress().lastLesson).toBe('/learn/1/1')
  page.unmount()
  visit('/')
  expect(screen.getByText(/继续学习/).getAttribute('href')).toBe('/learn/0/1')
  click('关于与术语')
  click('重置本地进度')
  expect(progress().completed).toEqual([])
  expect(progress().guided).toEqual([])
})

it('teaches semitones and whole tones on one string and adjacent strings', async () => {
  visit('/learn/0/2')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('半音、全音与变化音')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('目标 2 弦 1 品 C4'))
  click('下一步 →')
  fireEvent.click(screen.getByLabelText('目标 2 弦 2 品 C♯4'))
  expect(screen.getByText(/✓ 正确/)).toBeTruthy()
  expect(screen.getByText(/相差 1 个半音/)).toBeTruthy()
})

it('shows eleven stages, diagnosis and stage analysis', async () => {
  visit('/')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('十一个阶段')).toBeTruthy()
  expect(screen.getByText('基础乐理与和弦知识')).toBeTruthy()
  expect(screen.getByText('综合应用')).toBeTruthy()
  expect(screen.queryByText(/音程 → 音阶/)).toBeNull()
  fireEvent.click(screen.getByRole('link', { name: /阶段 0 基础诊断/ }))
  expect(screen.getByText('阶段 0 基础诊断')).toBeTruthy()
  expect(screen.getByText(/C 到降 E 构成什么音程/)).toBeTruthy()
  cleanup()
  visit('/learn/1')
  expect(screen.getAllByText(/尚未开放/).length).toBeGreaterThan(0)
  cleanup()
  localStorage.setItem(storageKey, JSON.stringify({ diagnosed: true, catalogVersion: 2 }))
  visit('/learn/1/1')
  await screen.findByText('采样失败 · 重试')
  expect(screen.getByText('Carcassi Op.60 No.1')).toBeTruthy()
  expect(screen.getByText(/调性与所用和弦音/)).toBeTruthy()
})

it('synchronizes all 120 positions, score, tablature and spelling', async () => {
  localStorage.setItem(storageKey, JSON.stringify({ guided: ['1.1', '1.2', '0.1', '1.3'], catalogVersion: 2 }))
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
