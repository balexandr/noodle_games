import { useEffect, useMemo, useState } from 'react'
import GameCard from '../components/GameCard'
import { ToiletIcon, JoystickIcon, RocketIcon } from '../components/FeatureIcons'
import { games } from '../data/games'
import { sortByNewest, sortByRating } from '../utils/sortGames'
import { useGameRatings } from '../hooks/useGameRatings'
import { useLeaderboardLeaders } from '../hooks/useLeaderboardLeaders'
import { useCompletedToday } from '../hooks/useCompletedToday'
import { withServerDone } from '../utils/completedToday'
import { useStreak } from '../hooks/useStreak'
import TodayStatus from '../components/TodayStatus'
import Countdown from '../components/Countdown'
import AllDone from '../components/AllDone'
import Seasonal, { HolidayGreeting } from '../components/Seasonal'
import YesterdayAnswers from '../components/YesterdayAnswers'
import { getTodayKey } from '../utils/dateKey'
import { isNewGame, pickOfTheDay } from '../utils/daily'
import { buildShareAllText, shareTiles } from '../utils/shareAll'
import { isInstalled } from '../utils/installed'
import Reminder from '../components/Reminder'
import Milestone from '../components/Milestone'
import InstallTip from '../components/InstallTip'
import { pushSupported } from '../lib/push'
import './Home.css'

// Injected client-side (not baked into index.html) so it can never drift out
// of sync with `games` the way a hand-written JSON-LD blob in the HTML
// would the next time a game gets added or retired. Google's crawler runs
// JS and picks up script tags added this way, same as it does for the
// visible content on this SPA.
function useStructuredData(active) {
  useEffect(() => {
    const scripts = [
      {
        id: 'ld-website',
        data: {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'NoodleGames',
          url: 'https://noodlegames.co/',
          description: 'A new puzzle every day, free in your browser: word games, logic puzzles, and brain teasers.',
        },
      },
      {
        id: 'ld-gamelist',
        data: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: active.map((g, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'VideoGame',
              name: g.title,
              description: g.description,
              url: g.url,
              genre: g.tags,
              applicationCategory: 'Game',
              operatingSystem: 'Any (Web Browser)',
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            },
          })),
        },
      },
    ]

    const created = scripts.map(({ id, data }) => {
      let el = document.getElementById(id)
      const isNew = !el
      if (isNew) {
        el = document.createElement('script')
        el.type = 'application/ld+json'
        el.id = id
        document.head.appendChild(el)
      }
      el.textContent = JSON.stringify(data)
      return { el, isNew }
    })

    return () => {
      created.forEach(({ el, isNew }) => { if (isNew) el.remove() })
    }
  }, [active])
}

const activeGames = games.filter((g) => g.status === 'active')
const activeGameIds = activeGames.map((g) => g.id)
const newestGames = sortByNewest(games)
const installed = isInstalled()
const canPush = pushSupported()

function todayLabel() {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
}

