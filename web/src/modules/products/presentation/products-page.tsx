"use client";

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
import { useDebouncedValue } from "@/shared/utils/use-debounced-value";
import { useProductList } from "../application/use-products";
import type { Product } from "../domain/product";
import { DeleteProductDialog } from "./delete-product-dialog";
import { Pagination } from "@/shared/presentation/ui/pagination";
import { ProductTable } from "./product-table";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 350;

export function ProductsPage({ token }: { readonly token: string }): React.JSX.Element {
  const { canManageProducts } = useAuth();
  const { notify } = useNotice();
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const search = useDebouncedValue(searchInput.trim(), SEARCH_DELAY_MS);
  const { state, reload } = useProductList(token, { page, pageSize: PAGE_SIZE, search });
  const text = messages.products;

  function changeSearch(value: string): void {
    setSearchInput(value);
    setPage(1);
  }

  function handleDeleted(): void {
    const wasLastOnPage = state.status === "success" && state.data.items.length === 1;
    setPendingDelete(null);
    notify("success", text.notices.deleted);
    if (wasLastOnPage && page > 1) {
      setPage(page - 1);
    } else {
      reload();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">{text.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{text.subtitle}</p>
        </div>
        {canManageProducts ? (
          <LinkButton href="/products/new">+ {text.newProduct}</LinkButton>
        ) : null}
      </div>

      <div className="relative">
        <label htmlFor="product-search" className="sr-only">
          {text.searchLabel}
        </label>
        <input
          id="product-search"
          type="search"
          value={searchInput}
          onChange={(event) => changeSearch(event.target.value)}
          placeholder={text.searchPlaceholder}
          className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm shadow-sm placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-200"
        />
      </div>

      {state.status === "loading" || state.status === "idle" ? (
        <div className="flex justify-center py-16">
          <Spinner label={text.loadingList} />
        </div>
      ) : null}

      {state.status === "error" ? (
        <Alert kind="error" title={text.listErrorTitle}>
          <p>{describeError(state.error).message}</p>
          <Button variant="secondary" className="mt-3" onClick={reload}>
            {messages.common.retry}
          </Button>
        </Alert>
      ) : null}

      {state.status === "success" && state.data.items.length === 0 ? (
        search !== "" ? (
          <EmptyState
            title={text.emptySearchTitle}
            action={
              <Button variant="secondary" onClick={() => changeSearch("")}>
                {text.clearSearch}
              </Button>
            }
          >
            {text.emptySearchBody(search)}
          </EmptyState>
        ) : (
          <EmptyState
            title={text.emptyTitle}
            action={
              canManageProducts ? (
                <LinkButton href="/products/new">+ {text.newProduct}</LinkButton>
              ) : undefined
            }
          >
            {canManageProducts ? text.emptyAdminBody : text.emptyBody}
          </EmptyState>
        )
      ) : null}

      {state.status === "success" && state.data.items.length > 0 ? (
        <>
          <ProductTable
            products={state.data.items}
            canManage={canManageProducts}
            onDelete={setPendingDelete}
          />
          <Pagination
            page={state.data.page}
            pageSize={state.data.pageSize}
            total={state.data.total}
            onPageChange={setPage}
          />
        </>
      ) : null}

      {pendingDelete ? (
        <DeleteProductDialog
          product={pendingDelete}
          onDeleted={handleDeleted}
          onCancel={() => setPendingDelete(null)}
        />
      ) : null}
    </div>
  );
}
