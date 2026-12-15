// Sample data for Market (IPO issues) and Ideas, from prototype/src/pages/Market.jsx.
// Names, dates and numbers are placeholders. Swap for the real feed (SEBON / issue manager,
// planner agent) when the backend is ready.
import type { L } from './demo-data'

const d = (en: string, ne: string): L => ({ en, ne })

export type IssueType = 'IPO' | 'FPO' | 'RES'
export type PostState = 'none' | 'drafting' | 'waiting' | 'approved' | 'posted'
export type Issue = {
  id: string; tab: 'upcoming' | 'open' | 'results'; type: IssueType; name: L; sector: L
  grid: [L, L][]; post: PostState; urgent?: boolean
}

export const ISSUE_TYPE: Record<IssueType, { why: L; bg: string; fg: string }> = {
  IPO: { why: d('First public issue', 'पहिलो सार्वजनिक निष्कासन'), bg: '#E9EDFB', fg: '#1E2F7A' },
  FPO: { why: d('Further public issue', 'थप सार्वजनिक निष्कासन'), bg: '#E3F4EC', fg: '#0E5E43' },
  RES: { why: d('Reserved for locals / migrant workers', 'स्थानीय / वैदेशिक रोजगारीका लागि'), bg: '#FFF1DC', fg: '#7A4A00' },
}

export const POST_STATE: Record<PostState, { tone: 'neutral' | 'drafting' | 'waiting' | 'approved' | 'posted'; label: L }> = {
  none: { tone: 'neutral', label: d('No post yet', 'पोस्ट छैन') },
  drafting: { tone: 'drafting', label: d('Drafting', 'बन्दैछ') },
  waiting: { tone: 'waiting', label: d('Waiting for you', 'तपाईंलाई पर्खँदै') },
  approved: { tone: 'approved', label: d('Approved', 'स्वीकृत') },
  posted: { tone: 'posted', label: d('Posted', 'पोस्ट भयो') },
}

export const ISSUES: Issue[] = [
  { id: 'm1', tab: 'open', type: 'IPO', name: d('[Company] Hydropower Ltd.', '[Company] हाइड्रोपावर लि.'), sector: d('Hydropower', 'जलविद्युत'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date]', '[Date]')], [d('Closes', 'बन्द'), d('[Date] · 2 days left', '[Date] · २ दिन बाँकी')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Min – max', 'न्यूनतम – अधिकतम'), d('10 – [X]', '१० – [X]')]],
    post: 'waiting', urgent: true },
  { id: 'm2', tab: 'open', type: 'RES', name: d('[Company] Solar Power', '[Company] सोलार पावर'), sector: d('Locals of [District]', '[District] का स्थानीय'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date]', '[Date]')], [d('Closes', 'बन्द'), d('[Date] · 4 days left', '[Date] · ४ दिन बाँकी')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Min – max', 'न्यूनतम – अधिकतम'), d('10 – [X]', '१० – [X]')]],
    post: 'posted' },
  { id: 'm3', tab: 'upcoming', type: 'IPO', name: d('[Company] Laghubitta', '[Company] लघुवित्त'), sector: d('Microfinance', 'लघुवित्त'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date] · in 3 days', '[Date] · ३ दिनमा')], [d('Closes', 'बन्द'), d('[Date]', '[Date]')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Issue manager', 'निष्कासन प्रबन्धक'), d('[Capital]', '[Capital]')]],
    post: 'none' },
  { id: 'm4', tab: 'upcoming', type: 'FPO', name: d('[Company] Life Insurance', '[Company] लाइफ इन्स्योरेन्स'), sector: d('Life insurance', 'जीवन बीमा'),
    grid: [[d('Opens', 'खुल्ने'), d('[Date] · in 9 days', '[Date] · ९ दिनमा')], [d('Closes', 'बन्द'), d('[Date]', '[Date]')], [d('Units', 'कित्ता'), d('[X] units', '[X] कित्ता')], [d('Price', 'मूल्य'), d('Rs. [X]', 'रु. [X]')]],
    post: 'drafting' },
  { id: 'm5', tab: 'results', type: 'IPO', name: d('[Company] Hydro Energy', '[Company] हाइड्रो इनर्जी'), sector: d('Hydropower', 'जलविद्युत'),
    grid: [[d('Result', 'नतिजा'), d('Today · [Time]', 'आज · [Time]')], [d('Applied', 'आवेदन'), d('[X] lakh people', '[X] लाख जना')], [d('Got shares', 'पर्‍यो'), d('[X] people', '[X] जना')], [d('Each got', 'प्रति व्यक्ति'), d('10 units', '१० कित्ता')]],
    post: 'none', urgent: true },
  { id: 'm6', tab: 'results', type: 'RES', name: d('[Company] Hydropower (locals)', '[Company] हाइड्रोपावर (स्थानीय)'), sector: d('Locals of [District]', '[District] का स्थानीय'),
    grid: [[d('Result', 'नतिजा'), d('[Date]', '[Date]')], [d('Applied', 'आवेदन'), d('[X] people', '[X] जना')], [d('Got shares', 'पर्‍यो'), d('[X] people', '[X] जना')], [d('Each got', 'प्रति व्यक्ति'), d('10 units', '१० कित्ता')]],
    post: 'posted' },
]

