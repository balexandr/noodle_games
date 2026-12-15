import { Link } from 'react-router-dom';
import { games } from '../data/games';
import './Privacy.css';

// Every active game's subdomain, straight from the hub's game list.
const GAME_DOMAINS = games
  .filter((g) => g.status === 'active')
  .map((g) => new URL(g.url).hostname);

export default function Privacy() {
  const updated = 'December 15, 2026';

  return (
    <div className="privacy">
      <div className="privacy-inner">
        <Link to="/" className="privacy-back">← Back to NoodleGames</Link>
        <h1>Privacy Policy</h1>
        <p className="privacy-updated">Last updated: {updated}</p>

        <p>
          This policy covers NoodleGames.co and every game subdomain listed
          below. They're one project, run by one person, and this is the
          only privacy policy across all of them.
        </p>
        <ul className="privacy-domain-list">
          <li>noodlegames.co (this site)</li>
          {GAME_DOMAINS.map((d) => <li key={d}>{d}</li>)}
        </ul>

        <h2>The short version</h2>
        <p>
          You can play every game without an account. Playing anonymously,
          your progress and stats stay in your own browser. A few optional
          features send a small amount of data to our database: posting
          initials to a daily leaderboard, rating a game, and signing in. Each
          site also logs a once-a-day visit (IP address and browser type) so
          we can count players.
          Signing in is the only time an email address is involved. There
          are no ads and no third-party analytics.
        </p>

        <h2>Stored only in your browser</h2>
        <p>
          <strong>localStorage (per game):</strong> each game saves today's
          puzzle progress and your stats (streak, best time, etc.) in your
          browser. This stays on your device.
        </p>
        <p>
          <strong>Share-all cookie:</strong> a cookie scoped to{' '}
          <code>.noodlegames.co</code> lets the "Share all completed" button
          on any game see which of today's puzzles you've finished. It holds
          only a game id, a date, and the result text you'd share yourself
          (e.g. "Sequence #5 2/3"), and it expires after 2 days. The
          NoodleGames home page reads the same cookie to mark games "Done
          today" and to share all your results at once.
        </p>
        <p>
          <strong>Days played (home page):</strong> the NoodleGames home page
          keeps a list of the dates you finished games and which games they
          were, in your browser, to show your daily streak (a day counts once
          you finish 3 games). It holds only dates and game names.
        </p>
        <p>
          <strong>Device id:</strong> a random id is created in your browser
          so the leaderboard and ratings can tell one player's entries apart.
          It is not tied to your name, email, or any other site.
        </p>

        <h2>Sent to our database (only if you use these features)</h2>
        <p>
          Our database is hosted by{' '}
          <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer">
            Supabase
          </a>
          .
        </p>
        <ul>
          <li>
            <strong>Daily leaderboards:</strong> if you post a top score,
            we store the initials you type, your score, the date, and your
            device id. Initials and scores are shown publicly on that day's
            board.
          </li>
          <li>
            <strong>Game ratings:</strong> the star rating you give a game,
            with your device id, so each device counts once. Only the average
            and count are shown.
          </li>
          <li>
            <strong>Optional account:</strong> you can sign in with Google or
            GitHub. We receive your email address and an account id from that
            provider. We never see your password. With an account we also
            store the display name and avatar you choose, your all-time
            leaderboard scores, and your play history (game, date, result,
            and score text). Your display name, avatar, and all-time scores
            are shown publicly on the all-time boards. Your email is never
            shown or shared.
          </li>
          <li>
            <strong>Visit count:</strong> once a day, each site records your
            IP address, the country it comes from, your browser type, which
            site you opened, the site that linked you here, a random device id,
            and your account if you're signed in. The device id lives in a
            cookie (<code>noodle-vid</code>) shared by these sites so one phone
            counts once; it isn't tied to anything else. It's only used to count
            how many people play, is never shared, and is deleted after 90 days.
          </li>
          <li>
            <strong>Daily reminder (only if you turn it on):</strong> your
            browser gives us a push address for this device, which we store
            with the reminder time you picked, your time zone, whether you've
            played today, and your current streak, so we can skip days you've
            already played. Notifications go through your device's push
            service (Apple, Google, or Mozilla). Turning the reminder off, or
            removing the app, deletes it.
          </li>
          <li>
            <strong>Sign-in cookie:</strong> while you're signed in, a cookie
            scoped to <code>.noodlegames.co</code> keeps you signed in across
            the games. It lasts up to 100 days, and signing out removes it.
          </li>
        </ul>
        <p>
          Like any website, our host (GitHub Pages) and Supabase may keep
          standard server logs, such as IP addresses, for security and
          operation. We don't sell or share your data with anyone.
        </p>

        <h2>Ads and analytics</h2>
        <p>
          None of these sites run ads or third-party analytics as of the
          date above. If that changes (for example, by joining Google
          AdSense), this page will be updated first, and this section
          will name exactly which service is running and link to that
          service's own privacy policy and opt-out tools (for Google
          specifically, that's{' '}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>{' '}
          and{' '}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            how Google uses information from sites that use its services
          </a>
          ). Services like that typically use cookies to show relevant
          ads based on your visits here and elsewhere. You're able to
          opt out of personalized ads through your browser and through
          Google's own settings regardless.
        </p>

        <h2>Children's privacy</h2>
        <p>
          These games aren't directed at children under 13, and we don't
          knowingly collect personal information from children under 13.
          If you believe a child has created an account, contact us and
          we'll delete it.
        </p>

        <h2>Your choices</h2>
        <p>
          Clearing your browser's cookies and site data for noodlegames.co
          (and its subdomains) removes everything stored in your browser:
          streaks, stats, the device id, and both cookies. To delete your
          account and everything tied to it (profile, all-time scores, play
          history), or to remove a leaderboard entry or rating, contact us
          below and we'll take care of it.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          If what's collected or how it's used changes, this page gets
          updated and the date at the top moves.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy or these games are welcome via the{' '}
          <a href="https://github.com/balexandr" target="_blank" rel="noopener noreferrer">
            GitHub profile
          </a>{' '}
          these projects are published under.
        </p>
      </div>
    </div>
  );
}
