import type { CatalogWriter, CsvTextParser } from '../domain/catalog-ports';
import { InvalidCsvError } from '../domain/catalog-import.errors';
import { EXPECTED_HEADER } from '../domain/csv-records';
import type { NormalizedRow, WriteSummary } from '../domain/import-types';
import { ImportCatalogFromTextUseCase } from './import-catalog-from-text.use-case';

const EMPTY_SUMMARY: WriteSummary = {
  categoriesCreated: 0,
  subcategoriesCreated: 0,
  productsInserted: 0,
  productsUpdated: 0,
  productsUnchanged: 0,
  totalCategories: 0,
  totalSubcategories: 0,
  totalProducts: 0,
};

class FakeParser implements CsvTextParser {
  constructor(private readonly matrix: string[][]) {}

  parse(): string[][] {
    return this.matrix;
  }
}

class RecordingWriter implements CatalogWriter {
  written: readonly NormalizedRow[] = [];

  write(rows: readonly NormalizedRow[]): Promise<WriteSummary> {
    this.written = rows;
    return Promise.resolve({ ...EMPTY_SUMMARY, productsInserted: rows.length });
  }
}

function row(upc: string, category: string): string[] {
  return [
    '1',
    'Producto',
    upc,
    category,
    `${category}-X`,
    '2026-01-01T00:00:00Z',
    '2026-01-02T00:00:00Z',
    'u',
    'u',
  ];
}

function build(matrix: string[][]): {
  useCase: ImportCatalogFromTextUseCase;
  writer: RecordingWriter;
} {
  const writer = new RecordingWriter();
  return {
    useCase: new ImportCatalogFromTextUseCase(new FakeParser(matrix), writer),
    writer,
  };
}

describe('ImportCatalogFromTextUseCase', () => {
  it('escribe las filas válidas y reporta las rechazadas', async () => {
    const { useCase, writer } = build([
      [...EXPECTED_HEADER],
      row('111111111111', 'LAC'),
      row('', 'LAC'),
      row('222222222222', 'BEB'),
    ]);
    const report = await useCase.execute('contenido');
    expect(report.totalRecords).toBe(3);
    expect(report.acceptedRows).toBe(2);
    expect(report.rejected.map((rejected) => rejected.reason)).toEqual([
      'missing_upc',
    ]);
    expect(writer.written).toHaveLength(2);
    expect(report.summary.productsInserted).toBe(2);
  });

  it.each([undefined, null, 42, {}, '', '   '])(
    'rechaza el contenido %p',
    async (content) => {
      const { useCase, writer } = build([[...EXPECTED_HEADER]]);
      await expect(useCase.execute(content)).rejects.toBeInstanceOf(
        InvalidCsvError,
      );
      expect(writer.written).toHaveLength(0);
    },
  );

  it('no escribe nada si el encabezado no coincide', async () => {
    const { useCase, writer } = build([['otra', 'cosa'], row('1', 'LAC')]);
    await expect(useCase.execute('x')).rejects.toBeInstanceOf(InvalidCsvError);
    expect(writer.written).toHaveLength(0);
  });
});
