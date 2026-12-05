import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import GameCard from '../components/GameCard'
import RatingStars from '../components/RatingStars'
import { GAME_ICONS } from '../components/GameIcons'
import { games } from '../data/games'

describe('GAME_ICONS', () => {
  it('renders a distinct svg for every game', () => {
    const markups = Object.values(GAME_ICONS).map((Icon) => renderToStaticMarkup(<Icon />))
    for (const m of markups) expect(m.startsWith('<svg')).toBe(true)
    expect(new Set(markups).size).toBe(markups.length)
  })
})

describe('GameCard', () => {
  const game = games.find((g) => g.id === 'knot')

  it('links to the game in a new tab and shows its icon and tags', () => {
    const { container } = render(<GameCard game={game} onRate={() => {}} />)
    const link = screen.getByRole('link')
    expect(link.getAttribute('href')).toBe(game.url)
    expect(link.getAttribute('target')).toBe('_blank')
    expect(container.querySelector('.game-card__icon svg')).not.toBeNull()
    // Every game is daily, so the card hides that tag and shows only genres.
    for (const tag of game.tags.filter((t) => t !== 'Daily')) expect(screen.getByText(tag)).toBeTruthy()
    expect(screen.queryByText('Daily')).toBeNull()
    expect(screen.getByText('Be the first to rate')).toBeTruthy()
  })

  it("shows today's leader when given", () => {
    render(<GameCard game={game} onRate={() => {}} leader={{ initials: 'ABC', score_display: '0:42' }} />)
    expect(screen.getByText('ABC')).toBeTruthy()
    expect(screen.getByText(/0:42/)).toBeTruthy()
  })

  it('passes the game id to onRate', () => {
    const onRate = vi.fn()
    render(<GameCard game={game} onRate={onRate} rating={{ avg: 4, count: 3 }} />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Rate' })[3])
    expect(onRate).toHaveBeenCalledWith('knot', 4)
  })

  it('renders a coming-soon card without a link or rating', () => {
    render(<GameCard game={{ ...game, status: 'soon' }} onRate={() => {}} />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('RatingStars', () => {
  const filled = (container) => container.querySelectorAll('.rating-stars__star--filled').length

  it('shows the rounded average and summary', () => {
    const { container } = render(<RatingStars avg={3.6} count={7} onRate={() => {}} />)
    expect(filled(container)).toBe(4)
    expect(screen.getByText('3.6 (7)')).toBeTruthy()
  })

  it('previews the hovered value and resets on leave', () => {
    const { container } = render(<RatingStars avg={0} count={0} onRate={() => {}} />)
    const stars = screen.getAllByRole('button')
    expect(filled(container)).toBe(0)
    fireEvent.mouseEnter(stars[1])
    expect(filled(container)).toBe(2)
    fireEvent.mouseLeave(container.firstChild)
    expect(filled(container)).toBe(0)
  })

  it('does not let a star click bubble to the card link', () => {
    const onRate = vi.fn()
    const onParentClick = vi.fn()
    render(<div onClick={onParentClick}><RatingStars avg={0} count={0} onRate={onRate} /></div>)
    fireEvent.click(screen.getAllByRole('button')[4])
    expect(onRate).toHaveBeenCalledWith(5)
    expect(onParentClick).not.toHaveBeenCalled()
  })
})
