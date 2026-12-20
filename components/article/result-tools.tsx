import { experimentAnswers } from '@/data/experiment-answers';
import { ENABLE_ANALYTICS, SITE_URL } from '@/lib/site';
import { CopyResult } from './copy-result';
import { TorqueCalculator } from '@/components/interactive/torque-calculator';

const events = {
  jepa: 'JEPA result copied',
  insulation: 'Knowledge insulation result copied',
  torque: 'Arm torque calculation copied',
} as const;

/** Send only the selected passage to the client. The paper link also works without JS. */
export function ResultTools({ topic }: { topic: keyof typeof experimentAnswers }) {
  const { source, href, answerExcerpt } = experimentAnswers[topic];
  const goals = topic === 'jepa' ? 'https://arxiv.org/html/2506.09985v1#A2.F14' : null;
  const drawer = topic === 'insulation' ? 'https://arxiv.org/html/2505.23705v1#A1.SS2.SSS1' : null;
  const paper = <a className="ink-link" href={source.url} data-brand-control-id="control:link-focus">{source.label}</a>;
  if (topic === 'cheetah') return <p>{paper}</p>;
  const copy = {
    sources: [
      `${source.label} — ${source.url}`,
      ...(goals ? [`Goal photos, Figure 14 — ${goals}`] : []),
      ...(drawer ? [`Drawer task, Appendix A.2.1 — ${drawer}`] : []),
      `Robot Wiki — ${SITE_URL}${href}`,
    ].join('\n'),
    event: ENABLE_ANALYTICS ? events[topic] : undefined,
  };
  if (topic === 'torque') return <TorqueCalculator {...copy}>{paper}</TorqueCalculator>;
  return (
    <div data-pagefind-ignore className="not-prose my-5 flex flex-wrap items-center gap-x-6 gap-y-1 font-sans text-base">
      {paper}
      {goals && <a className="ink-link" href={goals} data-brand-control-id="control:link-focus">Goal photos, Figure 14</a>}
      {drawer && <a className="ink-link" href={drawer} data-brand-control-id="control:link-focus">Drawer task, Appendix A.2.1</a>}
      <CopyResult {...copy} result={answerExcerpt} />
    </div>
  );
}
