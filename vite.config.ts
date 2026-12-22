import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function pagesBase() {
  const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
  if (env?.GITHUB_ACTIONS !== 'true') return '/'
  const repo = env.GITHUB_REPOSITORY?.split('/')[1]
  return repo ? `/${repo}/` : '/'
}

export default defineConfig({
  plugins: [react()],
  base: pagesBase(),
})
