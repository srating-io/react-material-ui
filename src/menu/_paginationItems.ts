/**
 * The pages to show, with null for a gap. The length stays the same on every page, so the arrows do
 * not move under the pointer.
 */
export const getPaginationItems = (page: number, count: number, siblings: number): (number | null)[] => {
  const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

  // first, gap, siblings, page, siblings, gap, last
  const slots = siblings * 2 + 5;
  if (count <= slots) {
    return range(1, count);
  }

  const edge = slots - 2;
  if (page <= edge - siblings) {
    return [...range(1, edge), null, count];
  }
  if (page > count - (edge - siblings)) {
    return [1, null, ...range(count - edge + 1, count)];
  }
  return [1, null, ...range(page - siblings, page + siblings), null, count];
};
