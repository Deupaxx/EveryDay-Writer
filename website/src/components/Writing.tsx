import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { TabbiedPattern } from 'tabbied/react'
import radius from 'tabbied/patterns/radius'
import blossom from 'tabbied/patterns/blossom'
import veil from 'tabbied/patterns/veil'
import { HeadingReveal } from './ScrollText'
import { PanelCorners } from './Surfaces'
import WorkflowDiagram from './WorkflowDiagram'
import { workflowCards, type WorkflowCardId } from './workflow-diagram-content'
import useWorkflowConnections from './useWorkflowConnections'
import { ribbonPath } from './workflow-diagram-geometry'

const ink = '#1f201b', paper = '#faf8f2', clay = '#af4018', sun = '#ff8045', sand = '#d8cfbb', grey = '#55554c'
const features = [
  {
    number: '01', highlight: 'Take', title: 'a walk', pattern: radius, seed: 'writer-walk',
    palette: [paper, ink, sun, sand, paper, clay],
    description: '“Why do I remember the walk home from school more clearly than the classroom?” Say it aloud using an assistant with dictation. Ask for an outline that separates the observation from the question.'
  },
  {
    number: '02', highlight: 'Keep', title: 'your notes', pattern: veil, seed: 'writer-notes',
    palette: [ink, clay, paper, grey, sand, sun],
    description: 'Save the original transcript in your notebook. Ask your assistant for research leads on memory and place. Keep those in a separate note, by hand or through a connected notes app.'
  },
  {
    number: '03', highlight: 'Write', title: 'the essay', pattern: blossom, seed: 'writer-desk',
    palette: [paper, ink, sand, sun, clay, paper],
    description: 'Back at your desk, pick one idea, check the suggested sources and write the essay. Ask for an audit. Where does the argument drift away from the walk? Revise the passages you choose.'
  }
]

type FeatureStoryRefs = {
  storiesRef: RefObject<HTMLElement | null>;
  introRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  firstPatternRef: RefObject<HTMLDivElement | null>;
  firstCopyRef: RefObject<HTMLDivElement | null>;
};

function FeatureStories({ storiesRef, introRef, trackRef, firstPatternRef, firstCopyRef }: FeatureStoryRefs) {
  return <section ref={storiesRef} className="lp-stories lp-stories--workflow-entry lp-panel lp-shaped">
    <div ref={introRef} className="lp-story-intro"><h2><HeadingReveal>A walk becomes<br /><em>an essay.</em></HeadingReveal></h2><p>Dictation, web research and saving notes depend on your assistant and the apps you connect. You can also move the text yourself.</p><img className="lp-accent-room" src="/linked.svg" alt="" loading="lazy" /></div>
    <div ref={trackRef} className="lp-feature-track">{features.map(({ number, highlight, title, description, pattern, seed, palette }, index) => <article className="lp-feature-row" key={number}>
      <div className="lp-pattern-node" aria-hidden="true"><div ref={index === 0 ? firstPatternRef : undefined} className="lp-pattern-frame"><div className="lp-pattern-motion"><TabbiedPattern pattern={pattern} seed={seed} palette={palette} fit="cover" options={{ grid: '4x6' }} /></div></div>{index < features.length - 1 && <svg className="lp-node-link" viewBox="0 0 64 100" preserveAspectRatio="none"><path d="M0 0 C20 0 31 0 31 28 V72 C31 100 20 100 0 100 H64 C44 100 33 100 33 72 V28 C33 0 44 0 64 0 Z" /></svg>}</div>
      <div ref={index === 0 ? firstCopyRef : undefined} className="lp-feature-copy"><h3><mark>{highlight}</mark> {title}</h3><p>{description}</p></div>
    </article>)}</div>
    <div className="lp-story-image"><img src="/desk.webp" alt="A typewriter and open notebook at a desk overlooking the lake." width="1800" height="600" loading="lazy" /></div><PanelCorners bottom />
  </section>;
}

