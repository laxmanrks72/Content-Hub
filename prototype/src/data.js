// Sample data for the prototype. All numbers are SAMPLE values (spec §8: never invent real figures).
// Text fields are { en, ne }.

export const BUSINESSES = [
  {
    id: 'tara', name: { en: 'Tara Beauty Salon', ne: 'तारा ब्युटी सैलुन' },
    type: { en: 'Beauty salon', ne: 'ब्युटी सैलुन' }, initials: 'TB',
    color: '#7B2D5B', accent: '#E8B04B',
  },
  {
    id: 'ipo', name: { en: 'IPO Nepal', ne: 'IPO नेपाल' },
    type: { en: 'Share-market events', ne: 'सेयर बजार' }, initials: 'IN',
    color: '#0E1726', accent: '#F2C14E',
  },
  {
    id: 'expense', name: { en: 'Daily Income & Expense Book', ne: 'दैनिक आम्दानी खर्च किताब' },
    type: { en: 'Finance app', ne: 'फाइनान्स एप' }, initials: 'EB',
    color: '#0F766E', accent: '#99F6E4',
  },
  {
    id: 'hariyali', name: { en: 'Hariyali Krishi Firm', ne: 'हरियाली कृषि फर्म' },
    type: { en: 'Farm / Krishi', ne: 'कृषि फर्म' }, initials: 'HK',
    color: '#2F6B3A', accent: '#F4D35E',
  },
]

export const bizById = Object.fromEntries(BUSINESSES.map((b) => [b.id, b]))