function Home() {
  useStructuredData(activeGames)

  const { stats, submitRating } = useGameRatings()
  const { leaders } = useLeaderboardLeaders(activeGameIds)
  const cookieDone = useCompletedToday(activeGameIds)
  const streak = useStreak(activeGameIds, [...cookieDone].sort().join(','))
  const done = useMemo(
    () => withServerDone(cookieDone, streak.serverToday, activeGameIds),
    [cookieDone, streak.serverToday],
  )
  const doneCount = done.size
  const makeShareCard = async () => {
    // Picture only for a full 12 of 12 day; anything less shares as text.
    const tiles = shareTiles(activeGames)
    if (!tiles.every((t) => t.text)) return null
    const { drawShareCard } = await import('../utils/shareCard')
    const blob = await drawShareCard({ tiles, dateLabel: todayLabel(), streak: streak.count })
    return blob ? new File([blob], `noodlegames-${getTodayKey()}.png`, { type: 'image/png' }) : null
  }
  const status = (showProgress) => (
    <TodayStatus
      doneCount={doneCount}
      total={activeGames.length}
      streak={streak}
      getShareText={() => buildShareAllText(activeGameIds)}
      getShareCard={makeShareCard}
      cardKey={`${[...cookieDone].sort().join(',')}|${streak.count}`}
      showProgress={showProgress}
    />
  )
  const [sortBy, setSortBy] = useState('newest')
  const todayKey = getTodayKey()
  const reminder = (
    <Reminder
      playedDay={doneCount > 0 ? todayKey : null}
      streak={streak.count}
      safeDay={streak.playedToday ? todayKey : null}
      left={Math.max(0, streak.goal - streak.todayDone)}
    />
  )
  const todaysGame = pickOfTheDay(activeGames, todayKey, done)
  const allDone = activeGames.length > 0 && activeGames.every((g) => done.has(g.id))
  const notDone = activeGames.filter((g) => !done.has(g.id))
  const surprise = () => {
    const g = notDone[Math.floor(Math.random() * notDone.length)]
    if (g) window.open(g.url, '_blank', 'noopener,noreferrer')
  }

  const sortedGames = useMemo(
    () => (sortBy === 'rated' ? sortByRating(games, stats) : newestGames),
    [sortBy, stats],
  )

  return (
    <>
      {installed ? (
        <section className="today">
          <Seasonal />
          <div className="container today__inner">
            <p className="today__date">{todayLabel()}</p>
            <HolidayGreeting className="today__greeting" />
            <h1 className="today__title">Today&apos;s puzzles</h1>
            <Countdown className="today__countdown" />
            {status(true)}
            {allDone && <AllDone total={activeGames.length} dateKey={todayKey} />}
            <Milestone count={streak.count} />
            {reminder}
          </div>
        </section>
      ) : (
        <>
          {/* Hero */}
          <section className="hero">
            <Seasonal />
            <div className="container">
              <div className="hero__content">
                <h1 className="hero__title">
                  Daily puzzles<br />
                  <span className="hero__highlight">for your noodle.</span>
                </h1>
                <p className="hero__subtitle">
                  {activeGames.length} quick games, each with a fresh puzzle every day. Free, right in your browser.
                </p>
                <div className="hero__actions">
                  <a href="#games" className="btn btn--primary">
                    See today&apos;s games
                  </a>
                  <Countdown />
                  <HolidayGreeting />
                </div>
              </div>
            </div>
          </section>

          <InstallTip />

          {/* Daily Challenge */}
          <section className="daily">
            <div className="container">
              <div className="daily__card">
                <div className="daily__badge">Today&apos;s pick</div>
                <div className="daily__info">
                  <h2 className="daily__title">{todaysGame.title}</h2>
                  <p className="daily__desc">{todaysGame.description}</p>
                </div>
                <a href={todaysGame.url} target="_blank" rel="noopener noreferrer" className="btn btn--play">
                  <span className="btn__play-icon">▶</span> Play Now
                </a>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Games Grid */}
      <section id="games" className="games">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">All Games</h2>
            <p className="section-subtitle">Pick a game, any game.</p>
            {!installed && (doneCount > 0 || streak.count > 0) && status(doneCount > 0)}
            {!installed && allDone && <AllDone total={activeGames.length} dateKey={todayKey} />}
            {!installed && <Milestone count={streak.count} />}
            {!installed && canPush && (doneCount > 0 || streak.count > 0) && reminder}
            <div className="games__controls">
            <div className="sort-toggle" role="group" aria-label="Sort games">
              <button
                type="button"
                className={`sort-toggle__btn ${sortBy === 'newest' ? 'sort-toggle__btn--active' : ''}`}
                onClick={() => setSortBy('newest')}
              >
                Newest
              </button>
              <button
                type="button"
                className={`sort-toggle__btn ${sortBy === 'rated' ? 'sort-toggle__btn--active' : ''}`}
                onClick={() => setSortBy('rated')}
              >
                Top Rated
              </button>
            </div>
            {notDone.length > 0 && (
              <button type="button" className="surprise-btn" onClick={surprise}>
                Surprise me
              </button>
            )}
            </div>
          </div>
          <div className="games__grid">
            {sortedGames.map(game => (
              <GameCard
                key={game.id}
                game={game}
                rating={stats[game.id]}
                onRate={submitRating}
                leader={leaders[game.id]}
                done={done.has(game.id)}
                isNew={isNewGame(game, todayKey)}
              />
            ))}
          </div>
          <YesterdayAnswers games={games} />
        </div>
      </section>

      {!installed && (
        <>
          {/* About */}
          <section id="about" className="about">
            <div className="container">
              <h2 className="section-title">Why "Noodle"?</h2>
              <p className="about__intro">
                Because you're using your noodle. These are the games you play when you're on the toilet, waiting for coffee, or pretending to work. No login required. No ads. No guilt. Just a couple minutes of your brain doing something fun.
              </p>
              <div className="about__features">
                <div className="feature">
                  <span className="feature__icon"><ToiletIcon /></span>
                  <h3>Toilet-length</h3>
                  <p>Every game is designed to finish before your legs go numb.</p>
                </div>
                <div className="feature">
                  <span className="feature__icon"><JoystickIcon /></span>
                  <h3>Actually fun</h3>
                  <p>Not "educational game" fun. Real fun. The kind where you accidentally play 3 rounds.</p>
                </div>
                <div className="feature">
                  <span className="feature__icon"><RocketIcon /></span>
                  <h3>New stuff regularly</h3>
                  <p>We keep building weird little games. They show up here when they're ready.</p>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </>
  )
}

export default Home
