'use client';

import { Fold } from '@/components/ui/fold';
import { useHydrated } from '@/components/ui/use-hydrated';
import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react';
import { CiteRef } from '@/components/article/citation-records';
import { TableScroll } from '@/components/ui';
import { InstrumentFigure, InstrumentReadout } from '@/components/ui/instrument';
import { FigureStage, StageCallout } from '@/components/motion/figure-frame';
import { THESES, type Thesis } from '@/lib/competing-theses';
import { cx } from '@/lib/utils';

// Keep the evidence immediately after its trigger on every screen.
// Without scripts, the full comparison and citations remain in the method.
const SECTION_LABEL = 'font-sans text-sm font-medium text-text-dim';

/**
 * Important, because the unlayered `.prose ul` and `.prose li` rules
 * otherwise indent the stage's lists and space them like article prose.
 */
const STAGE_LIST = 'm-0! flex flex-col p-0!';
const STAGE_ITEM = 'm-0! text-sm leading-relaxed';

const TABLE_HEADER_CELL = 'px-3 py-2 text-left font-sans text-sm font-medium text-text-dim';
const TABLE_CELL = 'px-3 py-2 align-top';

/** Plain names, one-line bets and "wrong if" sentences for the main view. */
const PLAIN: Record<string, { name: string; bet: string }> = {
  'end-to-end-vla': {
    name: 'Just make it bigger',
    bet: 'A larger model trained on more examples should handle a wider range of tasks.',
  },
  'hierarchical-planner': {
    name: 'A planner directs simple skills',
    bet: 'One model breaks the goal into steps. Separate skills carry them out.',
  },
  'world-model-training': {
    name: 'Let the robot imagine first',
    bet: 'A model that predicts what happens next lets robots practice in imagination.',
  },
  'rl-finetuning': {
    name: 'Copy first, then practice',
    bet: 'Robots copy people first, then practice on the real robot until they are reliable.',
  },
  'teleop-bridge': {
    name: 'Humans steer while robots learn',
    bet: 'People remote-control robots doing real work now, and step back as the robots learn.',
  },
  'form-factor': {
    name: 'Human-shaped or built for the job',
    bet: 'A humanoid fits spaces built for people. A specialist may do the same job for less.',
  },
  'general-model-policy': {
    name: 'One general AI drives the robot',
    bet: 'An AI built for chat and code controls the robot directly, with no robot training.',
  },
};

/** The plain card name a reader sees for a thesis. */
export function plainThesisName(id: string): string {
  return PLAIN[id]?.name ?? THESES.find((thesis) => thesis.id === id)?.name ?? id;
}

function plainFor(thesis: Thesis) {
  return PLAIN[thesis.id] ?? { name: thesis.name, bet: thesis.claim };
}

function EvidenceList({ items, headingId }: { items: Thesis['evidenceFor']; headingId: string }) {
  return (
    <ul aria-labelledby={headingId} className={cx(STAGE_LIST, 'gap-2')}>
      {items.map((item) => (
        <li key={item.text} className={cx(STAGE_ITEM, 'text-text-dim')}>
          {item.text}{' '}
          {item.citationIds.map((id) => {
            const chip = <CiteRef id={id} />;
            return id === 'vjepa2-2025' || id === 'cosmos-3-2026' ? (
              <span key={id} className="block" data-thesis-source-placement="line-start">
                {chip}
              </span>
            ) : (
              <Fragment key={id}>{chip}</Fragment>
            );
          })}
        </li>
      ))}
    </ul>
  );
}

function ThesisEvidence({ thesis }: { thesis: Thesis }) {
  const evidenceId = useId();
  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <div>
        <div id={`${evidenceId}-for`} className={SECTION_LABEL}>
          Evidence for
        </div>
        <div className="mt-1">
          <EvidenceList items={thesis.evidenceFor} headingId={`${evidenceId}-for`} />
        </div>
      </div>
      <div>
        <div id={`${evidenceId}-against`} className={SECTION_LABEL}>
          Evidence against
        </div>
        <div className="mt-1">
          <EvidenceList items={thesis.evidenceAgainst} headingId={`${evidenceId}-against`} />
        </div>
      </div>
    </div>
  );
}

