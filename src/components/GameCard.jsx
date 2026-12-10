import './GameCard.css'
import { GAME_ICONS } from './GameIcons'
import RatingStars from './RatingStars'

function GameCard({ game, rating, onRate, leader, done = false, isNew = false }) {
  const isActive = game.status === 'active' && game.url
  const Icon = GAME_ICONS[game.id]

  const body = (
    <>
      <div className="game-card__icon">
        {Icon && <Icon />}
      </div>
      {done && (
        <span className="game-card__done">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Done today
        </span>
      )}
      <div className="game-card__body">
        <h3 className="game-card__title">
          {game.title}
          {isNew && <span className="game-card__new">New</span>}
        </h3>
        <p className="game-card__desc">{game.description}</p>
      </div>
      {leader && (
        <div className="game-card__leader">
          <svg className="game-card__leader-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M7 5H4.5A2.5 2.5 0 0 0 5 10h2M17 5h2.5A2.5 2.5 0 0 1 19 10h-2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M12 14v3.5M9 21h6M10 17.5h4l.6 3.5H9.4l.6-3.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          </svg>
          <span className="game-card__leader-text">
            #1 today: <strong>{leader.initials}</strong> &middot; {leader.score_display}
          </span>
        </div>
      )}
      <div className="game-card__tags">
        {game.minutes && (
          <span className="tag tag--time">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
              <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            ~{game.minutes} min
          </span>
        )}
        {game.tags.filter(tag => tag !== 'Daily').map(tag => (
          <span key={tag} className="tag">{tag}</span>
        ))}
      </div>
    </>
  )

  return (
    <div className={`game-card ${isActive ? 'game-card--active' : 'game-card--soon'} ${done ? 'game-card--done' : ''}`}>
      {isActive ? (
        <a href={game.url} target="_blank" rel="noopener noreferrer" className="game-card__link">
          {body}
        </a>
      ) : (
        body
      )}
      {isActive && (
        <RatingStars
          avg={rating?.avg ?? 0}
          count={rating?.count ?? 0}
          onRate={(value) => onRate(game.id, value)}
        />
      )}
    </div>
  )
}

export default GameCard
