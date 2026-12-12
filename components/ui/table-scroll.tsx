'use client';

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { scrollRegionAttributes } from '@/lib/scroll-region.mjs';
import { cx } from '@/lib/utils';

type ScrollRegionProps = Omit<ComponentPropsWithoutRef<'div'>, 'tabIndex' | 'role'> & {
  /**
   * The id of an element whose text already names the content, such as a
   * table's own `<caption>` or a code sample's title bar. The region
   * borrows that text rather than repeating it, so a reader who reaches the
   * scroll container and a reader who reaches the content hear the same
   * sentence.
   */
  labelledBy?: string;
  /** A name for content that has no visible label of its own. */
  label?: string;
};

/** Give keyboard readers a named scroll container when content exceeds the column. */
export function ScrollRegion({
  labelledBy,
  label,
  className,
  children,
  ...props
}: ScrollRegionProps) {
  const nameId = labelledBy ?? props['aria-labelledby'];
  const attributes = nameId
    ? scrollRegionAttributes({ labelledBy: nameId })
    : scrollRegionAttributes({ label: label ?? props['aria-label'] ?? '' });
  const region = useRef<HTMLDivElement>(null);

  // The server leaves the tab stop available for script-free scrolling.
  // The table can change width independently when a reader changes columns.
  useLayoutEffect(() => {
    const box = region.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const updateTabStop = () => {
      if (box.clientWidth > 0) {
        const canScroll = box.scrollWidth > box.clientWidth || box.scrollHeight > box.clientHeight;
        box.tabIndex = canScroll ? 0 : -1;
      }
    };
    updateTabStop();
    const observer = new ResizeObserver(updateTabStop);
    observer.observe(box);
    for (const child of box.children) observer.observe(child);
    return () => observer.disconnect();
  }, [children]);

  return (
    <div {...props} {...attributes} ref={region} className={cx('overflow-x-auto', className)}>
      {children}
    </div>
  );
}

/**
 * The scroll container a dense table sits in, named by its own caption.
 * Kept as its own export so a table cannot be authored without the caption
 * id the region borrows.
 */
export function TableScroll({
  labelledBy,
  className,
  children,
}: ScrollRegionProps & { labelledBy: string }) {
  return (
    <ScrollRegion labelledBy={labelledBy} className={className}>
      {children}
    </ScrollRegion>
  );
}
