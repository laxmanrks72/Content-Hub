// Sample data for Create (§6.3) and Review / Editor (§6.4).
// All numbers are SAMPLE values; company names, prices and dates stay as placeholders (spec §8).

// What kind of picture each business usually posts (drives the drawn photo + AI notes)
export const PHOTO_KIND = { tara: 'person', ipo: 'graphic', expense: 'app', hariyali: 'product' }

// "AI notes what it sees" chips per photo kind
export const PHOTO_NOTES = {
  person: [
    { en: '1 person (face)', ne: '१ जना (अनुहार)', people: true },
    { en: 'Facial treatment', ne: 'फेसियल' },
    { en: 'Salon chair', ne: 'सैलुन कुर्सी' },
    { en: 'Soft light', ne: 'नरम उज्यालो' },
  ],
  product: [
    { en: 'Tomatoes', ne: 'गोलभेडा' },
    { en: 'Wooden crate', ne: 'काठको क्रेट' },
    { en: 'Daylight', ne: 'दिनको उज्यालो' },
    { en: 'No people', ne: 'मान्छे छैन' },
  ],
  graphic: [
    { en: 'Chart screenshot', ne: 'चार्ट स्क्रिनसट' },
    { en: 'Numbers', ne: 'अंकहरू' },
    { en: 'No people', ne: 'मान्छे छैन' },
  ],
  app: [
    { en: 'App screen', ne: 'एप स्क्रिन' },
    { en: 'Expense list', ne: 'खर्च सूची' },
    { en: 'No people', ne: 'मान्छे छैन' },
  ],
}

// Per-business copy used by Create and the Editor
export const BIZ_COPY = {
  tara: {
    field: { en: 'Service', ne: 'सेवा' },
    options: [{ en: 'Facial', ne: 'फेसियल' }, { en: 'Hair colour', ne: 'हेयर कलर' }, { en: 'Bridal makeup', ne: 'ब्राइडल मेकअप' }],
    cta: { en: 'Book on Messenger', ne: 'Messenger मा बुक गर्नुहोस्' },
    variants: [{ en: 'Festive look', ne: 'चाडको रूप' }, { en: 'Book now', ne: 'अहिले बुक' }, { en: 'Thank you', ne: 'धन्यवाद' }],
    hashtags: ['#TaraBeauty', '#Facial', '#Dashain', '#Kathmandu'],
    risky: { en: ' Guaranteed pimple-free skin in one visit!', ne: ' एकै पटकमा डन्डिफोर पूरै हट्ने ग्यारेन्टी!' },
    riskyWhy: { en: '“Guaranteed pimple-free skin” is a medical promise', ne: '“डन्डिफोर हट्ने ग्यारेन्टी” स्वास्थ्य दाबी हो' },
    facts: { en: 'Offer % and dates match your offer sheet', ne: 'छुट % र मिति तपाईंको अफर पानासँग मिल्छ' },
  },
  ipo: {
    field: { en: 'Topic', ne: 'विषय' },
    options: [{ en: 'IPO open', ne: 'IPO खुल्यो' }, { en: 'Result day', ne: 'नतिजा' }, { en: 'How to apply', ne: 'कसरी भर्ने' }],
    cta: { en: 'Apply on Mero Share', ne: 'मेरो सेयरबाट भर्नुहोस्' },
    variants: [{ en: 'Clear facts', ne: 'स्पष्ट तथ्य' }, { en: 'Deadline', ne: 'अन्तिम दिन' }, { en: 'How to apply', ne: 'कसरी भर्ने' }],
    hashtags: ['#IPONepal', '#MeroShare', '#NEPSE'],
    risky: { en: ' Sure profit on listing day!', ne: ' लिस्टिङमा पक्का नाफा!' },
    riskyWhy: { en: '“Sure profit” is investment advice', ne: '“पक्का नाफा” लगानी सल्लाह हो' },
    facts: { en: 'Dates and units match 2 sources (issue manager + SEBON)', ne: 'मिति र कित्ता २ स्रोतसँग मिल्छ (इस्यु म्यानेजर + सेबोन)' },
  },
  expense: {
    field: { en: 'Feature', ne: 'फिचर' },
    options: [{ en: 'Add expense', ne: 'खर्च थप्ने' }, { en: 'Budget', ne: 'बजेट' }, { en: 'Reports', ne: 'रिपोर्ट' }],
    cta: { en: 'Download free', ne: 'निःशुल्क डाउनलोड' },
    variants: [{ en: 'Tip', ne: 'टिप' }, { en: 'Try now', ne: 'अहिले चलाउनुहोस्' }, { en: 'Thank you', ne: 'धन्यवाद' }],
    hashtags: ['#ExpenseBook', '#Budget', '#Dashain'],
    risky: { en: ' Save Rs. 10,000 every month, guaranteed!', ne: ' हरेक महिना रु. १०,००० बचत पक्का!' },
    riskyWhy: { en: '“Guaranteed savings” is a money promise', ne: '“पक्का बचत” पैसाको दाबी हो' },
    facts: { en: 'Feature names match the app (v[X])', ne: 'फिचरका नाम एपसँग मिल्छ (v[X])' },
  },
  hariyali: {
    field: { en: 'Product', ne: 'उत्पादन' },
    options: [{ en: 'Tomatoes', ne: 'गोलभेडा' }, { en: 'Cauliflower', ne: 'काउली' }, { en: 'Eggs', ne: 'अण्डा' }],
    cta: { en: 'Call to order', ne: 'अर्डरका लागि फोन गर्नुहोस्' },
    variants: [{ en: 'Fresh today', ne: 'आजको ताजा' }, { en: 'Order now', ne: 'अर्डर गर्नुहोस्' }, { en: 'Thank you', ne: 'धन्यवाद' }],
    hashtags: ['#HariyaliKrishi', '#FreshVeg', '#HaatBazaar'],
    risky: { en: ' Cures acidity, 100% guaranteed!', ne: ' ग्यास्ट्रिक निको पार्छ, १००% ग्यारेन्टी!' },
    riskyWhy: { en: '“Cures acidity” is a health claim', ne: '“ग्यास्ट्रिक निको” स्वास्थ्य दाबी हो' },
    facts: { en: 'Price matches today’s price list', ne: 'मूल्य आजको मूल्य सूचीसँग मिल्छ' },
  },
}