// Items waiting for approval
export const APPROVE_ITEMS = [
  {
    id: 'a1', biz: 'ipo',
    title: { en: '[Company] IPO opens today — how to apply', ne: '[Company] को IPO आज खुल्यो — कसरी भर्ने' },
    headline: { en: 'IPO opens today', ne: 'IPO आज खुल्यो' },
    due: { en: 'Due in 40 min', ne: '४० मिनेटमा' }, out: { en: 'in 40 min', ne: '४० मिनेटमा' }, urgent: true,
    platforms: ['FB', 'TT', 'YT'], format: { en: 'Carousel · 5 slides', ne: 'क्यारोसेल · ५ स्लाइड' },
    caption: { en: '[Company] IPO is open from [Date] to [Date]. Minimum [X] units. Apply through your bank’s ASBA or Mero Share. This is not investment advice.', ne: '[Company] को IPO [Date] देखि [Date] सम्म खुला छ। न्यूनतम [X] कित्ता। आफ्नो बैंकको ASBA वा मेरो सेयरबाट भर्नुहोस्। यो लगानी सल्लाह होइन।' },
  },
  {
    id: 'a2', biz: 'tara',
    title: { en: 'Dashain offer: [X]% off on facial', ne: 'दशैँ अफर: फेसियलमा [X]% छुट' },
    headline: { en: 'Dashain offer [X]% off', ne: 'दशैँ अफर [X]% छुट' },
    due: { en: 'Today 5:30 PM', ne: 'आज बेलुका ५:३०' },
    platforms: ['FB', 'IG'], format: { en: 'Carousel · 4 slides', ne: 'क्यारोसेल · ४ स्लाइड' },
    caption: { en: 'This Dashain, glow with [X]% off on every facial at Tara Beauty Salon. Valid till [Date]. Book on Messenger.', ne: 'यो दशैँमा तारा ब्युटी सैलुनमा हरेक फेसियलमा [X]% छुट। [Date] सम्म मात्र। Messenger मा बुक गर्नुहोस्।' },
  },
  {
    id: 'a3', biz: 'tara',
    title: { en: 'Bridal makeup bookings open', ne: 'ब्राइडल मेकअप बुकिङ खुला' },
    headline: { en: 'Bridal bookings open', ne: 'ब्राइडल बुकिङ खुला' },
    due: { en: 'Tomorrow 10:00 AM', ne: 'भोलि बिहान १०:००' },
    platforms: ['FB', 'IG'], format: { en: 'Single image · 4:5', ne: 'एक फोटो · ४:५' },
    caption: { en: 'Wedding season is here. Limited bridal slots for [Month]. Message us to book a trial.', ne: 'बिहेको सिजन आयो। [Month] का लागि सीमित ब्राइडल स्लट। ट्रायलका लागि म्यासेज गर्नुहोस्।' },
  },
  {
    id: 'a3b', biz: 'tara',
    title: { en: 'Winter hair-care tip', ne: 'जाडोमा कपाल हेरचाह टिप' },
    headline: { en: 'Winter hair tip', ne: 'जाडो कपाल टिप' },
    due: { en: 'Sat 4:00 PM', ne: 'शनिबार ४:००' },
    platforms: ['IG', 'TT'], format: { en: 'Reel · 0:30', ne: 'रिल · ०:३०' },
    caption: { en: 'Dry hair in winter? 3 simple steps from our stylists. Save this for later.', ne: 'जाडोमा कपाल सुख्खा? हाम्रा स्टाइलिस्टका ३ सजिला टिप। पछि हेर्न सेभ गर्नुहोस्।' },
  },
  {
    id: 'a4', biz: 'hariyali',
    title: { en: 'Fresh tomatoes — Rs. [X]/kg', ne: 'ताजा गोलभेडा — रु. [X]/केजी' },
    headline: { en: 'Fresh tomatoes', ne: 'ताजा गोलभेडा' },
    due: { en: 'Today 7:00 PM', ne: 'आज बेलुका ७:००' },
    platforms: ['FB', 'Viber'], format: { en: 'Single image · 1:1', ne: 'एक फोटो · १:१' },
    caption: { en: 'Fresh tomatoes from our farm, Rs. [X] per kg. Pick up at the haat bazaar on [Day].', ne: 'हाम्रो खेतको ताजा गोलभेडा, रु. [X] प्रति केजी। [Day] को हाटबजारमा पाइन्छ।' },
  },
  {
    id: 'a5', biz: 'expense',
    title: { en: 'Track your Dashain spending', ne: 'दशैँको खर्च हिसाब राख्नुहोस्' },
    headline: { en: 'Dashain budget', ne: 'दशैँ बजेट' },
    due: { en: 'Fri 8:00 AM', ne: 'शुक्रबार बिहान ८:००' },
    platforms: ['FB', 'IG', 'TT'], format: { en: 'Reel · 0:30', ne: 'रिल · ०:३०' },
    caption: { en: 'Dashain shopping list getting long? Add every expense in 2 taps and see your festival budget at a glance.', ne: 'दशैँको किनमेल लिस्ट लामो भयो? हरेक खर्च २ ट्यापमा राख्नुहोस्, चाडको बजेट एकै नजरमा हेर्नुहोस्।' },
  },
]

export const REPLIES = [
  { id: 'r1', biz: 'tara', who: 'Sita K.', platform: 'IG', time: { en: '12 min', ne: '१२ मिनेट' }, tag: 'booking',
    msg: { en: 'Facial ko lagi Saturday 2 baje slot cha?', ne: 'फेसियलको लागि शनिबार २ बजे स्लट छ?' },
    draft: { en: 'Yes! Saturday 2:00 PM is free. Shall we book it for you?', ne: 'छ! शनिबार २:०० बजे खाली छ। तपाईंको नाममा बुक गरौँ?' }, safe: true },
  { id: 'r2', biz: 'ipo', who: 'Bikash T.', platform: 'FB', time: { en: '25 min', ne: '२५ मिनेट' }, tag: 'question',
    msg: { en: 'Minimum kati kitta bharna milcha?', ne: 'न्यूनतम कति कित्ता भर्न मिल्छ?' },
    draft: { en: 'Minimum is [X] units for this issue. You can apply via Mero Share.', ne: 'यो इस्युमा न्यूनतम [X] कित्ता हो। मेरो सेयरबाट भर्न सकिन्छ।' }, safe: true },
  { id: 'r3', biz: 'tara', who: 'Anita R.', platform: 'FB', time: { en: '1 h', ne: '१ घण्टा' }, tag: 'complaint',
    msg: { en: 'Last time ko hair colour ramro bhayena.', ne: 'अघिल्लो पटकको हेयर कलर राम्रो भएन।' },
    draft: null, safe: false },
]

