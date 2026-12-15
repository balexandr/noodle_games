import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuthUser } from '../hooks/useAuthUser'
import { addDays } from '../utils/dateKey'
import { readVid } from '../lib/visit'
import './Admin.css'

// Owner-only. Access is decided in the database (admin_emails + is_admin),
// never in this file. See ADMIN_DESIGN.md.

const dt = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York',
})
const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

function when(ts) {
  return ts ? dt.format(new Date(ts)) : 'never'
}

export function shortAgent(ua = '') {
  if (!ua) return ''
  const os = /iPhone|iPad/.test(ua) ? 'iOS'
    : /Android/.test(ua) ? 'Android'
    : /Mac OS X/.test(ua) ? 'Mac'
    : /Windows/.test(ua) ? 'Windows'
    : /Linux/.test(ua) ? 'Linux' : 'Other'
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /CriOS|Chrome\//.test(ua) ? 'Chrome'
    : /FxiOS|Firefox\//.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) ? 'Safari' : ''
  return browser ? `${browser} · ${os}` : os
}

export function summarize(data) {
  const today = data.today
  const weekAgo = addDays(today, -6)
  const daily = data.daily || []
  const inWeek = (d) => d.day >= weekAgo
  return {
    accounts: data.users.length,
    newAccounts: daily.filter(inWeek).reduce((n, d) => n + d.signups, 0),
    visitorsToday: daily.find((d) => d.day === today)?.visitors ?? 0,
    newVisitors: daily.filter(inWeek).reduce((n, d) => n + d.new_visitors, 0),
  }
}

// "3 of 8 (38%)", or a dash when nobody is in the group yet.
export function rateText(group) {
  if (!group || !group.cohort) return 'Not enough data yet'
  return `${group.returned} of ${group.cohort} (${Math.round((group.returned / group.cohort) * 100)}%)`
}

function Tile({ label, value }) {
  return (
    <div className="admin-tile">
      <div className="admin-tile__value">{value}</div>
      <div className="admin-tile__label">{label}</div>
    </div>
  )
}

function DailyBars({ daily }) {
  const max = Math.max(1, ...daily.map((d) => d.visitors))
  return (
    <div className="admin-bars" role="img" aria-label="Visitors per day, last 30 days">
      {daily.map((d) => (
        <div
          key={d.day}
          className="admin-bars__col"
          title={`${dayFmt.format(new Date(`${d.day}T12:00:00Z`))}: ${d.visitors} visitors, ${d.new_visitors} new, ${d.signups} signups`}
        >
          <div className="admin-bars__bar" style={{ height: `${(d.visitors / max) * 100}%` }}>
            <div className="admin-bars__new" style={{ height: d.visitors ? `${(d.new_visitors / d.visitors) * 100}%` : 0 }} />
          </div>
          {d.signups > 0 && <span className="admin-bars__signup">{d.signups}</span>}
        </div>
      ))}
    </div>
  )
}

