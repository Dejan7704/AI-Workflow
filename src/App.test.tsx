import { render, screen } from '@testing-library/react'
import { axe } from './test/axe'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('S-000 placeholder page', () => {
  it('AC 4: renders the app heading', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: 'Service Migration Tracker' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('AC 4: has no axe violations', async () => {
    const { container } = render(<App />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('AC 9: shows mock-mode problems as a visible alert', async () => {
    const { container } = render(<App mockErrors={['Unknown seed fixture "nope".']} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Unknown seed fixture "nope".')
    expect(await axe(container)).toHaveNoViolations()
  })
})
