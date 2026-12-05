import type {
  DuplicateResolution,
  ImportPlan,
  NormalizedRow,
  RejectedRow,
  SourceRecord,
} from './import-types';
import { normalizeRecord } from './normalize-record';

function ownerCategoryBySubcategory(
  rows: readonly NormalizedRow[],
): Map<string, string> {
  const votes = new Map<string, Map<string, number>>();
  for (const row of rows) {
    const byCategory =
      votes.get(row.subCategoryCode) ?? new Map<string, number>();
    byCategory.set(
      row.categoryCode,
      (byCategory.get(row.categoryCode) ?? 0) + 1,
    );
    votes.set(row.subCategoryCode, byCategory);
  }
  const owners = new Map<string, string>();
  for (const [subCategoryCode, byCategory] of votes) {
    let winner = '';
    let winnerVotes = 0;
    for (const [categoryCode, count] of byCategory) {
      if (count > winnerVotes) {
        winner = categoryCode;
        winnerVotes = count;
      }
    }
    owners.set(subCategoryCode, winner);
  }
  return owners;
}

function rejectionForMisplacedSubcategory(
  row: NormalizedRow,
  owner: string,
  records: ReadonlyMap<number, SourceRecord>,
): RejectedRow {
  return {
    line: row.line,
    reason: 'subcategory_belongs_to_other_category',
    detail: `La subcategoría ${row.subCategoryCode} pertenece a ${owner}, no a ${row.categoryCode}.`,
    fields: records.get(row.line)?.fields ?? [],
  };
}

export function buildImportPlan(records: readonly SourceRecord[]): ImportPlan {
  const rejected: RejectedRow[] = [];
  const normalized: NormalizedRow[] = [];
  const recordsByLine = new Map(records.map((record) => [record.line, record]));

  for (const record of records) {
    const result = normalizeRecord(record);
    if (result.kind === 'normalized') {
      normalized.push(result.row);
    } else {
      rejected.push(result.rejection);
    }
  }

  const owners = ownerCategoryBySubcategory(normalized);
  const consistent: NormalizedRow[] = [];
  for (const row of normalized) {
    const owner = owners.get(row.subCategoryCode);
    if (owner !== undefined && owner !== row.categoryCode) {
      rejected.push(
        rejectionForMisplacedSubcategory(row, owner, recordsByLine),
      );
    } else {
      consistent.push(row);
    }
  }

  const latestByUpc = new Map<string, NormalizedRow>();
  const duplicates: DuplicateResolution[] = [];
  for (const row of consistent) {
    const current = latestByUpc.get(row.upcCode);
    if (!current) {
      latestByUpc.set(row.upcCode, row);
      continue;
    }
    const incomingWins =
      row.updatedDate.getTime() > current.updatedDate.getTime();
    const winner = incomingWins ? row : current;
    const loser = incomingWins ? current : row;
    latestByUpc.set(row.upcCode, winner);
    duplicates.push({
      upcCode: row.upcCode,
      keptLine: winner.line,
      discardedLine: loser.line,
    });
  }

  return {
    rows: [...latestByUpc.values()],
    rejected: rejected.sort((a, b) => a.line - b.line),
    duplicates,
  };
}
