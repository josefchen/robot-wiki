import { IntentLink } from '@/components/ui/intent-link';
import { AUTHOR_BIO_PATH, AUTHOR_NAME } from '@/lib/identity';

/** A sentence of lib/identity.ts that names the author, the name linked to the author's bio. */
export function SiteStatement({ text }: { text: string }) {
  const [before, after] = text.split(AUTHOR_NAME);
  return (
    <>
      {before}
      <IntentLink href={AUTHOR_BIO_PATH} data-brand-control-id="control:link-focus" className="ink-link">
        {AUTHOR_NAME}
      </IntentLink>
      {after}
    </>
  );
}
