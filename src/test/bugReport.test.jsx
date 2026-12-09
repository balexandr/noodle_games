import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import BugReport from '../components/BugReport'
import { BUG_REPORT_ENDPOINT, BUG_REPORT_KEY } from '../components/bugReportEndpoint'

const okResponse = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ success: true }) })

afterEach(() => { vi.unstubAllGlobals() })

async function openAndType(text) {
  fireEvent.click(screen.getByRole('button', { name: 'Report a bug' }))
  fireEvent.change(screen.getByLabelText('What went wrong?'), { target: { value: text } })
}

describe('BugReport', () => {
  it('starts closed and inert, opens on click', () => {
    const { container } = render(<BugReport game="Knot" />)
    const panel = container.querySelector('#nbug-panel')
    expect(panel.inert).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Report a bug' }))
    expect(panel.inert).toBe(false)
    expect(screen.getByRole('button', { name: 'Close' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('sends the report with game context and shows thanks', async () => {
    const fetchMock = vi.fn(okResponse)
    vi.stubGlobal('fetch', fetchMock)
    render(<BugReport game="Knot" />)
    await openAndType('  Board froze  ')
    fireEvent.change(screen.getByLabelText('Your email, optional'), { target: { value: 'p@example.com' } })
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Send report' })) })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, opts] = fetchMock.mock.calls[0]
    expect(url).toBe(BUG_REPORT_ENDPOINT)
    const body = JSON.parse(opts.body)
    expect(body).toMatchObject({ access_key: BUG_REPORT_KEY, game: 'Knot', message: 'Board froze', email: 'p@example.com', subject: 'Bug report: Knot' })
    expect(body.puzzle_date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(screen.getByRole('status').textContent).toMatch(/Thanks/)
    expect(screen.queryByRole('button', { name: 'Close' })).toBe(null)
  })

  it('leaves out the email field when the player gives none', async () => {
    const fetchMock = vi.fn(okResponse)
    vi.stubGlobal('fetch', fetchMock)
    render(<BugReport game="Knot" />)
    await openAndType('Oops')
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Send report' })) })
    expect('email' in JSON.parse(fetchMock.mock.calls[0][1].body)).toBe(false)
  })

  it('shows an error and keeps the text when sending fails', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) })))
    render(<BugReport game="Knot" />)
    await openAndType('Oops')
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Send report' })) })
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.getByLabelText('What went wrong?').value).toBe('Oops')
  })

  it('does not send blank reports', () => {
    render(<BugReport game="Knot" />)
    fireEvent.click(screen.getByRole('button', { name: 'Report a bug' }))
    expect(screen.getByRole('button', { name: 'Send report' }).disabled).toBe(true)
  })
})
