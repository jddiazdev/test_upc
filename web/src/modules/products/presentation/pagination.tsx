import { messages } from "@/shared/i18n/messages";
import { Button } from "@/shared/presentation/ui/button";

interface PaginationProps {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly onPageChange: (page: number) => void;
}

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps): React.JSX.Element {
  const text = messages.products.pagination;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3" aria-label={text.pageOf(page, totalPages)}>
      <p className="text-sm text-slate-600">{text.summary(from, to, total)}</p>
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-500">{text.pageOf(page, totalPages)}</span>
        <Button variant="secondary" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          {text.previous}
        </Button>
        <Button variant="secondary" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
          {text.next}
        </Button>
      </div>
    </nav>
  );
}
