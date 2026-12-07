/** Each distinct passage adds one to the count for every pair of tables that prints it. */
export function rankTableOverlap(repeatedCells) {
  const pairs = new Map();
  for (const { locations } of repeatedCells) {
    const tables = new Map();
    for (const { route, index } of locations) {
      tables.set(JSON.stringify([route, index]), { route, index });
    }
    const entries = [...tables.entries()].sort(([a], [b]) => a.localeCompare(b));
    for (const [i, [a, first]] of entries.entries()) {
      for (const [b, second] of entries.slice(i + 1)) {
        const key = JSON.stringify([a, b]);
        const pair = pairs.get(key) ?? { tables: [first, second], passages: 0 };
        pair.passages++;
        pairs.set(key, pair);
      }
    }
  }
  return [...pairs.values()].sort((a, b) => b.passages - a.passages);
}
