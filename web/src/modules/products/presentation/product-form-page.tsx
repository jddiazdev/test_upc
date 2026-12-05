"use client";

import { useAuth } from "@/modules/auth/application/auth-provider";
import { describeError } from "@/shared/i18n/error-messages";
import { messages } from "@/shared/i18n/messages";
import { Alert } from "@/shared/presentation/ui/alert";
import { Button } from "@/shared/presentation/ui/button";
import { EmptyState } from "@/shared/presentation/ui/empty-state";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import { Spinner } from "@/shared/presentation/ui/spinner";
import { ApiError } from "@/shared/http/api-error";
import { useProduct } from "../application/use-products";
import { EMPTY_PRODUCT_FORM, toFormValues } from "../domain/product-form";
import { ProductForm } from "./product-form";

function PageHeading({ title, subtitle }: { readonly title: string; readonly subtitle: string }): React.JSX.Element {
  return (
    <div>
      <LinkButton variant="ghost" href="/products" className="-ml-3 mb-2 px-3 py-1.5">
        ← {messages.products.detail.backToList}
      </LinkButton>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

function CreateProduct({ token }: { readonly token: string }): React.JSX.Element {
  const text = messages.products.form;
  return (
    <div className="space-y-6">
      <PageHeading title={text.createTitle} subtitle={text.createSubtitle} />
      <ProductForm token={token} initialValues={EMPTY_PRODUCT_FORM} productId={undefined} />
    </div>
  );
}

function EditProduct({ token, productId }: { readonly token: string; readonly productId: number }): React.JSX.Element {
  const text = messages.products.form;
  const { state, reload } = useProduct(token, productId);

  if (state.status === "loading" || state.status === "idle") {
    return (
      <div className="flex justify-center py-16">
        <Spinner label={messages.products.detail.loading} />
      </div>
    );
  }
  if (state.status === "error") {
    const notFound = state.error instanceof ApiError && state.error.status === 404;
    return notFound ? (
      <EmptyState
        title={messages.products.detail.notFoundTitle}
        action={<LinkButton href="/products">{messages.products.detail.backToList}</LinkButton>}
      >
        {messages.products.detail.notFoundBody}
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
  return (
    <div className="space-y-6">
      <PageHeading title={text.editTitle} subtitle={text.editSubtitle} />
      <ProductForm token={token} initialValues={toFormValues(state.data)} productId={productId} />
    </div>
  );
}

interface ProductFormPageProps {
  readonly token: string;
  readonly productId: number | undefined;
}

export function ProductFormPage({ token, productId }: ProductFormPageProps): React.JSX.Element {
  const { canManageProducts } = useAuth();

  if (!canManageProducts) {
    return (
      <EmptyState
        title={messages.products.form.forbiddenTitle}
        action={<LinkButton href="/products">{messages.products.detail.backToList}</LinkButton>}
      >
        {messages.products.form.forbiddenBody}
      </EmptyState>
    );
  }
  return productId === undefined ? (
    <CreateProduct token={token} />
  ) : (
    <EditProduct token={token} productId={productId} />
  );
}
