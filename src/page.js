// Builds the page content and restores the scroll position. Kept separate from main.js on purpose: this loads in a few
// milliseconds, while main.js has to download all of three.js first. Restoring here avoids a visible flash at the top.
import { setupPage } from './ui.js'

setupPage()

history.scrollRestoration = 'manual'
const savedScrollY = Number(sessionStorage.getItem('portfolioScrollY'))
if (savedScrollY && !window.location.hash) window.scrollTo({ top: savedScrollY, behavior: 'instant' })
window.addEventListener('pagehide', () => sessionStorage.setItem('portfolioScrollY', String(window.scrollY)))