export default function Admin() {
  const [myVid] = useState(() => { try { return readVid(document.cookie) } catch { return null } })
  const user = useAuthUser()
  const [data, setData] = useState(null)
  const [denied, setDenied] = useState(false)

  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  useEffect(() => {
    if (!user) return
    supabase.rpc('admin_overview').then(({ data: d, error }) => {
      if (error || !d) setDenied(true)
      else setData(d)
    })
  }, [user])

  if (user === undefined || (user && !data && !denied)) {
    return <div className="admin"><p className="admin-muted">Loading...</p></div>
  }

  if (!user || denied) {
    return (
      <div className="admin admin--center">
        <h1>Not found</h1>
        <Link to="/">← Back to NoodleGames</Link>
      </div>
    )
  }

  const s = summarize(data)

  return (
    <div className="admin">
      <h1>Admin</h1>

      <div className="admin-tiles">
        <Tile label="Accounts" value={s.accounts} />
        <Tile label="New accounts (7d)" value={s.newAccounts} />
        <Tile label="Visitors today" value={s.visitorsToday} />
        <Tile label="New visitors (7d)" value={s.newVisitors} />
      </div>

      {data.retention && (
        <section className="admin-section">
          <h2>Coming back</h2>
          <dl className="admin-rates">
            <div><dt>Came back the next day</dt><dd>{rateText(data.retention.next_day)}</dd></div>
            <div><dt>Came back within 7 days</dt><dd>{rateText(data.retention.week)}</dd></div>
            <div><dt>Returning visitors today</dt><dd>{data.retention.returning_today}</dd></div>
            <div><dt>Daily reminders on</dt><dd>{data.reminders ?? 0}</dd></div>
          </dl>
          <p className="admin-muted">
            {data.counting === 'devices'
              ? 'By device from Dec 15 on (by IP before that). Bots excluded.'
              : 'By IP address. Phones switching networks look like new visitors, so real return rates are higher.'}
          </p>
        </section>
      )}

      <section className="admin-section">
        <h2>Last 30 days</h2>
        <DailyBars daily={data.daily} />
        <p className="admin-muted admin-legend">
          <span className="admin-key admin-key--all" /> unique IPs
          <span className="admin-key admin-key--new" /> first-time IPs
          <span className="admin-bars__signup admin-bars__signup--legend">1</span> signups
        </p>
      </section>

      <section className="admin-section">
        <h2>Came from (30 days)</h2>
        {(data.sources || []).length === 0 ? (
          <p className="admin-muted">No visits logged yet.</p>
        ) : (
          <div className="admin-scroll admin-scroll--narrow">
            <table className="admin-table">
              <thead><tr><th>Source</th><th className="admin-num">Visitors</th></tr></thead>
              <tbody>
                {data.sources.map((r) => (
                  <tr key={r.source}>
                    <td>{r.source === 'direct' ? <>direct <span className="admin-muted">(texts, bookmarks, typed)</span></> : r.source}</td>
                    <td className="admin-num">{r.visitors}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section">
        <h2>Accounts ({data.users.length})</h2>
        <div className="admin-scroll">
          <table className="admin-table admin-table--cards">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Via</th><th>Joined</th><th>Last sign-in</th><th>Games</th></tr>
            </thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td data-label="Name">{u.display_name || <span className="admin-muted">no name</span>}</td>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Via">{u.provider}</td>
                  <td data-label="Joined">{when(u.created_at)}</td>
                  <td data-label="Last sign-in">{when(u.last_sign_in_at)}</td>
                  <td data-label="Games" className="admin-num">{u.games_played}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <h2>Visitors ({data.visitors.length}, last 90 days)</h2>
        {data.counting === 'devices' && (
          <p className="admin-muted admin-note">
            Counted by device: one phone is one visitor even when its IP changes. Visits from before Dec 15 have no
            device id and count by IP (marked IP only). {data.bots_30d ? `${data.bots_30d} bot IPs filtered out (30 days).` : ''}
          </p>
        )}
        <div className="admin-scroll">
          <table className="admin-table admin-table--cards">
            <thead>
              <tr><th>IP</th><th>Where</th><th>First seen</th><th>Last seen</th><th>Days</th><th>Sites</th><th>Came from</th><th>Account</th><th>Device</th></tr>
            </thead>
            <tbody>
              {data.visitors.map((v) => (
                <tr key={v.who || v.ip}>
                  <td data-label="IP" className="admin-ip">
                    <span>
                      {v.ip}
                      {v.ip_count > 1 && <span className="admin-muted"> +{v.ip_count - 1} more</span>}
                      {(v.ip === data.me || (v.who && v.who === myVid)) && <span className="admin-you">you</span>}
                      {data.counting === 'devices' && !v.is_device && <span className="admin-tag">IP only</span>}
                    </span>
                  </td>
                  <td data-label="Where">{v.country || ''}</td>
                  <td data-label="First seen">{when(v.first_seen)}</td>
                  <td data-label="Last seen">{when(v.last_seen)}</td>
                  <td data-label="Days" className="admin-num">{v.days}</td>
                  <td data-label="Sites" className="admin-sites">{(v.sites || []).join(', ')}</td>
                  <td data-label="Came from">{v.referrer || <span className="admin-muted">direct</span>}</td>
                  <td data-label="Account">{v.display_name || ''}</td>
                  <td data-label="Device">{shortAgent(v.user_agent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.visitors.length === 0 && <p className="admin-muted">No visits logged yet.</p>}
      </section>
    </div>
  )
}
