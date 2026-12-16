import type { RefObject } from 'react'
export function PanelCorners({ bottom = false, anchorRef }: { bottom?: boolean; anchorRef?: RefObject<HTMLDivElement | null> }) {
  return <div ref={anchorRef} className={`lp-corners ${bottom ? 'lp-corners-bottom' : ''}`} aria-hidden="true">
    <svg viewBox="0 0 80 80"><path d="M0 0H80C60 0 60 9 60 21V25C60 43 48 52 32 52H27C10 52 0 62 0 80Z" /></svg>
    <svg viewBox="0 0 80 80"><path d="M0 0H80C60 0 60 9 60 21V25C60 43 48 52 32 52H27C10 52 0 62 0 80Z" /></svg>
  </div>;
}

export function FinalThread() {
  return <svg className="lp-final-thread" viewBox="0 0 1200 850" preserveAspectRatio="none" aria-hidden="true"><g className="lp-wide-route"><path d="M600 0 V40 Q600 54 610 63 L780 230 Q788 238 800 238 H850 Q862 238 870 246 L1010 385 Q1020 395 1020 408 V850" fill="none" stroke="var(--paper)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /><circle cx="1020" cy="510" r="15" fill="var(--ink)" stroke="var(--paper)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /><circle cx="1020" cy="510" r="3" fill="var(--paper)" /></g>
    <path className="lp-narrow-route" d="M600 0 V58 Q600 70 635 78 L1100 228 Q1150 242 1150 265 V700 Q1150 715 1132 723 L1038 765 Q1020 773 1020 790 V850" fill="none" stroke="var(--paper)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
  </svg>;
}