export const DONE_ITEMS = [
  { id: 'd1', biz: 'ipo', title: { en: 'Result day: did you get it?', ne: 'नतिजा: पर्‍यो कि परेन?' }, state: 'posted',
    when: { en: 'Posted 9:02 AM · FB, TT', ne: 'बिहान ९:०२ पोस्ट भयो · FB, TT' }, by: 'Rks' },
  { id: 'd2', biz: 'tara', title: { en: 'Thank you, 500 happy clients', ne: '५०० खुसी ग्राहक, धन्यवाद' }, state: 'approved',
    when: { en: 'Goes out 6:00 PM · FB, IG', ne: 'बेलुका ६:०० जान्छ · FB, IG' }, by: 'Rks' },
]

export const AGENT_ACTIVITY = [
  { agent: 'planner', text: { en: 'Planned 5 posts for Dashain week', ne: 'दशैँ हप्ताका ५ पोस्ट योजना बनायो' }, time: { en: '8:10 AM', ne: 'बिहान ८:१०' } },
  { agent: 'writer', text: { en: 'Wrote Nepali + English captions for 3 posts', ne: '३ पोस्टको नेपाली + अंग्रेजी क्याप्सन लेख्यो' }, time: { en: '8:14 AM', ne: 'बिहान ८:१४' } },
  { agent: 'designer', text: { en: 'Made carousel for IPO post in brand colours', ne: 'IPO पोस्टको क्यारोसेल ब्रान्ड रङमा बनायो' }, time: { en: '8:20 AM', ne: 'बिहान ८:२०' } },
  { agent: 'editor', text: { en: 'Checked facts (2 sources) and safe claims', ne: 'तथ्य (२ स्रोत) र सुरक्षित दाबी जाँच्यो' }, time: { en: '8:22 AM', ne: 'बिहान ८:२२' } },
]

