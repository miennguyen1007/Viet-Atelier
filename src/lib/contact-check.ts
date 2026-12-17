/** Loose on purpose: any country, with spaces, dots, dashes or brackets. */
export function isPhone(value: string): boolean {
  return /^\+?[\d ().-]{8,30}$/.test(value) && value.replace(/\D/g, "").length >= 8;
}
