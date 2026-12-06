'use client';

import { Fragment, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useHydrated } from '@/components/ui/use-hydrated';
import { cx } from '@/lib/utils';

/**
 * CommitToReveal is the shared internal primitive behind every
 * commit-before-reveal affordance in article prose (the self-check and
 * the prediction step). It is NOT registered in mdx-components.tsx: MDX
 * authors use its named exports (SelfCheck, PredictThenReveal), never the
 * primitive itself.
 *
 * A native radio group keeps focus on the reader's choice. Only that
 * choice's explanation is announced. Its evidence links follow in the tab order.
 * The native disclosure serves the
 * complete comparison, including the best answer and sources, even
 * before hydration or when a reader skips the question.
 *
 * Stable data hooks are part of this component's API: data-self-check on
 * the self-check region, data-predict on the prediction-step region,
 * data-predict-figure on a prediction step's always-shown figure block,
 * data-reveal on the disclosure, data-reveal-hint on the hint,
 * data-takeaway on the takeaway, data-reason (value = the option it
 * explains) on each reasoning element.
 */

/** One labelled choice with the reasoning a commit reveals. */
export interface CommitOption {
  /** Stable machine id; doubles as the radio value and the data-reason key. */
  value: string;
  /** The choice the reader reads. Complete without the widget. */
  label: string;
  /**
   * What this option gets right, or what it gets wrong and which belief
   * it encodes. Never a verdict word: the reasoning is where the learning
   * is. Must read complete with JavaScript disabled.
   */
  why: ReactNode;
  /**
   * Optional citation registry id. MDX cannot embed a <Cite> chip inside
   * an attribute expression (they are ES expressions, not JSX), so the
   * component renders the chip itself: a small mono link to this
   * article's References entry (#ref-<id>), which exists on every
   * article that lists the id in its frontmatter citations. This is how
   * a correct answer stays traceable to its source.
   */
  cite?: string;
  /**
   * The chip text for `cite`: the registry's author-year label, which
   * lib/rehype-reveal-cite-labels.mjs writes in at compile time because this
   * client module does not load the citation registry. Falls back to the id.
   */
  citeLabel?: string;
  /**
   * Optional in-page anchor rendered at the end of this option's
   * reasoning, for answers whose evidence is the article's own section
   * or interactive rather than an external source. Two flat string
   * props rather than an object: MDX attribute expressions are parsed
   * by acorn without JSX, and a nested object literal trips it.
   */
  anchorHref?: string;
  anchorLabel?: string;
}

/** The evidence for one answer, shared by its feedback and the full comparison. */
function ChoiceEvidence({ option }: { option: CommitOption }) {
  return (
    <>
      {option.cite ? (
        <span data-brand-surface-id="surface:flat" className="ml-1">
          <a
            href={`#ref-${option.cite}`}
            data-brand-control-id="control:link-focus"
            className="cite-label text-[0.9em]"
          >
            {option.citeLabel ?? option.cite}
          </a>
        </span>
      ) : null}
      {option.anchorHref && option.anchorLabel ? (
        <a
          href={option.anchorHref}
          data-brand-control-id="control:link-focus"
          className="cite-label ml-1 text-[0.9em]"
        >
          {option.anchorLabel}
        </a>
      ) : null}
    </>
  );
}

function ChoiceReason({ option, answer }: { option: CommitOption; answer: string }) {
  return (
    <>
      <strong>{option.value === answer ? 'Why this fits. ' : 'What this misses. '}</strong>
      {option.why}
    </>
  );
}

/** Props shared by every commit-to-reveal surface. */
export interface CommitToRevealProps {
  /** Kicker above the prompt, sentence case, names the affordance. */
  kicker: string;
  /** The question. Rendered as the fieldset legend. */
  prompt: string;
  /** Exactly three labelled options. */
  options: CommitOption[];
  /** The value of the correct option. */
  answer: string;
  /** The author's one-sentence settlement, revealed with the reasoning. */
  takeaway: ReactNode;
  /**
   * Control over the revealed payload. SelfCheck renders its own
   * reasoning list; a prediction step passes a figure as children and
   * a hint naming its mounted configuration.
   */
  children?: ReactNode;
  /** Optional element naming the wrapped figure's configuration. */
  revealHint?: ReactNode;
  className?: string;
}

/**
 * Which author-facing surface this mount is. Selects the stable region
 * hook the MDX checks select on. Internal: the named exports set it, MDX
 * authors never pass it.
 */
type CommitRegion = 'self-check' | 'predict';

/** Internal props: the public surface plus the region selector. */
type CommitToRevealInternalProps = CommitToRevealProps & {
  region?: CommitRegion;
};

