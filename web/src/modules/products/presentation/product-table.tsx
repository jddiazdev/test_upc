import { messages } from "@/shared/i18n/messages";
import { formatDateParts } from "@/shared/utils/format-date";
import { Button } from "@/shared/presentation/ui/button";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import { displayName, type Product } from "../domain/product";

interface ProductTableProps {
  readonly products: readonly Product[];
  readonly canManage: boolean;
  readonly onDelete: (product: Product) => void;
}

const HEADER_CLASS =
  "whitespace-nowrap px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500";

function DateCell({ isoUtc }: { readonly isoUtc: string }): React.JSX.Element {
  const { date, time } = formatDateParts(isoUtc);
  return (
    <td className="whitespace-nowrap px-3 py-2.5">
      <p className="text-sm text-slate-700">{date}</p>
      <p className="text-xs text-slate-400">{time}</p>
    </td>
  );
}

export function ProductTable({ products, canManage, onDelete }: ProductTableProps): React.JSX.Element {
  const columns = messages.products.columns;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[56rem] divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className={HEADER_CLASS}>{columns.description}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.upcCode}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.category}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.subCategory}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.dateAdded}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.updatedDate}</th>
            <th scope="col" className={`${HEADER_CLASS} sticky right-0 bg-slate-50 text-right`}>
              <span className="sr-only">{columns.actions}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50/70">
              <td className="w-full min-w-[13rem] px-3 py-2.5 text-sm font-medium text-slate-900">
                {displayName(product)}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[13px] text-slate-600">
                {product.upcCode}
              </td>
              <td className="px-3 py-2.5">
                <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                  {product.categoryCode}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-sm text-slate-600">
                {product.subCategoryCode}
              </td>
              <DateCell isoUtc={product.dateAdded} />
              <DateCell isoUtc={product.updatedDate} />
              <td className="sticky right-0 bg-white px-3 py-2.5 shadow-[-10px_0_8px_-8px_rgba(15,23,42,0.08)]">
                <div className="flex justify-end gap-1">
                  <LinkButton variant="ghost" size="sm" href={`/products/${product.id}`}>
                    {messages.common.view}
                  </LinkButton>
                  {canManage ? (
                    <>
                      <LinkButton variant="ghost" size="sm" href={`/products/${product.id}/edit`}>
                        {messages.common.edit}
                      </LinkButton>
                      <Button variant="danger-ghost" size="sm" onClick={() => onDelete(product)}>
                        {messages.common.delete}
                      </Button>
                    </>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