function FeatureFlow({ storiesAnchor }: { storiesAnchor: RefObject<HTMLElement | null> }) {
  // These visible surfaces are the complete anchor set for the shared overlay.
  const container = useRef<HTMLDivElement>(null);
  const overview = useRef<HTMLElement>(null);
  const overviewHeading = useRef<HTMLDivElement>(null);
  const overviewCorners = useRef<HTMLDivElement>(null);
  const diagramFrame = useRef<HTMLDivElement>(null);
  const diagramStage = useRef<HTMLDivElement>(null);
  const hub = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLElement>(null);
  const cards = useRef<Record<WorkflowCardId, HTMLElement | null>>({
    outline: null, audit: null, voice: null,
    formats: null, length: null, illustration: null,
  });
  const stories = storiesAnchor;
  const storyIntro = useRef<HTMLDivElement>(null);
  const featureTrack = useRef<HTMLDivElement>(null);
  const firstPattern = useRef<HTMLDivElement>(null);
  const firstFeatureCopy = useRef<HTMLDivElement>(null);
  const connections = useWorkflowConnections({
    host: container, overview, overviewHeading, overviewCorners,
    frame: diagramFrame, stage: diagramStage, hub, caption, cards,
    stories, storyIntro, featureTrack, firstFeatureCopy, target: firstPattern,
  });

  return <div className="lp-feature-flow lp-workflow-flow" ref={container}
    data-workflow-connections={connections ? connections.valid ? 'ready' : 'invalid' : 'pending'}
    data-workflow-errors={connections?.diagnostics.length ? connections.diagnostics.map(item => `${item.routeId}:${item.code}`).join(' ') : undefined}>
    {connections?.valid && <svg className="lp-workflow-connections"
      width={connections.width} height={connections.height}
      viewBox={`0 0 ${connections.width} ${connections.height}`}
      preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {connections.paths.map(path => <path key={path.id} data-workflow-route={path.id} d={path.d} />)}
    </svg>}
    <section ref={overview} className="lp-overview lp-workflow-overview lp-panel lp-shaped" id="features">
      <PanelCorners />
      <div className="lp-overview-heading" ref={overviewHeading}>
        <div><h2><HeadingReveal>At the <em>writing desk.</em></HeadingReveal></h2></div>
        <p>The Model Context Protocol (MCP) lets an AI assistant use tools on your computer. Everyday Writer is a free, local MCP server that gives a compatible assistant writing workflows and reference material.</p>
      </div>
      <WorkflowDiagram anchors={{ frame: diagramFrame, stage: diagramStage, hub, caption, cards }} />
      <PanelCorners bottom anchorRef={overviewCorners} />
    </section>
    <FeatureStories storiesRef={stories} introRef={storyIntro} trackRef={featureTrack} firstPatternRef={firstPattern} firstCopyRef={firstFeatureCopy} />
  </div>;
}

export function WorkflowAndFaq() {
  const host = useRef<HTMLDivElement>(null);
  const stories = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [route, setRoute] = useState<string | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  useLayoutEffect(() => {
    const root = host.current, from = stories.current, to = panel.current;
    if (!root || !from || !to) return;
    let frame = 0, live = true;
    const measure = () => {
      const h = root.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - h.left, y1 = a.bottom - h.top;
      const x2 = b.left + b.width / 2 - h.left, y2 = b.top - h.top;
      const mobile = matchMedia('(max-width: 700px)').matches;
      const lane = a.right - h.left - 12;
      const points = mobile
        ? [{ x: x1, y: y1 }, { x: x1, y: y1 + 42 }, { x: lane, y: y1 + 42 }, { x: lane, y: y2 - 42 }, { x: x2, y: y2 - 42 }, { x: x2, y: y2 }]
        : Math.abs(x2 - x1) < 4
          ? [{ x: x1, y: y1 }, { x: x2, y: y2 }]
          : [{ x: x1, y: y1 }, { x: x1, y: y1 + 55 }, { x: x2, y: y1 + 55 }, { x: x2, y: y2 }];
      try {
        const d = ribbonPath('faq-entrance', points, { startFlare: { depth: 24, halfWidth: 24 }, endFlare: { depth: 24, halfWidth: 24 }, radius: 14 }).d;
        setRoute(previous => previous === d ? previous : d);
      } catch { setRoute(null); }
    };
    const schedule = () => { if (!live) return; cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    [root, from, to].forEach(element => observer.observe(element));
    window.addEventListener('resize', schedule);
    document.fonts?.ready.then(schedule);
    measure();
    return () => { live = false; observer.disconnect(); window.removeEventListener('resize', schedule); cancelAnimationFrame(frame); };
  }, []);
  return <div className="lp-faq-flow" ref={host}>
    {route && <svg className="lp-faq-connector" width="1" height="1" viewBox="0 0 1 1" aria-hidden="true" focusable="false"><path d={route} /></svg>}
    <FeatureFlow storiesAnchor={stories} />
    <section className="lp-faq" aria-labelledby="faq-title">
      <div className="lp-faq-intro"><h2 id="faq-title"><HeadingReveal>A few things<br />worth knowing.</HeadingReveal></h2><p>Bring a question or a passage to your AI assistant. Choose what to take back to your draft.</p></div>
      <div className="lp-faq-list" ref={panel}>
        {workflowCards.map(({question, body: answer}, index) => {
          const expanded = open.includes(index);
          return <div className="lp-faq-item" key={question}>
            <h3><button type="button" className="lp-faq-question" aria-expanded={expanded} aria-controls={`faq-answer-${index}`} onClick={() => setOpen(current => current.includes(index) ? current.filter(item => item !== index) : [...current, index])}><span>{question}</span><span className="lp-faq-icon" aria-hidden="true">{expanded ? '−' : '+'}</span></button></h3>
            <div id={`faq-answer-${index}`} className={`lp-faq-answer ${expanded ? 'is-open' : ''}`} aria-hidden={!expanded}><div><p>{answer}</p></div></div>
          </div>;
        })}
      </div>
    </section>
  </div>;
}
