import { messages } from "@/shared/i18n/messages";
import { formatDateTime } from "@/shared/utils/format-date";
import { Button } from "@/shared/presentation/ui/button";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import { displayName, type Product } from "../domain/product";

interface ProductTableProps {
  readonly products: readonly Product[];
  readonly canManage: boolean;
  readonly onDelete: (product: Product) => void;
}

const HEADER_CLASS =
  "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500";

export function ProductTable({ products, canManage, onDelete }: ProductTableProps): React.JSX.Element {
  const columns = messages.products.columns;

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className={HEADER_CLASS}>{columns.description}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.upcCode}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.category}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.subCategory}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.dateAdded}</th>
            <th scope="col" className={HEADER_CLASS}>{columns.updatedDate}</th>
            <th scope="col" className={`${HEADER_CLASS} text-right`}>{columns.actions}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50/70">
              <td className="px-4 py-3 text-sm font-medium text-slate-900">{displayName(product)}</td>
              <td className="px-4 py-3 font-mono text-sm text-slate-600">{product.upcCode}</td>
              <td className="px-4 py-3 text-sm">
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  {product.categoryCode}
                </span>
              </td>
              <td className="px-4 py-3 text-sm text-slate-600">{product.subCategoryCode}</td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{formatDateTime(product.dateAdded)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">{formatDateTime(product.updatedDate)}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <LinkButton variant="ghost" href={`/products/${product.id}`} className="px-3 py-1.5">
                    {messages.common.view}
                  </LinkButton>
                  {canManage ? (
                    <>
                      <LinkButton variant="secondary" href={`/products/${product.id}/edit`} className="px-3 py-1.5">
                        {messages.common.edit}
                      </LinkButton>
                      <Button variant="danger" className="px-3 py-1.5" onClick={() => onDelete(product)}>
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
