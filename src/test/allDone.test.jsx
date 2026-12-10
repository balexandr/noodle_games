import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import AllDone from '../components/AllDone'

describe('AllDone', () => {
  it('shows the banner and bursts confetti only once per day', () => {
    window.matchMedia ||= () => ({ matches: false })
    const { container, unmount } = render(<AllDone total={12} dateKey="2026-12-09" />)
    expect(screen.getByRole('status').textContent).toMatch(/12 for 12/)
    expect(container.querySelector('.confetti')).toBeTruthy()
    unmount()
    const again = render(<AllDone total={12} dateKey="2026-12-09" />)
    expect(again.container.querySelector('.confetti')).toBe(null)
  })
})
