import type { SourceRecord } from './import-types';
import { normalizeRecord } from './normalize-record';

function record(fields: string[], line = 2): SourceRecord {
  return { line, fields };
}

const GOOD = [
  '1',
  'Leche Entera 1L',
  '778100434956',
  'LAC',
  'LAC-LEC',
  '2026-01-19T13:52:50Z',
  '2026-01-31T14:36:50Z',
  'mrivera',
  'kmartinez',
];

function withField(index: number, value: string): string[] {
  return GOOD.map((field, position) => (position === index ? value : field));
}

function normalizedRow(fields: string[]) {
  const result = normalizeRecord(record(fields));
  if (result.kind !== 'normalized') {
    throw new Error(
      `Se esperaba una fila normalizada: ${result.rejection.reason}`,
    );
  }
  return result.row;
}

function rejectionReason(fields: string[]): string {
  const result = normalizeRecord(record(fields));
  if (result.kind !== 'rejected') {
    throw new Error('Se esperaba un rechazo');
  }
  return result.rejection.reason;
}

describe('normalizeRecord', () => {
  it('acepta una fila limpia sin tocarla', () => {
    const row = normalizedRow(GOOD);
    expect(row.upcCode).toBe('778100434956');
    expect(row.dateAdded.toISOString()).toBe('2026-01-19T13:52:50.000Z');
  });

  it('repara un UPC sin ceros a la izquierda', () => {
    expect(normalizedRow(withField(2, '10433218194')).upcCode).toBe(
      '010433218194',
    );
  });

  it('repara un UPC en notación científica', () => {
    expect(normalizedRow(withField(2, '4.24E+11')).upcCode).toBe(
      '424000000000',
    );
  });

  it('quita espacios alrededor del UPC', () => {
    expect(normalizedRow(withField(2, ' 863794026546 ')).upcCode).toBe(
      '863794026546',
    );
  });

  it('rechaza un UPC con letras', () => {
    expect(rejectionReason(withField(2, '32871O122691'))).toBe('invalid_upc');
  });

  it('rechaza una fila sin UPC', () => {
    expect(rejectionReason(withField(2, ''))).toBe('missing_upc');
  });

  it('rechaza una fila sin categoría', () => {
    expect(rejectionReason(withField(3, ''))).toBe('missing_category');
  });

  it('rechaza una fila sin subcategoría', () => {
    expect(rejectionReason(withField(4, ''))).toBe('missing_subcategory');
  });

  it('convierte los códigos a mayúsculas', () => {
    const row = normalizedRow(withField(4, 'lac-yog'));
    expect(row.subCategoryCode).toBe('LAC-YOG');
  });

  it('repara una fecha dd/mm/aaaa como UTC', () => {
    const row = normalizedRow(withField(5, '15/03/2026 10:00'));
    expect(row.dateAdded.toISOString()).toBe('2026-03-15T10:00:00.000Z');
  });

  it('rechaza una fecha que no existe en el calendario', () => {
    expect(rejectionReason(withField(5, '2026-02-30T10:00:00Z'))).toBe(
      'invalid_date',
    );
  });

  it('une la descripción cuando trae una coma sin comillas', () => {
    const shifted = [
      '118',
      'Cereal Maíz Azucarado 500g',
      ' Pack 2',
      '930103105183',
      'SNK',
      'SNK-GAL',
      '2026-03-10T15:20:00Z',
      '2026-04-02T18:45:00Z',
      'jlopez',
      'jlopez',
    ];
    const row = normalizedRow(shifted);
    expect(row.upcDescription).toBe('Cereal Maíz Azucarado 500g, Pack 2');
    expect(row.upcCode).toBe('930103105183');
  });

  it('rechaza una fila con columnas de menos', () => {
    expect(rejectionReason(GOOD.slice(0, 5))).toBe('malformed_row');
  });
});