// Planner suggestions ("From an idea")
export const IDEAS = {
  tara: [
    { title: { en: 'Before / after: Dashain glow facial', ne: 'अघि / पछि: दशैँ ग्लो फेसियल' }, why: { en: 'Facial posts got the most saves last month', ne: 'गत महिना फेसियल पोस्ट सबैभन्दा धेरै सेभ भए' }, format: { en: 'Carousel · 3', ne: 'क्यारोसेल · ३' } },
    { title: { en: 'Meet our stylist: [Name]', ne: 'हाम्रा स्टाइलिस्ट: [Name]' }, why: { en: 'Faces build trust; ask for consent first', ne: 'अनुहारले भरोसा बढाउँछ; पहिले अनुमति लिनुहोस्' }, format: { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' } },
    { title: { en: 'Tihar mehendi slots open', ne: 'तिहार मेहन्दी स्लट खुला' }, why: { en: 'Tihar is in [X] days', ne: 'तिहार [X] दिनमा' }, format: { en: 'Story · 9:16', ne: 'स्टोरी · ९:१६' } },
  ],
  ipo: [
    { title: { en: 'IPO calendar for this week', ne: 'यो हप्ताको IPO पात्रो' }, why: { en: '[X] issues open this week', ne: 'यो हप्ता [X] इस्यु खुल्छन्' }, format: { en: 'Carousel · 5', ne: 'क्यारोसेल · ५' } },
    { title: { en: 'Common mistakes in ASBA forms', ne: 'ASBA फारममा हुने गल्ती' }, why: { en: 'Many questions in replies this week', ne: 'यो हप्ता जवाफमा धेरै प्रश्न' }, format: { en: 'Reel · 0:30', ne: 'रिल · ०:३०' } },
    { title: { en: 'Result day: how to check', ne: 'नतिजा कसरी हेर्ने' }, why: { en: '[Company] result on [Date]', ne: '[Company] को नतिजा [Date] मा' }, format: { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' } },
  ],
  expense: [
    { title: { en: 'Dashain budget in 3 steps', ne: '३ चरणमा दशैँ बजेट' }, why: { en: 'Festival spending peaks next week', ne: 'अर्को हप्ता चाडको खर्च बढ्छ' }, format: { en: 'Carousel · 4', ne: 'क्यारोसेल · ४' } },
    { title: { en: 'Where did my salary go?', ne: 'मेरो तलब कहाँ गयो?' }, why: { en: 'Relatable posts get more shares', ne: 'आफ्नै जस्तो लाग्ने पोस्ट धेरै सेयर हुन्छ' }, format: { en: 'Reel · 0:20', ne: 'रिल · ०:२०' } },
    { title: { en: 'New: monthly report PDF', ne: 'नयाँ: मासिक रिपोर्ट PDF' }, why: { en: 'Feature launched [Date]', ne: '[Date] मा फिचर आयो' }, format: { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' } },
  ],
  hariyali: [
    { title: { en: 'This week’s fresh vegetables', ne: 'यो हप्ताको ताजा तरकारी' }, why: { en: 'Haat bazaar on [Day]', ne: '[Day] मा हाटबजार' }, format: { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' } },
    { title: { en: 'From our farm to your kitchen', ne: 'हाम्रो खेतदेखि तपाईंको भान्सासम्म' }, why: { en: 'Farm videos reach new people', ne: 'खेतका भिडियो नयाँ मान्छेसम्म पुग्छन्' }, format: { en: 'Reel · 0:30', ne: 'रिल · ०:३०' } },
    { title: { en: 'Bulk order for Tihar', ne: 'तिहारका लागि थोक अर्डर' }, why: { en: 'Tihar is in [X] days', ne: 'तिहार [X] दिनमा' }, format: { en: 'Story · 9:16', ne: 'स्टोरी · ९:१६' } },
  ],
}

// Template gallery
export const OCCASIONS = [
  { id: 'all', en: 'All', ne: 'सबै' },
  { id: 'dashain', en: 'Dashain', ne: 'दशैँ' },
  { id: 'tihar', en: 'Tihar', ne: 'तिहार' },
  { id: 'wedding', en: 'Wedding season', ne: 'बिहे सिजन' },
  { id: 'sale', en: 'Sale', ne: 'सेल' },
  { id: 'new', en: 'New service', ne: 'नयाँ सेवा' },
]
export const TEMPLATES = [
  { id: 't1', name: { en: 'Tika frame', ne: 'टीका फ्रेम' }, occasion: 'dashain', size: '1:1', layout: 'frame' },
  { id: 't2', name: { en: 'Big discount', ne: 'ठूलो छुट' }, occasion: 'sale', size: '4:5', layout: 'split' },
  { id: 't3', name: { en: 'Diyo lights', ne: 'दियो उज्यालो' }, occasion: 'tihar', size: '4:5', layout: 'frame' },
  { id: 't4', name: { en: 'Bridal glow', ne: 'ब्राइडल ग्लो' }, occasion: 'wedding', size: '9:16', layout: 'full' },
  { id: 't5', name: { en: 'Now open', ne: 'अब खुला' }, occasion: 'new', size: '1:1', layout: 'split' },
  { id: 't6', name: { en: 'Kite sky', ne: 'चङ्गा आकाश' }, occasion: 'dashain', size: '9:16', layout: 'full' },
]

// Past top posts ("Repurpose") — reach numbers are sample values
export const PAST_POSTS = [
  { id: 'p1', title: { en: 'Teej special offer', ne: 'तीज विशेष अफर' }, reach: '4.2k', when: { en: '2 months ago', ne: '२ महिना अघि' } },
  { id: 'p2', title: { en: 'Thank you, 500 happy clients', ne: '५०० खुसी ग्राहक, धन्यवाद' }, reach: '3.1k', when: { en: '3 weeks ago', ne: '३ हप्ता अघि' } },
  { id: 'p3', title: { en: 'New Year greeting', ne: 'नयाँ वर्षको शुभकामना' }, reach: '2.6k', when: { en: '6 months ago', ne: '६ महिना अघि' } },
]

// Recent drafts on the Create screen
export const RECENT_DRAFTS = [
  { id: 'rd1', headline: { en: 'Tihar mehendi', ne: 'तिहार मेहन्दी' }, title: { en: 'Tihar mehendi slots open', ne: 'तिहार मेहन्दी स्लट खुला' }, edited: { en: 'Edited 2 h ago', ne: '२ घण्टा अघि बदलियो' }, format: { en: 'Story · 9:16', ne: 'स्टोरी · ९:१६' } },
  { id: 'rd2', headline: { en: 'Hair spa week', ne: 'हेयर स्पा हप्ता' }, title: { en: 'Hair spa week: [X]% off', ne: 'हेयर स्पा हप्ता: [X]% छुट' }, edited: { en: 'Edited yesterday', ne: 'हिजो बदलियो' }, format: { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' } },
]

// Voice demo transcript (types out live)
export const VOICE_LINE = {
  tara: 'दशैँमा फेसियलमा बीस प्रतिशत छुट, असोज मसान्तसम्म मात्र',
  ipo: '[Company] को आईपीओ आइतबारदेखि खुल्छ, न्यूनतम दस कित्ता',
  expense: 'दशैँको खर्च दुई ट्यापमा राख्नुहोस्, निःशुल्क एप',
  hariyali: 'ताजा गोलभेडा किलोको [X] रुपैयाँ, शनिबार हाटबजारमा',
}
