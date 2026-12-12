import { conceptText, type ExplainerWords } from './words';

/** The same linked concept and self-check a reader reaches at the last 3D step. */
export function LessonConclusion({ words }: { words: ExplainerWords }) {
  const { before, after } = conceptText(words.concept);
  return (
    <>
      <p>
        {before}<a href={words.concept.href} className="ink-link" data-brand-control-id="control:link-focus">{words.concept.term}</a>{after}.
      </p>
      <details className="check">
        <summary className="cursor-pointer" data-brand-control-id="control:secondary-action">{words.selfCheck.q}</summary>
        <p>{words.selfCheck.a}</p>
      </details>
    </>
  );
}
