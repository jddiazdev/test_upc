import { InvalidUpcCodeError } from './product.errors';
import { UpcCode } from './upc-code';

describe('UpcCode', () => {
  it('conserva los ceros a la izquierda como texto', () => {
    expect(UpcCode.create('010433218194').value).toBe('010433218194');
  });

  it.each([
    '',
    '12345678901',
    '1234567890123',
    '12345678901a',
    ' 123456789012',
  ])('rechaza "%s" por no tener exactamente 12 dígitos', (raw) => {
    expect(() => UpcCode.create(raw)).toThrow(InvalidUpcCodeError);
  });

  it('compara por valor', () => {
    const first = UpcCode.create('123456789012');
    const second = UpcCode.create('123456789012');
    const other = UpcCode.create('210987654321');
    expect(first.equals(second)).toBe(true);
    expect(first.equals(other)).toBe(false);
  });
});
