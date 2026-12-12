export function comparisonCell(row: HTMLElement, field: string): HTMLTableCellElement {
  const cell = row.querySelector<HTMLTableCellElement>(`td[data-table-column="${field}"]`);
  if (!cell) throw new Error(`Missing comparison field ${field} in row "${row.textContent}"`);
  return cell;
}