export function draftForIssue(i: Issue) {
  const result = i.tab === 'results'
  return {
    biz: 'ipo', urgent: i.urgent, due: d('Today 6:00 PM', 'आज बेलुका ६:००'),
    title: result ? d(`${i.name.en} result: did you get it?`, `${i.name.ne} नतिजा: पर्‍यो कि परेन?`) : d(`${i.name.en} ${i.type} — how to apply`, `${i.name.ne} ${i.type} — कसरी भर्ने`),
    headline: result ? d('Result out', 'नतिजा आयो') : d(`${i.type} ${i.tab === 'open' ? 'open now' : 'coming soon'}`, `${i.type} ${i.tab === 'open' ? 'खुला छ' : 'आउँदैछ'}`),
    platforms: ['FB', 'TT', 'YT'], format: d('Carousel · 5 slides', 'क्यारोसेल · ५ स्लाइड'),
    caption: result
      ? d(`${i.name.en} result is out. Check yours in Mero Share with your BOID. This is not investment advice.`, `${i.name.ne} को नतिजा आयो। मेरो सेयरमा BOID राखेर हेर्नुहोस्। यो लगानी सल्लाह होइन।`)
      : d(`${i.name.en} ${i.type} opens on [Date] and closes on [Date]. Minimum 10 units. Apply through ASBA or Mero Share. This is not investment advice.`, `${i.name.ne} को ${i.type} [Date] मा खुल्छ, [Date] मा बन्द हुन्छ। न्यूनतम १० कित्ता। ASBA वा मेरो सेयरबाट भर्नुहोस्। यो लगानी सल्लाह होइन।`),
  }
}

/* ---------- Ideas ---------- */
export type IdeaTab = 'seasonal' | 'product' | 'tips'
export type Idea = { id: string; biz: string; tab: IdeaTab; title: L; why: L; format: L; own?: boolean }

