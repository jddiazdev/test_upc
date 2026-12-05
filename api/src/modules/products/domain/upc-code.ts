import { InvalidUpcCodeError } from './product.errors';

const UPC_PATTERN = /^[0-9]{12}$/;

export class UpcCode {
  private constructor(readonly value: string) {}

  static create(raw: string): UpcCode {
    if (!UPC_PATTERN.test(raw)) {
      throw new InvalidUpcCodeError(raw);
    }
    return new UpcCode(raw);
  }

  equals(other: UpcCode): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