export function CommitToReveal({
  kicker,
  prompt,
  options,
  answer,
  takeaway,
  children,
  revealHint,
  className,
  region = 'self-check',
}: CommitToRevealInternalProps) {
  // useId seeds every id and the radio group name: stable across server
  // and client, unique per mount.
  const uid = useId();
  const groupName = `${uid}-choice`;
  const [chosen, setChosen] = useState<string | null>(null);
  const picked = options.find((option) => option.value === chosen);
  const hydrated = useHydrated();

  // CSS shows the selected reason before script arrives. Adopt that same
  // native choice when handing feedback over to the live region.
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);
  useLayoutEffect(() => {
    const picked = fieldsetRef.current?.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    if (picked) setChosen(picked.value);
  }, []);

  const predict = region === 'predict';

  return (
    <section
      data-self-check={predict ? undefined : ''}
      data-predict={predict ? '' : undefined}
      aria-labelledby={`${uid}-prompt`}
      data-brand-surface-id="surface:flat"
      className={cx(
        // A prediction step carries a figure, and a figure draws on the page
        // ground, so the step paints no panel of its own.
        predict
          ? 'my-6'
          : 'my-9 border border-border p-5 sm:px-6 sm:py-6',
        className,
      )}
    >
      <p className="text-sm font-medium text-text-dim">{kicker}</p>
      <fieldset ref={fieldsetRef} className="mt-3">
        <legend id={`${uid}-prompt`} className="font-display text-[16px] font-semibold leading-snug">
          {prompt}
        </legend>
        <div className="mt-4 flex flex-col gap-1">
          {options.map((option) => (
            <Fragment key={option.value}>
              <label
                data-chosen={chosen === option.value ? 'true' : undefined}
                className="flex min-h-11 cursor-pointer items-start gap-2.5 py-2 text-[16px] hover:text-text-dim has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink"
              >
                <input
                  type="radio"
                  name={groupName}
                  value={option.value}
                  checked={chosen === option.value}
                  onChange={() => setChosen(option.value)}
                  data-brand-control-id="control:selection"
                  className="mt-[5px] accent-ink"
                />
                <span>{option.label}</span>
              </label>
              {!hydrated && (
                <p
                  data-native-choice-feedback={option.value}
                  className="order-last mt-2 hidden max-w-prose text-[16px] leading-relaxed [label:has(input:checked)+&]:block"
                >
                  <ChoiceReason option={option} answer={answer} />
                </p>
              )}
            </Fragment>
          ))}
        </div>
      </fieldset>
      <div role="status" aria-atomic="true" data-choice-feedback="">
        {picked ? (
          <div className="mt-3 max-w-prose text-[16px] leading-relaxed">
            <ChoiceReason option={picked} answer={answer} />
          </div>
        ) : null}
      </div>
      {picked ? <ChoiceEvidence option={picked} /> : null}
      {/* The served disclosure opens natively before script arrives, and the
          open attribute that leaves is the reader's state, not a server/client
          difference: the client render never sets it, so it would be reported
          as a hydration mismatch on every early open. */}
      <details
        suppressHydrationWarning
        data-reveal=""
        className="mt-2 text-[15px]"
      >
        <summary
          data-brand-control-id="control:secondary-action"
          // `font-sans` is explicit rather than inherited: controls are
          // Geist wherever they mount.
          className="min-h-11 cursor-pointer py-2 font-sans font-medium text-text-dim hover:text-text"
        >
          Compare the answers
        </summary>
        <div className="max-w-prose">
          {predict ? null : (
            <>
              {revealHint ? <div data-reveal-hint="">{revealHint}</div> : null}
              {children}
            </>
          )}
          <ul className="mt-2 grid gap-2">
            {options.map((option) => (
              <li
                key={option.value}
                data-reason={option.value}
                data-correct={option.value === answer ? 'true' : undefined}
                data-selected={
                  chosen === option.value ? 'true' : undefined
                }
                className={cx(
                  'group/reason grid gap-0.5 text-text-dim',
                  'data-[correct=true]:text-text',
                )}
              >
                <span className="font-medium group-data-[correct=true]/reason:font-bold group-data-[correct=true]/reason:text-ok">
                  {chosen === option.value ? (
                    <span data-pick-marker="">Your pick. </span>
                  ) : null}
                  {option.value === answer ? 'Best answer. ' : ''}
                  {option.label}
                </span>
                <span>
                  {option.why}
                  <ChoiceEvidence option={option} />
                </span>
              </li>
            ))}
          </ul>
          <p data-takeaway="" className="mt-4 font-medium">
            {takeaway}
          </p>
        </div>
      </details>
      {predict ? (
        <div data-predict-figure="" className="mt-4">
          {revealHint ? <div data-reveal-hint="" className="text-sm text-text-dim">{revealHint}</div> : null}
          {children}
        </div>
      ) : null}
    </section>
  );
}

/**
 * The self-check: one judgement question about the article's argument.
 * Authored in MDX as the last block of the article prose. No score, no
 * counter, no streak, no celebration: one commit, one reveal.
 */
export function SelfCheck(props: Omit<CommitToRevealProps, 'kicker'>) {
  return <CommitToReveal kicker="Self-check" {...props} />;
}

/**
 * The prediction step: an optional "Guess first" question above a figure.
 * The interactive itself is passed as children, mounted at the
 * configuration that answers the prompt, with a required revealHint
 * naming that configuration and a required takeaway the figure settles;
 * a component with no thesis is unconstructible.
 *
 * The answer, comparison and figure follow the question in reading order.
 * The figure remains available whether or not the reader guesses.
 */
export function PredictThenReveal(
  props: Omit<
    CommitToRevealProps,
    'kicker' | 'children' | 'revealHint'
  > & {
    /** The figure, mounted at the configuration that answers the prompt. */
    children: ReactNode;
    /** One line naming the mounted configuration, rendered above the figure. */
    revealHint: ReactNode;
  },
) {
  return <CommitToReveal kicker="Guess first" region="predict" {...props} />;
}
