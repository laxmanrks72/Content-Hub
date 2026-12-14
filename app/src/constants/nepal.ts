// All 77 districts of Nepal, grouped by province (for the business details picker).
export const DISTRICTS: string[] = [
  // Koshi
  'Bhojpur', 'Dhankuta', 'Ilam', 'Jhapa', 'Khotang', 'Morang', 'Okhaldhunga', 'Panchthar', 'Sankhuwasabha', 'Solukhumbu', 'Sunsari', 'Taplejung', 'Terhathum', 'Udayapur',
  // Madhesh
  'Bara', 'Dhanusha', 'Mahottari', 'Parsa', 'Rautahat', 'Saptari', 'Sarlahi', 'Siraha',
  // Bagmati
  'Bhaktapur', 'Chitwan', 'Dhading', 'Dolakha', 'Kathmandu', 'Kavrepalanchok', 'Lalitpur', 'Makwanpur', 'Nuwakot', 'Ramechhap', 'Rasuwa', 'Sindhuli', 'Sindhupalchok',
  // Gandaki
  'Baglung', 'Gorkha', 'Kaski', 'Lamjung', 'Manang', 'Mustang', 'Myagdi', 'Nawalpur', 'Parbat', 'Syangja', 'Tanahun',
  // Lumbini
  'Arghakhanchi', 'Banke', 'Bardiya', 'Dang', 'Eastern Rukum', 'Gulmi', 'Kapilvastu', 'Parasi', 'Palpa', 'Pyuthan', 'Rolpa', 'Rupandehi',
  // Karnali
  'Dailekh', 'Dolpa', 'Humla', 'Jajarkot', 'Jumla', 'Kalikot', 'Mugu', 'Salyan', 'Surkhet', 'Western Rukum',
  // Sudurpashchim
  'Achham', 'Baitadi', 'Bajhang', 'Bajura', 'Dadeldhura', 'Darchula', 'Doti', 'Kailali', 'Kanchanpur',
]

export const WEEK_DAYS: { id: string; en: string; ne: string }[] = [
  { id: 'sun', en: 'Sun', ne: 'आइत' },
  { id: 'mon', en: 'Mon', ne: 'सोम' },
  { id: 'tue', en: 'Tue', ne: 'मंगल' },
  { id: 'wed', en: 'Wed', ne: 'बुध' },
  { id: 'thu', en: 'Thu', ne: 'बिहि' },
  { id: 'fri', en: 'Fri', ne: 'शुक्र' },
  { id: 'sat', en: 'Sat', ne: 'शनि' },
]

/** Brand colour sets: [main, accent, background] (from the prototype). */
export const PALETTES: [string, string, string][] = [
  ['#7B2D5B', '#E8B04B', '#FBF7F2'],
  ['#0E5E6F', '#F2C14E', '#F4F6F9'],
  ['#2F6B3A', '#F4D35E', '#FAF8F0'],
  ['#1B2B4B', '#E2553A', '#F6F4F0'],
  ['#A8262D', '#F6C453', '#FFF8EE'],
]

export type Tone = 'friendly' | 'formal' | 'fun'
