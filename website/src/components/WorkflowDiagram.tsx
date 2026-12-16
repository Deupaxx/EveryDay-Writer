import type { RefObject } from 'react';
import {
  workflowCards,
  type WorkflowCardId,
} from './workflow-diagram-content';

/** The outer FeatureFlow owns these anchors and the single connector overlay. */
export type WorkflowDiagramRefs = {
  frame: RefObject<HTMLDivElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  hub: RefObject<HTMLDivElement | null>;
  caption: RefObject<HTMLElement | null>;
  cards: RefObject<Record<WorkflowCardId, HTMLElement | null>>;
};

export default function WorkflowDiagram({ anchors }: { anchors: WorkflowDiagramRefs }) {
  return <div className="lp-workflow-frame" ref={anchors.frame}>
    <figure className="lp-workflow-figure" aria-label="Writing tools">
      <div className="lp-workflow-stage" ref={anchors.stage}>
        <div className="lp-workflow-hub" ref={anchors.hub} role="img" aria-label="Everyday Writer">
          <svg className="lp-workflow-hub-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M 22 0 H 78 Q 84 0 84 6 Q 84 11 90 11 Q 100 11 100 14 V 86 Q 100 89 90 89 Q 84 89 84 94 Q 84 100 78 100 H 22 Q 16 100 16 94 Q 16 89 10 89 Q 0 89 0 82 V 18 Q 0 11 10 11 Q 16 11 16 6 Q 16 0 22 0 Z" /></svg>
          <img src="/quill.svg" alt="" width="112" height="112" />
        </div>
        {workflowCards.map(card => <article
          className={`lp-workflow-card lp-workflow-card--${card.id}`}
          key={card.id}
          data-workflow-card={card.id}
          ref={element => { anchors.cards.current[card.id] = element; }}
          aria-labelledby={`workflow-card-${card.id}`}
        >
          <div className="lp-workflow-card-copy"><div className="lp-workflow-card-heading">
            <h3 id={`workflow-card-${card.id}`}>{card.title}</h3>
          </div>
          </div>
          <div className="lp-workflow-art" aria-hidden="true">
            <div className="lp-workflow-crop">
              <img className="lp-workflow-art-photo" src={['outline','formats','illustration'].includes(card.id) ? '/walk-1440.webp' : '/desk.webp'} alt="" loading="lazy" />
            </div>
            <div className="lp-workflow-art-detail">{card.example.map(line => <span key={line}>{line}</span>)}</div>
          </div>
        </article>)}
      </div>
      <span className="lp-workflow-route-anchor" ref={anchors.caption} aria-hidden="true" />
    </figure>
  </div>;
}
