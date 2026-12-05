"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/modules/auth/application/auth-provider";
import { describeError } from "@/shared/i18n/error-messages";
import { messages } from "@/shared/i18n/messages";
import { useNotice } from "@/shared/presentation/notice-provider";
import { Alert } from "@/shared/presentation/ui/alert";
import { Button } from "@/shared/presentation/ui/button";
import { EmptyState } from "@/shared/presentation/ui/empty-state";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import { Spinner } from "@/shared/presentation/ui/spinner";
import { ApiError } from "@/shared/http/api-error";
import { formatDateTime } from "@/shared/utils/format-date";
import { useProduct } from "../application/use-products";
import { displayName } from "../domain/product";
import { DeleteProductDialog } from "./delete-product-dialog";

function Detail({ label, children }: { readonly label: string; readonly children: React.ReactNode }): React.JSX.Element {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900">{children}</dd>
    </div>
  );
}

export function ProductDetailPage({ token, productId }: { readonly token: string; readonly productId: number }): React.JSX.Element {
  const router = useRouter();
  const { canManageProducts } = useAuth();
  const { notify } = useNotice();
  const { state, reload } = useProduct(token, productId);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const text = messages.products.detail;

  if (state.status === "loading" || state.status === "idle") {
    return (
      <div className="flex justify-center py-16">
        <Spinner label={text.loading} />
      </div>
    );
  }

  if (state.status === "error") {
    const notFound = state.error instanceof ApiError && state.error.status === 404;
    return notFound ? (
      <EmptyState
        title={text.notFoundTitle}
        action={<LinkButton href="/products">{text.backToList}</LinkButton>}
      >
        {text.notFoundBody}
      </EmptyState>
    ) : (
      <Alert kind="error">
        <p>{describeError(state.error).message}</p>
        <Button variant="secondary" className="mt-3" onClick={reload}>
          {messages.common.retry}
        </Button>
      </Alert>
    );
  }

  const product = state.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <LinkButton variant="ghost" href="/products" size="sm" className="-ml-2.5 mb-2">
            ← {text.backToList}
          </LinkButton>
          <h1 className="text-2xl font-bold text-slate-900">{displayName(product)}</h1>
          <p className="mt-1 font-mono text-sm text-slate-500">{product.upcCode}</p>
        </div>
        {canManageProducts ? (
          <div className="flex gap-2">
            <LinkButton variant="secondary" href={`/products/${product.id}/edit`}>
              {messages.common.edit}
            </LinkButton>
            <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
              {messages.common.delete}
            </Button>
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">{text.sectionClassification}</h2>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label={messages.products.columns.category}>{product.categoryCode}</Detail>
            <Detail label={messages.products.columns.subCategory}>{product.subCategoryCode}</Detail>
          </dl>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">{text.sectionAudit}</h2>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label={text.dateAdded}>{formatDateTime(product.dateAdded)}</Detail>
            <Detail label={text.addedBy}>{product.addedBy}</Detail>
            <Detail label={text.updatedDate}>{formatDateTime(product.updatedDate)}</Detail>
            <Detail label={text.modifiedBy}>{product.modifiedBy}</Detail>
          </dl>
        </section>
      </div>

      {confirmingDelete ? (
        <DeleteProductDialog
          product={product}
          onCancel={() => setConfirmingDelete(false)}
          onDeleted={() => {
            notify("success", messages.products.notices.deleted);
            router.replace("/products");
          }}
        />
      ) : null}
    </div>
  );
}
