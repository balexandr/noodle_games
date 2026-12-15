// Sends due daily reminders and 9 PM streak warnings (NOTIFICATIONS_DESIGN.md). Run hourly by
// .github/workflows/reminders.yml (cd reminders && npm install && node send.mjs). Needs env: SUPABASE_URL,
// SUPABASE_ANON_KEY, PUSH_CRON_SECRET, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY.
import webpush from 'web-push'
import { reminderBody, warningBody } from './message.mjs'

async function rpc(name, body) {
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${name} failed: ${res.status} ${await res.text()}`)
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

async function main() {
  for (const k of ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'PUSH_CRON_SECRET', 'VAPID_PUBLIC_KEY', 'VAPID_PRIVATE_KEY']) {
    if (!process.env[k]) throw new Error(`missing ${k}`)
  }
  webpush.setVapidDetails('https://noodlegames.co', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY)

  const secret = process.env.PUSH_CRON_SECRET
  await sendBatch('reminder', await rpc('push_due', { p_secret: secret }), reminderBody, 'daily-reminder', 'push_mark')
  // Streak warnings are separate so a problem there never blocks reminders.
  try {
    await sendBatch('warning', await rpc('push_warn_due', { p_secret: secret }), warningBody, 'streak-warning', 'push_mark_warn')
  } catch (err) {
    console.error('warnings skipped:', err.message)
  }
}

async function sendBatch(kind, due, bodyFor, tag, markFn) {
  const sent = []
  const gone = []
  let failed = 0
  for (const row of due) {
    const payload = JSON.stringify({ title: 'NoodleGames', body: bodyFor(row), url: '/', tag })
    try {
      await webpush.sendNotification(
        { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
        payload,
        { TTL: 3 * 3600, urgency: kind === 'warning' ? 'high' : 'normal' },
      )
      sent.push(row.endpoint)
    } catch (err) {
      if (err.statusCode === 404 || err.statusCode === 410) gone.push(row.endpoint)
      else { failed += 1; console.error(`${kind} send failed:`, err.statusCode, err.body || err.message) }
    }
  }
  if (sent.length || gone.length) {
    await rpc(markFn, { p_secret: process.env.PUSH_CRON_SECRET, p_sent: sent, p_gone: gone })
  }
  console.log(`${kind}: due ${due.length}, sent ${sent.length}, gone ${gone.length}, failed ${failed}`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => { console.error(err.message); process.exit(1) })
}
