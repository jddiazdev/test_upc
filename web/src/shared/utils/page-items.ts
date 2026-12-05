export type PageItem =
  | { readonly kind: "page"; readonly page: number }
  | { readonly kind: "gap"; readonly key: "before" | "after" };

export function totalPagesFor(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

function pageRange(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

export function buildPageItems(
  currentPage: number,
  totalPages: number,
  siblings: number = 1,
): PageItem[] {
  const slots = siblings * 2 + 5;
  if (totalPages <= slots) {
    return pageRange(1, totalPages).map((page) => ({ kind: "page", page }));
  }

  const windowStart = Math.max(currentPage - siblings, 2);
  const windowEnd = Math.min(currentPage + siblings, totalPages - 1);
  const showGapBefore = windowStart > 3;
  const showGapAfter = windowEnd < totalPages - 2;
  const edgeSpan = siblings * 2 + 3;

  if (!showGapBefore && showGapAfter) {
    return [
      ...pageRange(1, edgeSpan).map((page): PageItem => ({ kind: "page", page })),
      { kind: "gap", key: "after" },
      { kind: "page", page: totalPages },
    ];
  }
  if (showGapBefore && !showGapAfter) {
    return [
      { kind: "page", page: 1 },
      { kind: "gap", key: "before" },
      ...pageRange(totalPages - edgeSpan + 1, totalPages).map(
        (page): PageItem => ({ kind: "page", page }),
      ),
    ];
  }
  return [
    { kind: "page", page: 1 },
    { kind: "gap", key: "before" },
    ...pageRange(windowStart, windowEnd).map((page): PageItem => ({ kind: "page", page })),
    { kind: "gap", key: "after" },
    { kind: "page", page: totalPages },
  ];
}
