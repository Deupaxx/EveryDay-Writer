import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import Landing from './components/Landing'
import SmoothScroll from './components/SmoothScroll'
import './index.css'

const root = document.getElementById('root')!
const page = <StrictMode><SmoothScroll><Landing /></SmoothScroll></StrictMode>
if (root.hasChildNodes()) hydrateRoot(root, page)
else createRoot(root).render(page)
