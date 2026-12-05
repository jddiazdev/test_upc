"use client";

import { messages } from "@/shared/i18n/messages";
import { EmptyState } from "@/shared/presentation/ui/empty-state";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import { ProductDetailPage } from "./product-detail-page";
import { ProductFormPage } from "./product-form-page";
import { ProductsPage } from "./products-page";

export type ProductsView =
  | { readonly kind: "list" }
  | { readonly kind: "create" }
  | { readonly kind: "detail"; readonly rawId: string }
  | { readonly kind: "edit"; readonly rawId: string };

function parseProductId(rawId: string): number | null {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function ProductsScreen({ view }: { readonly view: ProductsView }): React.JSX.Element {
  switch (view.kind) {
    case "list":
      return <ProductsPage />;
    case "create":
      return <ProductFormPage productId={undefined} />;
    case "detail":
    case "edit": {
      const productId = parseProductId(view.rawId);
      if (productId === null) {
        return (
          <EmptyState
            title={messages.products.detail.notFoundTitle}
            action={<LinkButton href="/products">{messages.products.detail.backToList}</LinkButton>}
          >
            {messages.products.detail.notFoundBody}
          </EmptyState>
        );
      }
      return view.kind === "detail" ? (
        <ProductDetailPage productId={productId} />
      ) : (
        <ProductFormPage productId={productId} />
      );
    }
  }
}
