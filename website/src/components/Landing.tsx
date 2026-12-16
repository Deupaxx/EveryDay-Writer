import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { Header, Footer, ArrowLink, documentation } from './Navigation'
import { WorkflowAndFaq } from './Writing'
import { PanelCorners, FinalThread } from './Surfaces'
import { ManifestoText, Philosophy, HeadingReveal } from './ScrollText'
import Aurora from './Aurora'
import Setup from './Setup'

function Hero() {
  return <section className="lp-hero lp-panel" aria-labelledby="title">
    <img className="lp-landscape" src="/walk-1440.webp"
      srcSet="/walk-1440.webp 1440w, /walk-2172.webp 2172w" sizes="(max-width: 800px) 800px, (max-width: 1536px) 96vw, 1440px"
      alt="" fetchPriority="high" width="2172" height="724" />
    <div className="lp-hero-copy">
      <h1 id="title">Writing infrastructure for<br className="desktop-break" /> people who <em>actually write.</em></h1>
      <p>Everyday Writer connects your AI assistant to tools for shaping ideas, developing your voice, and reviewing drafts.</p>
      <div className="lp-hero-actions">
        <ArrowLink />
        <a className="lp-text-link" href="#how-it-works">See how it works <ArrowDown size={17} aria-hidden="true" /></a>
      </div>
    </div>
    <PanelCorners bottom />
  </section>
}


export default function Landing() {
  return <div className="lp">
    <a className="lp-skip" href="#main">Skip to content</a>
    <Header />
    <main id="main">
      <Hero />
      <section className="lp-manifesto" id="how-it-works">
        <div className="lp-hero-thread" aria-hidden="true"><span className="lp-thread-line" /><svg className="lp-thread-flare lp-thread-top" viewBox="0 0 64 28"><path d="M0 0 C20 0 31 0 31 28 H33 C33 0 44 0 64 0 Z" /></svg><svg className="lp-thread-flare lp-thread-bottom" viewBox="0 0 64 28"><path d="M0 0 C20 0 31 0 31 28 H33 C33 0 44 0 64 0 Z" /></svg></div>
        <span className="lp-manifesto-label">How it works</span>
        <h2><HeadingReveal>You don’t need AI to <em>write for you.</em></HeadingReveal></h2>
        <ManifestoText />
        <p>Bring those pieces to your assistant. Everyday Writer gives it a way to help you decide what belongs in the essay.</p>
      </section>
      <WorkflowAndFaq />
      <Philosophy>
        <p>Only you know why a detail stayed with you all the way home. Keep the line that sounds like you. Question the advice. Decide what the piece means.</p>
      </Philosophy>
      <Setup />
      <div className="lp-final-flow"><FinalThread /><div className="lp-closing-thread" aria-hidden="true"><svg className="lp-closing-flare" viewBox="0 0 64 28"><path d="M0 0 C20 0 31 0 31 28 H33 C33 0 44 0 64 0 Z" /></svg></div>

        <section className="lp-final lp-panel lp-shaped">
          <PanelCorners />
          <Aurora />
          <div className="lp-final-copy">
            <h2>Build a better relationship<br className="desktop-break" /> with <em>your writing.</em></h2>
            <p>Give your ideas somewhere to go.</p>
            <div className="lp-hero-actions">
              <ArrowLink light>Get started with Everyday Writer</ArrowLink>
              <a className="lp-text-link" href={documentation}>Read the documentation <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </section>
      </div>
    </main>
    <Footer />
  </div>
}
