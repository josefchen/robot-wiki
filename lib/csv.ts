/** One RFC 4180 field, always quoted. */
export function csvField(raw: string): string {
  // Quoting handles punctuation but doesn't stop a spreadsheet interpreting a formula.
  const value = /^\s*[=+@-]/u.test(raw) ? "'" + raw : raw;
  return `"${value.replaceAll('"', '""')}"`;
}

/** A CSV file with a byte order mark, so spreadsheets read it as UTF-8. */
export function toCsv(rows: ReadonlyArray<readonly string[]>): string {
  return '\uFEFF' + rows.map((cells) => cells.map(csvField).join(',')).join('\r\n') + '\r\n';
}

/** A static CSV download. */
export function csvResponse(body: string): Response {
  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
