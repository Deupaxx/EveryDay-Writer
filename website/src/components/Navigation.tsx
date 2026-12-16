import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

export const repository = 'https://github.com/Deupaxx/EveryDay-Writer'
export const documentation = repository + '/blob/main/mcp/README.md'
const links = [
  ['How it works', '#how-it-works'],
  ['Features', '#features'],
  ['Documentation', documentation],
  ['GitHub', repository],
]

export function BrandMark() {
  return <a href="#main" className="lp-wordmark"><img width="38" height="38" src="/quill.svg" alt="" />Everyday Writer</a>
}

export function ArrowLink({ children = 'Get started', light = false }: { children?: ReactNode, light?: boolean }) {
  return <a className={`lp-button ${light ? 'lp-button-light' : ''}`} href="#get-started" onClick={() => {
    const guide = document.querySelector<HTMLDetailsElement>("#get-started")
    if (guide) guide.open = true
  }}>
    <span className="lp-button-label">{children}</span>
    <span className="lp-button-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
  </a>
}

function Links() {
  return links.map(([label, href]) => <a key={href} href={href}>{label}
    {href === repository && <ArrowUpRight size={15} aria-hidden="true" />}</a>)
}

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 80)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    const close = () => setOpen(false)
    const desktop = matchMedia('(min-width: 901px)')
    desktop.addEventListener('change', close)
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [open])

  return <header ref={header} className={`lp-header ${scrolled ? 'is-compact' : ''} ${open ? 'is-open' : ''}`}
    onClick={event => { if ((event.target as Element).closest('a')) setOpen(false) }}>
    <nav className="lp-nav" aria-label="Main">
      <BrandMark />
      <div className="lp-nav-links"><Links /></div>
      <ArrowLink />
      <button ref={toggle} className="lp-menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open} aria-controls="landing-mobile-menu" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <div hidden={!open} className="lp-mobile-menu" id="landing-mobile-menu"><Links /><ArrowLink /></div>
    </nav>
  </header>
}

export function Footer() {
  return <footer className="lp-footer lp-panel lp-home-footer">
    <svg className="lp-footer-edge" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90 V78 Q0 56 22 56 H42 Q65 56 65 33 V22 Q65 0 87 0 H1113 Q1135 0 1135 22 V33 Q1135 56 1158 56 H1178 Q1200 56 1200 78 V90 Z" /><path d="M994 0 C1014 0 1019 -8 1019 -28 H1021 C1021 -8 1026 0 1046 0 Z" /></svg>
    <nav aria-label="Footer" className="lp-footer-links"><Links /></nav>
    <div className="lp-footer-bottom"><span>© {new Date().getFullYear()} Everyday Writer</span><a href="#main">Back to top ↑</a></div>
    <BrandMark />
    <div className="lp-footer-art" aria-hidden="true">
      <img src="/grid-shaper-46x46.svg" width="4670" height="4670" loading="lazy" alt="" />
    </div>
  </footer>
}
