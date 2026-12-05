import { buildImportPlan } from './build-import-plan';
import type { SourceRecord } from './import-types';

function record(
  line: number,
  upc: string,
  category: string,
  subcategory: string,
  updatedDate: string,
): SourceRecord {
  return {
    line,
    fields: [
      String(line),
      `Producto ${line}`,
      upc,
      category,
      subcategory,
      '2026-01-01T00:00:00Z',
      updatedDate,
      'user',
      'user',
    ],
  };
}

describe('buildImportPlan', () => {
  it('conserva el duplicado con UpdatedDate más reciente', () => {
    const plan = buildImportPlan([
      record(2, '111111111111', 'LAC', 'LAC-LEC', '2026-01-10T00:00:00Z'),
      record(3, '111111111111', 'LAC', 'LAC-LEC', '2026-02-10T00:00:00Z'),
    ]);
    expect(plan.rows).toHaveLength(1);
    expect(plan.rows[0]?.line).toBe(3);
    expect(plan.duplicates).toEqual([
      { upcCode: '111111111111', keptLine: 3, discardedLine: 2 },
    ]);
  });

  it('trata un UPC sin ceros como el mismo UPC con ceros', () => {
    const plan = buildImportPlan([
      record(2, '010433218194', 'BEB', 'BEB-AGU', '2026-01-10T00:00:00Z'),
      record(3, '10433218194', 'BEB', 'BEB-AGU', '2026-01-10T00:00:00Z'),
    ]);
    expect(plan.rows).toHaveLength(1);
    expect(plan.rows[0]?.line).toBe(2);
  });

  it('rechaza la fila cuya subcategoría pertenece a otra categoría', () => {
    const plan = buildImportPlan([
      record(2, '111111111111', 'LAC', 'LAC-LEC', '2026-01-10T00:00:00Z'),
      record(3, '222222222222', 'LAC', 'LAC-LEC', '2026-01-10T00:00:00Z'),
      record(4, '333333333333', 'BEB', 'LAC-LEC', '2026-01-10T00:00:00Z'),
    ]);
    expect(plan.rows.map((row) => row.line)).toEqual([2, 3]);
    expect(plan.rejected).toHaveLength(1);
    expect(plan.rejected[0]?.reason).toBe(
      'subcategory_belongs_to_other_category',
    );
  });

  it('informa las filas rechazadas ordenadas por línea', () => {
    const plan = buildImportPlan([
      record(2, '', 'LAC', 'LAC-LEC', '2026-01-10T00:00:00Z'),
      record(3, '222222222222', '', 'LAC-LEC', '2026-01-10T00:00:00Z'),
      record(4, '333333333333', 'LAC', 'LAC-LEC', '2026-01-10T00:00:00Z'),
    ]);
    expect(plan.rows).toHaveLength(1);
    expect(plan.rejected.map((rejected) => rejected.line)).toEqual([2, 3]);
  });
});
