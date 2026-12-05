"use client";

import { useRef, useState, type DragEvent } from "react";
import { useAuth } from "@/modules/auth/application/auth-provider";
import { describeError } from "@/shared/i18n/error-messages";
import { messages } from "@/shared/i18n/messages";
import { Alert } from "@/shared/presentation/ui/alert";
import { Button } from "@/shared/presentation/ui/button";
import { EmptyState } from "@/shared/presentation/ui/empty-state";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import { validateCsvFile } from "../domain/csv-file";
import type { ImportReport } from "../domain/import-report";
import * as importApi from "../infrastructure/import-api";
import { ImportResult } from "./import-result";

interface FailureDetails {
  readonly message: string;
  readonly reference: string | undefined;
}

export function ImportPage(): React.JSX.Element {
  const { canManageProducts } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<FailureDetails | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);
  const text = messages.import;

  if (!canManageProducts) {
    return (
      <EmptyState
        title={text.forbiddenTitle}
        action={<LinkButton href="/products">{messages.products.detail.backToList}</LinkButton>}
      >
        {text.forbiddenBody}
      </EmptyState>
    );
  }

  function pickFile(candidate: File | undefined): void {
    setFailure(null);
    if (!candidate) {
      return;
    }
    const problem = validateCsvFile(candidate);
    if (problem) {
      setFile(null);
      setFileError(text.fileErrors[problem]);
      return;
    }
    setFileError(null);
    setFile(candidate);
  }

  function clearFile(): void {
    setFile(null);
    setFileError(null);
    setFailure(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    setDragging(false);
    pickFile(event.dataTransfer.files[0]);
  }

  async function submit(): Promise<void> {
    if (!file) {
      setFileError(text.fileErrors.required);
      return;
    }
    setSubmitting(true);
    setFailure(null);
    let content: string;
    try {
      content = await file.text();
    } catch {
      setFileError(text.fileErrors.unreadable);
      setSubmitting(false);
      return;
    }
    try {
      setReport(await importApi.importCsv(content));
    } catch (error: unknown) {
      setFailure(describeError(error));
    } finally {
      setSubmitting(false);
    }
  }

  function importAnother(): void {
    setReport(null);
    clearFile();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">{text.title}</h1>
        <p className="mt-1 text-sm text-slate-500">{text.subtitle}</p>
      </div>

      {report ? (
        <ImportResult report={report} onImportAnother={importAnother} />
      ) : (
        <>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">{text.rulesTitle}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-600">
              {text.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </section>

          {failure ? (
            <Alert kind="error" title={text.errorTitle}>
              <p>{failure.message}</p>
              {failure.reference ? (
                <p className="mt-1 font-mono text-xs">
                  {messages.errors.referenceLabel} {failure.reference}
                </p>
              ) : null}
            </Alert>
          ) : null}

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
              dragging
                ? "border-brand-500 bg-brand-50"
                : fileError
                  ? "border-rose-300 bg-rose-50/40"
                  : "border-slate-300 bg-white"
            }`}
          >
            <input
              ref={inputRef}
              id="csv-file"
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              disabled={submitting}
              onChange={(event) => pickFile(event.target.files?.[0])}
            />
            {file ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-900">
                  {text.fileSummary(file.name, Math.max(1, Math.round(file.size / 1024)))}
                </p>
                <div className="flex justify-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={submitting}>
                    {text.changeFile}
                  </Button>
                  <Button variant="danger-ghost" size="sm" onClick={clearFile} disabled={submitting}>
                    {text.removeFile}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-700">{text.dropTitle}</p>
                <p className="text-xs text-slate-400">{text.dropOr}</p>
                <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={submitting}>
                  {text.chooseFile}
                </Button>
              </div>
            )}
            {fileError ? (
              <p role="alert" className="mt-3 text-sm text-rose-600">
                {fileError}
              </p>
            ) : null}
          </div>

          <div className="flex justify-end gap-3">
            <LinkButton variant="secondary" href="/products">
              {messages.common.cancel}
            </LinkButton>
            <Button onClick={() => void submit()} loading={submitting} loadingLabel={text.submitting}>
              {text.submit}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
