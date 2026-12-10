import './Seasonal.css'

// Small seasonal decoration for the hero. December: light snowfall.
// Add more months here later (e.g. October).
const FLAKES = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 53) % 100,
  size: 4 + ((i * 7) % 6),
  dur: 7 + ((i * 3) % 6),
  delay: -((i * 1.7) % 10),
  drift: ((i % 5) - 2) * 12,
}))

export function seasonFor(date = new Date()) {
  const month = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'numeric' }).format(date))
  return month === 12 ? 'snow' : null
}

function Seasonal() {
  if (seasonFor() !== 'snow') return null
  return (
    <div className="seasonal-snow" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          style={{
            left: `${f.x}%`,
            width: f.size,
            height: f.size,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            '--drift': `${f.drift}px`,
          }}
        />
      ))}
    </div>
  )
}

export default Seasonal
