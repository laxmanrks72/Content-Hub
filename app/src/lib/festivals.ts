// Festival and holiday markers for the calendar (spec §6.6). Dates for the next few months,
// from the Nepal embassy holiday list for 2083 BS and public holiday calendars. Lunar festival
// days can move by a day; the Nepal Gazette list is final, so check it before relying on one.
export type Festival = { date: string; en: string; ne: string; big?: boolean }

export const FESTIVALS: Festival[] = [
  { date: '2026-12-25', en: 'Christmas', ne: 'क्रिसमस' },
  { date: '2027-01-01', en: 'English New Year', ne: 'अङ्ग्रेजी नयाँ वर्ष' },
  { date: '2027-01-15', en: 'Maghe Sankranti', ne: 'माघे सङ्क्रान्ति', big: true },
  { date: '2027-02-07', en: 'Sonam Lhosar', ne: 'सोनाम ल्होसार' },
  { date: '2027-02-19', en: 'Democracy Day', ne: 'प्रजातन्त्र दिवस' },
  { date: '2027-03-06', en: 'Maha Shivaratri', ne: 'महाशिवरात्रि', big: true },
  { date: '2027-03-22', en: 'Holi (Fagu Purnima)', ne: 'होली (फागु पूर्णिमा)', big: true },
  { date: '2027-04-14', en: 'Nepali New Year 2084', ne: 'नयाँ वर्ष २०८४', big: true },
]

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const festivalsOn = (d: Date) => FESTIVALS.filter((f) => f.date === key(d))

/** The next festival within `days` days, for a "plan a post" nudge. */
export function nextFestival(from: Date, days = 21): (Festival & { inDays: number }) | null {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()
  for (const f of FESTIVALS) {
    const [y, m, d] = f.date.split('-').map(Number)
    const inDays = Math.round((new Date(y, m - 1, d).getTime() - start) / 86400000)
    if (inDays >= 0 && inDays <= days) return { ...f, inDays }
  }
  return null
}
