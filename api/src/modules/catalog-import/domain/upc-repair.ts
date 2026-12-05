const UPC_LENGTH = 12;
const EXACT_UPC = /^[0-9]{12}$/;
const SHORT_UPC = /^[0-9]{1,11}$/;
const SCIENTIFIC_NOTATION = /^[0-9]+(\.[0-9]+)?e\+?[0-9]+$/i;

export function repairUpcCode(raw: string): string | null {
  const trimmed = raw.trim();
  if (EXACT_UPC.test(trimmed)) {
    return trimmed;
  }
  if (SHORT_UPC.test(trimmed)) {
    return trimmed.padStart(UPC_LENGTH, '0');
  }
  if (SCIENTIFIC_NOTATION.test(trimmed)) {
    const expanded = Number(trimmed);
    if (Number.isSafeInteger(expanded)) {
      const digits = String(expanded);
      return digits.length <= UPC_LENGTH
        ? digits.padStart(UPC_LENGTH, '0')
        : null;
    }
  }
  return null;
}
