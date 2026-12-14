import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/global.css'
import { isInstalled } from './utils/installed'
import { seasonFor } from './components/Seasonal'
import { logVisit } from './lib/visit'
import { registerServiceWorker } from './lib/push'

// CSS hook for installed-only styles (see HUB_APP.md).
document.documentElement.classList.toggle('installed', isInstalled())
// December: snow caps on cards (see Seasonal.css).
document.documentElement.classList.toggle('season-snow', seasonFor() === 'snow')

logVisit('hub')
registerServiceWorker()

const basename = import.meta.env.BASE_URL

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
