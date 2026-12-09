import { Link } from 'react-router-dom'
import './Footer.css'
import { NoodleLogoIcon } from './NoodleLogo'
import BugReport from './BugReport'

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <span className="footer-logo">
          <NoodleLogoIcon size={22} /> NoodleGames
        </span>
        <p className="footer-tagline">Daily puzzles for your noodle.</p>
        <BugReport game="Hub" theme="light" />
        <Link to="/privacy" className="footer-privacy-link">Privacy Policy</Link>
        <p className="footer-copyright">© {new Date().getFullYear()} NoodleGames.co</p>
      </div>
    </footer>
  )
}

export default Footer