// UI strings
export const T = {
  allBusinesses: { en: 'All businesses', ne: 'सबै व्यवसाय' },
  search: { en: 'Search', ne: 'खोज्नुहोस्' },
  notifications: { en: 'Notifications', ne: 'सूचना' },
  todayToReview: { en: 'To review today', ne: 'आज हेर्नुपर्ने' },
  needYou: { en: 'need you', ne: 'तपाईंलाई चाहिन्छ' },
  scheduled: { en: 'Scheduled', ne: 'तालिकामा' },
  postedToday: { en: 'Posted today', ne: 'आज पोस्ट' },
  agentsOn: { en: 'agents on', ne: 'एजेन्ट चालु' },
  lastRun: { en: 'Last run', ne: 'पछिल्लो रन' },
  nextRun: { en: 'next', ne: 'अर्को' },
  approve: { en: 'Approve', ne: 'स्वीकृत' },
  replies: { en: 'Replies', ne: 'जवाफ' },
  done: { en: 'Done', ne: 'सकियो' },
  open: { en: 'Open', ne: 'खोल्नुहोस्' },
  approveBtn: { en: 'Approve', ne: 'ठिक छ' },
  approvedToast: { en: 'Approved · goes out', ne: 'स्वीकृत भयो · जान्छ' },
  undo: { en: 'Undo', ne: 'फिर्ता' },
  allDone: { en: 'All done ✓', ne: 'सबै काम सकियो ✓' },
  allDoneSub: { en: 'Nothing to approve right now. Next post goes out', ne: 'अहिले स्वीकृत गर्नुपर्ने केही छैन। अर्को पोस्ट जान्छ' },
  nextPostTime: { en: 'today at 6:00 PM', ne: 'आज बेलुका ६:०० मा' },
  createSomething: { en: 'Create a post', ne: 'पोस्ट बनाउनुहोस्' },
  offlineTitle: { en: 'You are offline', ne: 'इन्टरनेट छैन' },
  offlineSub: { en: 'Showing saved posts. Approvals will send when you are back online.', ne: 'सेभ भएका पोस्ट देखाउँदै। इन्टरनेट आएपछि स्वीकृति पठाइन्छ।' },
  errorTitle: { en: 'Could not load your queue', ne: 'लिस्ट लोड हुन सकेन' },
  errorSub: { en: 'Check your connection and try again.', ne: 'इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।' },
  retry: { en: 'Try again', ne: 'फेरि प्रयास' },
  limitTitle: { en: 'Monthly post limit reached', ne: 'यो महिनाको पोस्ट सीमा पुग्यो' },
  limitSub: { en: '30 of 30 posts used. New drafts are paused until you upgrade or buy a pack.', ne: '३० मध्ये ३० पोस्ट प्रयोग भयो। अपग्रेड वा प्याक नकिनेसम्म नयाँ ड्राफ्ट रोकिएको छ।' },
  upgrade: { en: 'Upgrade', ne: 'अपग्रेड' },
  buyPack: { en: 'Buy pack', ne: 'प्याक किन्नुहोस्' },
  safeReplies: { en: 'safe replies ready', ne: 'सुरक्षित जवाफ तयार' },
  sendAll: { en: 'Send all', ne: 'सबै पठाउनुहोस्' },
  send: { en: 'Send', ne: 'पठाउनुहोस्' },
  edit: { en: 'Edit', ne: 'बदल्नुहोस्' },
  skip: { en: 'Skip', ne: 'छोड्नुहोस्' },
  needsYouReason: { en: 'Complaint — please answer yourself', ne: 'गुनासो — आफैँ जवाफ दिनुहोस्' },
  writeOwn: { en: 'Write my own answer', ne: 'आफ्नै जवाफ लेख्छु' },
  agentActivity: { en: 'Agent activity', ne: 'एजेन्टको काम' },
  repliesWaiting: { en: 'replies waiting', ne: 'जवाफ बाँकी' },
  seeAll: { en: 'See all', ne: 'सबै हेर्नुहोस्' },
  addBusiness: { en: 'Add another business', ne: 'अर्को व्यवसाय थप्नुहोस्' },
  switchBusiness: { en: 'Switch business', ne: 'व्यवसाय छान्नुहोस्' },
  approvedBy: { en: 'Approved by', ne: 'स्वीकृत गर्ने' },
  nothingOut: { en: 'Nothing goes out without your approval.', ne: 'तपाईंको स्वीकृति बिना केही पनि पोस्ट हुँदैन।' },
  requestChanges: { en: 'Request changes', ne: 'परिवर्तन माग्नुहोस्' },
  checks: { en: 'Checks passed: facts, safe claims, design', ne: 'जाँच पास: तथ्य, सुरक्षित दाबी, डिजाइन' },
  sampleData: { en: 'Sample data', ne: 'नमुना डाटा' },
  posted: { en: 'Posted', ne: 'पोस्ट भयो' },
  approved: { en: 'Approved', ne: 'स्वीकृत' },
  noReplies: { en: 'No replies waiting', ne: 'कुनै जवाफ बाँकी छैन' },
  nav: {
    home: { en: 'Home', ne: 'गृह' }, create: { en: 'Create', ne: 'बनाउनुहोस्' }, calendar: { en: 'Calendar', ne: 'पात्रो' },
    insights: { en: 'Insights', ne: 'नतिजा' }, hub: { en: 'Hub', ne: 'हब' }, market: { en: 'Market', ne: 'बजार' },
  },
  agents: {
    planner: { en: 'Planner', ne: 'योजनाकार' }, writer: { en: 'Writer', ne: 'लेखक' },
    designer: { en: 'Designer', ne: 'डिजाइनर' }, editor: { en: 'Editor', ne: 'सम्पादक' },
  },
  tags: {
    booking: { en: 'Booking', ne: 'बुकिङ' }, question: { en: 'Question', ne: 'प्रश्न' }, complaint: { en: 'Needs you', ne: 'तपाईं चाहिन्छ' },
  },
}
