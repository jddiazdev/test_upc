import { InvalidCsvError } from './catalog-import.errors';
import { EXPECTED_HEADER, toSourceRecords } from './csv-records';

const ROW = [
  '1',
  'Leche',
  '778100434956',
  'LAC',
  'LAC-LEC',
  'a',
  'b',
  'u',
  'u',
];

describe('toSourceRecords', () => {
  it('numera las filas desde la línea 2 y descarta el encabezado', () => {
    const records = toSourceRecords([[...EXPECTED_HEADER], ROW, ROW]);
    expect(records.map((record) => record.line)).toEqual([2, 3]);
  });

  it('acepta el encabezado sin importar mayúsculas ni espacios', () => {
    const header = EXPECTED_HEADER.map((column) => ` ${column.toUpperCase()} `);
    expect(toSourceRecords([header, ROW])).toHaveLength(1);
  });

  it('rechaza un archivo vacío', () => {
    expect(() => toSourceRecords([])).toThrow(InvalidCsvError);
  });

  it('rechaza un encabezado distinto al esperado', () => {
    expect(() => toSourceRecords([['a', 'b', 'c'], ROW])).toThrow(
      InvalidCsvError,
    );
  });

  it('rechaza un encabezado con las columnas en otro orden', () => {
    const reordered = [...EXPECTED_HEADER].reverse();
    expect(() => toSourceRecords([reordered, ROW])).toThrow(InvalidCsvError);
  });
});
