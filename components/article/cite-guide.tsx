import type { ModuleRegistryEntry } from '@/data/modules';
import { CodeBlock } from '@/components/ui/code-block';
import { Fold } from '@/components/ui/fold';
import { guideBibtex, guideCitationText } from '@/lib/guide-citation';

/** How to cite the guide itself, folded under the sources it cites. */
export function CiteGuide({
  entry,
  updated,
}: {
  entry: Pick<ModuleRegistryEntry, 'domain' | 'slug' | 'title'>;
  updated: string;
}) {
  return (
    <Fold label="Cite this guide" className="mt-8 print:hidden" data-cite-guide="" data-pagefind-ignore="">
      <p className="mt-2 max-w-prose font-sans text-base leading-relaxed text-text [overflow-wrap:anywhere]">
        {guideCitationText({ entry, updated })}
      </p>
      <CodeBlock title="BibTeX" code={guideBibtex({ entry, updated })} />
    </Fold>
  );
}
