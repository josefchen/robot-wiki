/** Escape a cell so a pipe or newline cannot break the table. */
export function markdownCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

/** A GitHub-flavored Markdown table, optionally introduced by an existing caption. */
export function markdownTable(
  headers: readonly string[],
  rows: ReadonlyArray<readonly string[]>,
  caption?: string,
): string {
  const head = headers.map(markdownCell);
  const body = rows.map((row) => row.map((cell) => markdownCell(String(cell ?? ''))));
  const align = headers.map(() => '---');
  const lines = [
    `| ${head.join(' | ')} |`,
    `| ${align.join(' | ')} |`,
    ...body.map((row) => `| ${row.join(' | ')} |`),
  ];
  return caption ? [`*${caption}*`, '', ...lines].join('\n') : lines.join('\n');
}

/** Caption, then an existing takeaway, then a values table. No new sentences. */
export function figureMarkdown(parts: {
  caption?: string | null;
  description?: string | null;
  table?: string | null;
}): string {
  return [parts.caption ? `*${parts.caption}*` : null, parts.description, parts.table]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join('\n\n');
}
