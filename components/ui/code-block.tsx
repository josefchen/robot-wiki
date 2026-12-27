import { CopyButton } from '@/components/ui/copy-button';
import { scrollRegionAttributes } from '@/lib/scroll-region.mjs';

type CodeBlockProps = {
  code: string;
  language?: string;
  /** Optional filename or label shown in the header bar. */
  title?: string;
};

/**
 * Fenced code block with a header bar (language/filename + copy control).
 * For MDX content, fenced blocks are syntax-highlighted by rehype-pretty-code
 * and styled via globals.css; this component is for hand-placed blocks. It is
 * a sample to copy, not a figure, so it stays outside the figure frame.
 */
export function CodeBlock({ code, language, title }: CodeBlockProps) {
  return (
    <div
      data-language={language}
      data-brand-surface-id="surface:flat"
      data-brand-frame-depth="1"
      data-brand-frame-interior-registered="code"
      className="my-8 overflow-hidden rounded-[var(--code-radius)] bg-surface-2"
    >
      <div
        data-brand-surface-id="surface:flat"
        className="flex items-center justify-between gap-3 px-6 pt-3 max-[359px]:flex-col max-[359px]:items-start"
      >
        <span className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs text-text-dim">
          {title ?? language ?? 'code'}
        </span>
        <CopyButton text={code} />
      </div>
      <pre
        {...scrollRegionAttributes({
          label: title ?? language ?? 'Code sample',
        })}
        className="overflow-x-auto px-6 pt-3 pb-6 font-mono text-[14px] leading-[23.1px] text-text"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
