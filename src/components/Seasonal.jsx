import { HolidayShape } from './HolidayShapes'
import { HOLIDAYS, activeHoliday } from '../utils/holidays'
import { getTodayKey } from '../utils/dateKey'
import './Seasonal.css'

// Seasonal decoration behind the hero (and the installed app's Today
// header): December snow, plus holiday particles on holidays
// (HOLIDAYS_DESIGN.md). Purely decorative.
const FLAKES = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 53) % 100,
  size: 4 + ((i * 7) % 6),
  dur: 7 + ((i * 3) % 6),
  delay: -((i * 1.7) % 10),
  drift: ((i % 5) - 2) * 12,
}))

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  x: (i * 37 + 5) % 96,
  y: (i * 29 + 7) % 80,
  size: 16 + ((i * 5) % 14),
  dur: 9 + ((i * 3) % 7),
  delay: -((i * 2.3) % 12),
  drift: ((i % 5) - 2) * 18,
  spin: ((i % 3) - 1) * 40,
}))

export function seasonFor(date = new Date()) {
  const month = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'numeric' }).format(date))
  return month === 12 ? 'snow' : null
}

export function useHoliday() {
  const id = activeHoliday(getTodayKey())
  return id ? { id, ...HOLIDAYS[id] } : null
}

function Seasonal() {
  const holiday = useHoliday()
  const snow = seasonFor() === 'snow'
  if (!snow && !holiday) return null
  return (
    <div className="seasonal-snow" aria-hidden="true">
      {snow && FLAKES.map((f, i) => (
        <span
          key={`s${i}`}
          className="seasonal-flake"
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
      {holiday && PARTICLES.map((p, i) => {
        const kind = holiday.shapes[i % holiday.shapes.length]
        const color = holiday.colorByShape
          ? holiday.colors[holiday.shapes.indexOf(kind) % holiday.colors.length]
          : holiday.colors[i % holiday.colors.length]
        return (
          <span
            key={`h${i}`}
            className={`seasonal-particle seasonal-particle--${holiday.motion}`}
            style={{
              left: `${p.x}%`,
              top: holiday.motion === 'twinkle' ? `${p.y}%` : undefined,
              animationDuration: `${holiday.motion === 'twinkle' ? p.dur / 3 : p.dur}s`,
              animationDelay: `${p.delay}s`,
              '--drift': `${p.drift}px`,
              '--spin': `${p.spin}deg`,
            }}
          >
            <HolidayShape kind={kind} color={color} size={p.size} />
          </span>
        )
      })}
    </div>
  )
}

// "Happy Halloween 🎃" pill, shown only on a holiday.
export function HolidayGreeting({ className = '' }) {
  const holiday = useHoliday()
  if (!holiday) return null
  return (
    <span className={`holiday-greeting ${className}`}>
      {holiday.greeting} <span aria-hidden="true">{holiday.emoji}</span>
    </span>
  )
}

export default Seasonal
