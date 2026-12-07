import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

async function boot(): Promise<void> {
  let mockErrors: string[] = []
  // `VITE_GOOGLE_MODE` is a build-time literal, so the real build drops this
  // branch and the mock code with it (checked by `npm run check:no-mock`).
  if (import.meta.env.VITE_GOOGLE_MODE === 'mock') {
    const { startMockGoogle } = await import('./google/mock/browser')
    mockErrors = (await startMockGoogle(window.location.search)).errors
  }

  const root = document.getElementById('root')
  if (!root) throw new Error('Missing #root element')
  createRoot(root).render(
    <StrictMode>
      <App mockErrors={mockErrors} />
    </StrictMode>,
  )
}

void boot()
