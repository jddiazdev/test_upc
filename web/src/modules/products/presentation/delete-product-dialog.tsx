"use client";

import { useState } from "react";
import { describeError } from "@/shared/i18n/error-messages";
import { messages } from "@/shared/i18n/messages";
import { ConfirmDialog } from "@/shared/presentation/ui/confirm-dialog";
import { displayName, type Product } from "../domain/product";
import * as productsApi from "../infrastructure/products-api";

interface DeleteProductDialogProps {
  readonly product: Product;
  readonly onDeleted: () => void;
  readonly onCancel: () => void;
}

export function DeleteProductDialog({
  product,
  onDeleted,
  onCancel,
}: DeleteProductDialogProps): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const dialog = messages.products.deleteDialog;

  async function confirm(): Promise<void> {
    setBusy(true);
    setErrorMessage(null);
    try {
      await productsApi.deleteProduct(product.id);
      onDeleted();
    } catch (error: unknown) {
      setErrorMessage(describeError(error).message);
      setBusy(false);
    }
  }

  return (
    <ConfirmDialog
      title={dialog.title}
      body={dialog.body(displayName(product))}
      confirmLabel={dialog.confirm}
      cancelLabel={dialog.cancel}
      busyLabel={messages.common.deleting}
      busy={busy}
      errorTitle={dialog.errorTitle}
      errorMessage={errorMessage}
      onConfirm={() => void confirm()}
      onCancel={onCancel}
    />
  );
}
