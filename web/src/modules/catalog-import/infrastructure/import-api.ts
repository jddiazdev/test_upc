import { apiRequest } from "@/shared/http/http-client";
import { decodeImportReport, type ImportReport } from "../domain/import-report";

export function importCsv(content: string): Promise<ImportReport> {
  return apiRequest({
    method: "POST",
    path: "/catalog-import",
    textBody: { content, contentType: "text/csv" },
    decode: decodeImportReport,
  });
}
