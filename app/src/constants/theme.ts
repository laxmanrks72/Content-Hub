// Design tokens, copied from the prototype (prototype/src/index.css, spec section 4).
export const Colors = {
  bg: '#F4F6F9',
  surface: '#FFFFFF',
  ink: '#0E1726',
  ink2: '#5A6478',
  line: '#E6E9EF',
  primary: '#2F4FD8',
  primarySoft: '#EAEEFF',
  success: '#0E7A55',
  successSoft: '#E5F4EE',
  warn: '#8A5300',
  warnSoft: '#FFF4E0',
  danger: '#C8323A',
  dangerSoft: '#FDECEC',
  neutralSoft: '#EEF0F4',
  // Mode colours
  simple: '#2F6B3A',
  business: '#2F4FD8',
  creator: '#E2553A',
  enterprise: '#1B2B4B',
} as const

// Type scale 26 / 19 / 15 / 13 / 11.5
export const Type = {
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '800' as const },
  h2: { fontSize: 19, lineHeight: 25, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22 },
  sm: { fontSize: 13, lineHeight: 18 },
  xs: { fontSize: 11.5, lineHeight: 16 },
}

export const Radius = { sm: 10, md: 12, lg: 16, xl: 20 }
export const Space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 }
