import { messages } from "../../i18n/messages";
import { buildPageItems, totalPagesFor } from "../../utils/page-items";

interface PaginationProps {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly onPageChange: (page: number) => void;
  readonly siblings?: number;
}

const CONTROL =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1";

function Chevron({ direction }: { readonly direction: "left" | "right" }): React.JSX.Element {
  return (
    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={direction === "left" ? "M12 5l-5 5 5 5" : "M8 5l5 5-5 5"} />
    </svg>
  );
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  siblings = 1,
}: PaginationProps): React.JSX.Element | null {
  if (total === 0) {
    return null;
  }
  const text = messages.pagination;
  const totalPages = totalPagesFor(total, pageSize);
  const current = Math.min(Math.max(page, 1), totalPages);
  const from = (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);
  const items = buildPageItems(current, totalPages, siblings);

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-slate-600">{text.summary(from, to, total)}</p>
      {totalPages > 1 ? (
        <nav aria-label={text.navLabel}>
          <ul className="flex flex-wrap items-center justify-center gap-1">
            <li>
              <button
                type="button"
                onClick={() => onPageChange(current - 1)}
                disabled={current <= 1}
                aria-label={text.previous}
                className={`${CONTROL} text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`}
              >
                <Chevron direction="left" />
              </button>
            </li>
            {items.map((item) =>
              item.kind === "gap" ? (
                <li key={`gap-${item.key}`} aria-hidden="true" className="px-1 text-slate-400">
                  …
                </li>
              ) : (
                <li key={item.page}>
                  <button
                    type="button"
                    onClick={() => onPageChange(item.page)}
                    aria-label={item.page === current ? text.currentPage(item.page) : text.goToPage(item.page)}
                    aria-current={item.page === current ? "page" : undefined}
                    className={
                      item.page === current
                        ? `${CONTROL} bg-brand-600 text-white shadow-sm`
                        : `${CONTROL} text-slate-600 hover:bg-slate-100`
                    }
                  >
                    {item.page}
                  </button>
                </li>
              ),
            )}
            <li>
              <button
                type="button"
                onClick={() => onPageChange(current + 1)}
                disabled={current >= totalPages}
                aria-label={text.next}
                className={`${CONTROL} text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`}
              >
                <Chevron direction="right" />
              </button>
            </li>
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
