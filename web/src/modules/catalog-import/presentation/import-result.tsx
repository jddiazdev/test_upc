import { messages } from "@/shared/i18n/messages";
import { Alert } from "@/shared/presentation/ui/alert";
import { Button } from "@/shared/presentation/ui/button";
import { LinkButton } from "@/shared/presentation/ui/link-button";
import {
  describeRejectionReason,
  type ImportReport,
} from "../domain/import-report";

interface StatProps {
  readonly label: string;
  readonly value: number;
  readonly tone: "neutral" | "good" | "warn";
}

const STAT_TONE: Record<StatProps["tone"], string> = {
  neutral: "text-slate-900",
  good: "text-brand-700",
  warn: "text-amber-700",
};

function Stat({ label, value, tone }: StatProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${STAT_TONE[tone]}`}>{value}</p>
    </div>
  );
}

export function ImportResult({
  report,
  onImportAnother,
}: {
  readonly report: ImportReport;
  readonly onImportAnother: () => void;
}): React.JSX.Element {
  const text = messages.import.result;
  const { summary } = report;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{text.title}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {text.subtitle(report.acceptedRows, report.totalRecords)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label={text.read} value={report.totalRecords} tone="neutral" />
        <Stat label={text.inserted} value={summary.productsInserted} tone="good" />
        <Stat label={text.updated} value={summary.productsUpdated} tone="good" />
        <Stat label={text.unchanged} value={summary.productsUnchanged} tone="neutral" />
        <Stat
          label={text.rejected}
          value={report.rejected.length}
          tone={report.rejected.length > 0 ? "warn" : "neutral"}
        />
      </div>

      <div className="space-y-1 text-sm text-slate-600">
        {summary.categoriesCreated + summary.subcategoriesCreated > 0 ? (
          <p>{text.createdStructure(summary.categoriesCreated, summary.subcategoriesCreated)}</p>
        ) : null}
        {report.duplicatesResolved > 0 ? <p>{text.duplicates(report.duplicatesResolved)}</p> : null}
        <p>
          {text.catalogNow(summary.totalCategories, summary.totalSubcategories, summary.totalProducts)}
        </p>
      </div>

      {report.rejected.length === 0 ? (
        <Alert kind="success">{text.noRejected}</Alert>
      ) : (
        <section className="space-y-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{text.rejectedTitle}</h3>
            <p className="text-sm text-slate-500">{text.rejectedHint}</p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[32rem] divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {[text.columns.line, text.columns.reason, text.columns.detail].map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="px-3 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.rejected.map((row) => (
                  <tr key={`${row.line}-${row.reason}`}>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-sm text-slate-700">
                      {row.line}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                        {describeRejectionReason(row.reason)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-sm text-slate-600">{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <LinkButton href="/products">{text.goToProducts}</LinkButton>
        <Button variant="secondary" onClick={onImportAnother}>
          {text.importAnother}
        </Button>
      </div>
    </div>
  );
}