function ThesisDetail({ thesis }: { thesis: Thesis }) {
  const plain = plainFor(thesis);
  return (
    <div
      data-testid="thesis-detail"
      role="region"
      aria-label={`${plain.name} detail`}
      className="px-3 pt-3 pb-5 font-sans text-base"
    >
      <div className={SECTION_LABEL}>What would challenge this claim?</div>
      <div className="mt-1 max-w-[65ch] leading-relaxed text-text" data-thesis-wrong-if="">
        {thesis.falsification}
      </div>
      <ThesisEvidence thesis={thesis} />
      <div className="mt-3">
        <div className={SECTION_LABEL}>Who backs it</div>
        <ul className={cx(STAGE_LIST, 'mt-1 gap-1')}>
          {thesis.proponents.map((proponent) => (
            <li key={proponent} className={cx(STAGE_ITEM, 'text-text')}>
              {proponent}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ThesisExplorer({ className }: { className?: string }) {
  const hydrated = useHydrated();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const cardButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const captionId = useId();

  const selected = THESES.find((thesis) => thesis.id === selectedId) ?? null;


  // Collapsing a long answer above the next button moves that button.
  // Check its position after layout, before drawing the focus ring.
  useLayoutEffect(() => {
    if (!selectedId) return;
    const trigger = cardButtons.current[THESES.findIndex(thesis => thesis.id === selectedId)];
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const top = Number.parseFloat(getComputedStyle(trigger).scrollMarginTop) || 0;
    if (rect.top < top || rect.bottom > window.innerHeight) {
      trigger.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    }
  }, [selectedId]);

  function handleCardKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      next = Math.min(index + 1, THESES.length - 1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = Math.max(index - 1, 0);
    } else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = THESES.length - 1;
    else return;
    event.preventDefault();
    setSelectedId(THESES[next].id);
    cardButtons.current[next]?.focus({ preventScroll: true });
  }

  const readout = selected ? `Evidence for and against ${plainFor(selected).name}` : 'All claims closed';

  return (
    <InstrumentFigure
      figureId="thesis-explorer"
      data-testid="thesis-explorer"
      className={className}
      kicker="Competing theses"
      heading="What result would change each prediction?"
      stage={
        <FigureStage
          footer={<InstrumentReadout className="sr-only" data-testid="thesis-readout">{readout}</InstrumentReadout>}
        >
          <div className="font-sans text-base leading-normal">
            <StageCallout data-testid="thesis-wrong-if-note">
              {hydrated ? 'Select a claim to compare the evidence for and against it.' : 'Open “How this was made” to compare the evidence.'}
            </StageCallout>
            <ul
              data-testid="thesis-cards"
              aria-label="Seven competing bets"
              className="m-0! grid list-none gap-2 p-0! pt-2!"
            >
              {THESES.map((thesis, index) => {
                const plain = plainFor(thesis);
                const isSelected = thesis.id === selectedId;
                return (
                  <li
                    key={thesis.id}
                    data-testid={`thesis-card-${thesis.id}`}
                    data-selected={isSelected || undefined}
                    className="m-0! min-w-0"
                  >
                    <button
                      data-brand-control-id="control:selection"
                      ref={(el) => {
                        cardButtons.current[index] = el;
                      }}
                      type="button"
                      disabled={!hydrated}
                      aria-expanded={isSelected}
                      aria-controls={isSelected ? `${captionId}-evidence` : undefined}
                      aria-labelledby={`${captionId}-name-${thesis.id}`}
                      aria-describedby={`${captionId}-bet-${thesis.id}`}
                      onClick={() => setSelectedId(isSelected ? null : thesis.id)}
                      onKeyDown={(event) => handleCardKeyDown(event, index)}
                      className={cx(
                        'grid min-h-11 w-full scroll-mt-24 grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1 p-3 text-left focus-visible:outline-offset-[-2px]!',
                        isSelected ? 'bg-[var(--paper-deep)]' : 'hover:bg-[var(--paper-deep)]',
                      )}
                    >
                      <span
                        id={`${captionId}-name-${thesis.id}`}
                        className="font-semibold text-text">
                        {plain.name}
                      </span>
                      <span aria-hidden="true" className="text-lg leading-none">{isSelected ? '−' : '+'}</span>
                      <span id={`${captionId}-bet-${thesis.id}`} className="col-span-full text-text">
                        {plain.bet}
                      </span>
                    </button>
                    {isSelected ? (
                      <div id={`${captionId}-evidence`}>
                        <ThesisDetail thesis={thesis} />
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </FigureStage>
      }
      caption="A robot can plan with a world model and learn from demonstrations. One successful run can support several of these claims."
      method={
        <>
          <div>
            Each row lists the proponents, a measurable prediction and the evidence cited on both sides.
          </div>
          <TableScroll labelledBy={captionId} className="pt-1">
            <table className="w-full min-w-[560px] border-collapse text-left font-sans text-sm text-text">
              <caption id={captionId} className="text-left text-text-dim">
                The seven theses by their technical names, with the core claim, the named
                proponents, the short falsification signal and the full criterion.
              </caption>
              <thead>
                <tr className="border-b border-border-strong">
                  <th scope="col" className={TABLE_HEADER_CELL}>Thesis</th>
                  <th scope="col" className={TABLE_HEADER_CELL}>Proponents</th>
                  <th scope="col" className={TABLE_HEADER_CELL}>Falsified if</th>
                  <th scope="col" className={TABLE_HEADER_CELL}>Full criterion</th>
                </tr>
              </thead>
              <tbody>
                {THESES.map((thesis) => (
                  <tr
                    key={thesis.id}
                    data-testid={`thesis-row-${thesis.id}`}
                    className="border-b border-border-strong last:border-b-0"
                  >
                    <th scope="row" className={cx(TABLE_CELL, 'min-w-[170px] font-normal')}>
                      <span className="block font-medium">{thesis.name}</span>
                      <span className="block text-text-dim">{plainFor(thesis).name}</span>
                      <span className="mt-1 block text-text-dim">{thesis.claim}</span>
                      <Fold className="mt-2" summaryClassName="text-sm font-normal" label="Evidence for and against">
                        <ThesisEvidence thesis={thesis} />
                      </Fold>
                    </th>
                    <td className={cx(TABLE_CELL, 'text-text-dim')}>
                      {thesis.proponents.join('; ')}
                    </td>
                    <td className={cx(TABLE_CELL, 'min-w-[120px] text-text-dim')}>
                      {thesis.falsificationSignal}
                    </td>
                    <td className={cx(TABLE_CELL, 'min-w-[200px] text-text-dim')}>
                      {thesis.falsification}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
        </>
      }
    />
  );
}