type Row = [string, string, string, string, string, string]
const RAW: Record<string, Record<IdeaTab, Row[]>> = {
  me: {
    seasonal: [
      ['Tihar offer week', 'तिहार अफर हप्ता', 'Tihar is close. Offer posts got 2× saves last year.', 'तिहार नजिकै छ। गत वर्ष अफर पोस्ट दोब्बर सेभ भए।', 'Carousel', 'क्यारोसेल'],
      ['Winter special', 'जाडो विशेष', 'People search for winter deals this month.', 'यो महिना मान्छेले जाडोको अफर खोज्छन्।', 'Single image', 'एक फोटो'],
    ],
    product: [
      ['Best seller of the week', 'यो हप्ताको धेरै बिक्ने', 'Product posts with a price get more messages.', 'मूल्यसहितको पोस्टमा धेरै म्यासेज आउँछ।', 'Single image', 'एक फोटो'],
      ['Behind the counter: meet the team', 'काउन्टर पछाडि: हाम्रो टिम', 'Faces build trust. Ask for consent first.', 'अनुहारले भरोसा बढाउँछ। पहिले अनुमति लिनुहोस्।', 'Reel', 'रिल'],
    ],
    tips: [['3 questions customers ask most', 'ग्राहकले धेरै सोध्ने ३ प्रश्न', 'Many questions in replies this week.', 'यो हप्ता जवाफमा धेरै प्रश्न।', 'Carousel', 'क्यारोसेल']],
  },
  tara: {
    seasonal: [
      ['Dashain glow package', 'दशैँ ग्लो प्याकेज', 'Dashain is 4 days away. Offer posts got 2× saves last year.', 'दशैँ ४ दिनमा। गत वर्ष अफर पोस्ट दोब्बर सेभ भए।', 'Carousel', 'क्यारोसेल'],
      ['Tihar mehendi slots', 'तिहार मेहेन्दी स्लट', 'Tihar bookings start early. Post slot times 2 weeks ahead.', 'तिहारको बुकिङ छिट्टै सुरु हुन्छ। २ हप्ता अघि समय राख्नुहोस्।', 'Story', 'स्टोरी'],
    ],
    product: [
      ['Before / after: keratin', 'अघि / पछि: केराटिन', 'Your before/after Reels get the most shares.', 'तपाईंका अघि/पछि रिल सबैभन्दा धेरै सेयर हुन्छन्।', 'Reel', 'रिल'],
      ['Meet the team: [Name]', 'टिम चिन्नुहोस्: [Name]', 'Faces build trust. You have not posted the team in 30 days.', 'अनुहारले भरोसा बढाउँछ। ३० दिनदेखि टिम पोस्ट भएको छैन।', 'Single image', 'एक फोटो'],
    ],
    tips: [['3 winter skin tips', 'जाडोमा छालाका ३ टिप', 'Tips posts are only 1 of 6 this week.', 'यो हप्ता ६ मध्ये टिप्स १ मात्र।', 'Carousel', 'क्यारोसेल']],
  },
  ipo: {
    seasonal: [['Fiscal year-end: dividend checklist', 'आर्थिक वर्ष अन्त्य: लाभांश सूची', 'Many AGMs come this month. People search for book-close dates.', 'यो महिना धेरै AGM हुन्छन्। मान्छेले बुक क्लोज खोज्छन्।', 'Carousel', 'क्यारोसेल']],
    product: [['How to check your result in Mero Share', 'मेरो सेयरमा नतिजा कसरी हेर्ने', 'Asked 18 times in comments this week.', 'यो हप्ता कमेन्टमा १८ पटक सोधियो।', 'Reel', 'रिल']],
    tips: [['ASBA: 3 common mistakes', 'ASBA: ३ सामान्य गल्ती', 'Your how-to Reels keep viewers the longest.', 'तपाईंका कसरी-गर्ने रिल सबैभन्दा लामो हेरिन्छन्।', 'Reel', 'रिल']],
  },
  expense: {
    seasonal: [['Dashain budget planner', 'दशैँ बजेट योजना', 'Spending peaks before Dashain. Budget posts got 3× saves.', 'दशैँ अघि खर्च बढ्छ। बजेट पोस्ट तेब्बर सेभ भए।', 'Carousel', 'क्यारोसेल']],
    product: [
      ['New: export to PDF', 'नयाँ: PDF मा निकाल्नुहोस्', 'This feature shipped last week and nobody knows yet.', 'यो सुविधा गत हप्ता आयो, धेरैलाई थाहा छैन।', 'Reel', 'रिल'],
      ['Daily reminder setting', 'दैनिक रिमाइन्डर सेटिङ', 'Users who turn on reminders stay 2× longer.', 'रिमाइन्डर खोल्ने प्रयोगकर्ता दोब्बर टिक्छन्।', 'Story', 'स्टोरी'],
    ],
    tips: [['Salary day: 50/30/20 rule', 'तलबको दिन: ५०/३०/२० नियम', 'Salary day is on Friday.', 'शुक्रबार तलबको दिन।', 'Single image', 'एक फोटो']],
  },
  hariyali: {
    seasonal: [['Winter vegetables are here', 'जाडोका तरकारी आए', 'Cauliflower and peas are in season now.', 'काउली र केराउको मौसम सुरु भयो।', 'Single image', 'एक फोटो']],
    product: [['Fresh eggs: home delivery', 'ताजा अण्डा: घरमै', 'Viber orders doubled when you posted prices.', 'मूल्य राख्दा Viber अर्डर दोब्बर भयो।', 'Single image', 'एक फोटो']],
    tips: [['How to keep tomatoes fresh', 'गोलभेडा ताजा राख्ने तरिका', 'Short tips are shared most in your Viber group.', 'छोटो टिप्स Viber समूहमा धेरै सेयर हुन्छन्।', 'Reel', 'रिल']],
  },
}

export const ALL_IDEAS: Idea[] = Object.entries(RAW).flatMap(([biz, tabs]) =>
  (Object.entries(tabs) as [IdeaTab, Row[]][]).flatMap(([tab, list]) =>
    list.map((a, i) => ({ id: `${biz}-${tab}-${i}`, biz, tab, title: d(a[0], a[1]), why: d(a[2], a[3]), format: d(a[4], a[5]) })),
  ),
)

/** What the pretend microphone "hears" for each business. */
export const SPOKEN_IDEA: Record<string, L> = {
  tara: d('Free hair wash with every haircut this week', 'यो हप्ता हरेक कपाल काट्दा कपाल धुने निःशुल्क'),
  expense: d('Show how to split bills with friends', 'साथीसँग बिल कसरी बाँड्ने देखाउनुहोस्'),
  hariyali: d('Organic spinach, Rs. [X] per bundle', 'अर्गानिक पालुङ्गो, रु. [X] प्रति मुठा'),
}
