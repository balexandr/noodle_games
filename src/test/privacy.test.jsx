import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Privacy from '../pages/Privacy'
import { games } from '../data/games'

const REMOVED_HOSTS = ['mirror', 'weave', 'squint', 'oddoneout', 'odd-one-out']

function renderPrivacy() {
  return render(<MemoryRouter><Privacy /></MemoryRouter>)
}

describe('Privacy page', () => {
  it('lists the hub plus exactly the active game subdomains', () => {
    const { container } = renderPrivacy()
    const items = [...container.querySelectorAll('.privacy-domain-list li')].map((li) => li.textContent)
    const expected = games.filter((g) => g.status === 'active').map((g) => new URL(g.url).hostname)
    expect(items[0]).toBe('noodlegames.co (this site)')
    expect(items.slice(1).sort()).toEqual([...expected].sort())
    expect(expected).toHaveLength(12)
  })

  it('mentions no removed game', () => {
    const { container } = renderPrivacy()
    const text = container.textContent.toLowerCase()
    for (const name of REMOVED_HOSTS) expect(text).not.toContain(name)
  })

  it('shows the current last-updated date', () => {
    renderPrivacy()
    expect(screen.getByText('Last updated: December 11, 2026')).toBeTruthy()
  })
})
