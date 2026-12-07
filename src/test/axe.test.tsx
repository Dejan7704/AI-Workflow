import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from './axe'

describe('S-000 AC 4: the axe check in component tests is wired up', () => {
  it('reports a real violation (image without alt text)', async () => {
    const { container } = render(<img src="x.png" />)
    await expect(async () => expect(await axe(container)).toHaveNoViolations()).rejects.toThrow(/image-alt/)
  })
})
