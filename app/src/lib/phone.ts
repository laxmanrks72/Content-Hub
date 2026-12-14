// Phone numbers in E.164 form ("+9779812345678"), which is what Supabase Auth expects.
export const COUNTRY_CODES = ['+977', '+971', '+974', '+966', '+60', '+81', '+91'] as const

export function toE164(countryCode: string, local: string): string {
  const digits = local.replace(/\D/g, '').replace(/^0+/, '')
  return `${countryCode}${digits}`
}

/** Nepal mobiles are 10 digits starting with 9; other countries: 7–12 digits. */
export function isValidLocal(countryCode: string, local: string): boolean {
  const digits = local.replace(/\D/g, '')
  if (countryCode === '+977') return /^9\d{9}$/.test(digits)
  return digits.length >= 7 && digits.length <= 12
}

const NE_DIGITS = '०१२३४५६७८९'
export const neNum = (s: string | number) => String(s).replace(/\d/g, (d) => NE_DIGITS[Number(d)])
