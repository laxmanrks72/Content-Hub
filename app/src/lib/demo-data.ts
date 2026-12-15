// SAMPLE DATA ("demo mode"). Copied from the prototype (prototype/src/data.js, data-create.js,
// Notifications.jsx, Plans.jsx). Every screen that has no real backend yet reads from here, and
// shows a "Sample data" chip. To go real, replace one export at a time with a Supabase query;
// the screens only need the same shapes. Numbers are samples (spec §8: never invent real figures).

export type L = { en: string; ne: string }
const d = (en: string, ne: string): L => ({ en, ne })

export type Biz = { id: string; name: L; type: L; initials: string; color: string; accent: string; real?: boolean }

export const SAMPLE_BUSINESSES: Biz[] = [
  { id: 'tara', name: d('Tara Beauty Salon', 'तारा ब्युटी सैलुन'), type: d('Beauty salon', 'ब्युटी सैलुन'), initials: 'TB', color: '#7B2D5B', accent: '#E8B04B' },
  { id: 'ipo', name: d('IPO Nepal', 'IPO नेपाल'), type: d('Share-market events', 'सेयर बजार'), initials: 'IN', color: '#0E1726', accent: '#F2C14E' },
  { id: 'expense', name: d('Daily Income & Expense Book', 'दैनिक आम्दानी खर्च किताब'), type: d('Finance app', 'फाइनान्स एप'), initials: 'EB', color: '#0F766E', accent: '#99F6E4' },
  { id: 'hariyali', name: d('Hariyali Krishi Firm', 'हरियाली कृषि फर्म'), type: d('Farm / Krishi', 'कृषि फर्म'), initials: 'HK', color: '#2F6B3A', accent: '#F4D35E' },
]

export type ApproveItem = {
  id: string
  biz: string
  title: L
  headline: L
  due: L
  out?: L
  urgent?: boolean
  platforms: string[]
  format: L
  caption: L
  people?: boolean
}

export const APPROVE_ITEMS: ApproveItem[] = [
  {
    id: 'a1', biz: 'ipo', urgent: true,
    title: d('[Company] IPO opens today — how to apply', '[Company] को IPO आज खुल्यो — कसरी भर्ने'),
    headline: d('IPO opens today', 'IPO आज खुल्यो'),
    due: d('Due in 40 min', '४० मिनेटमा'), out: d('in 40 min', '४० मिनेटमा'),
    platforms: ['FB', 'TT', 'YT'], format: d('Carousel · 5 slides', 'क्यारोसेल · ५ स्लाइड'),
    caption: d('[Company] IPO is open from [Date] to [Date]. Minimum [X] units. Apply through your bank’s ASBA or Mero Share. This is not investment advice.', '[Company] को IPO [Date] देखि [Date] सम्म खुला छ। न्यूनतम [X] कित्ता। आफ्नो बैंकको ASBA वा मेरो सेयरबाट भर्नुहोस्। यो लगानी सल्लाह होइन।'),
  },
  {
    id: 'a2', biz: 'tara', people: true,
    title: d('Dashain offer: [X]% off on facial', 'दशैँ अफर: फेसियलमा [X]% छुट'),
    headline: d('Dashain offer [X]% off', 'दशैँ अफर [X]% छुट'),
    due: d('Today 5:30 PM', 'आज बेलुका ५:३०'),
    platforms: ['FB', 'IG'], format: d('Carousel · 4 slides', 'क्यारोसेल · ४ स्लाइड'),
    caption: d('This Dashain, glow with [X]% off on every facial at Tara Beauty Salon. Valid till [Date]. Book on Messenger.', 'यो दशैँमा तारा ब्युटी सैलुनमा हरेक फेसियलमा [X]% छुट। [Date] सम्म मात्र। Messenger मा बुक गर्नुहोस्।'),
  },
  {
    id: 'a3', biz: 'tara', people: true,
    title: d('Bridal makeup bookings open', 'ब्राइडल मेकअप बुकिङ खुला'),
    headline: d('Bridal bookings open', 'ब्राइडल बुकिङ खुला'),
    due: d('Tomorrow 10:00 AM', 'भोलि बिहान १०:००'),
    platforms: ['FB', 'IG'], format: d('Single image · 4:5', 'एक फोटो · ४:५'),
    caption: d('Wedding season is here. Limited bridal slots for [Month]. Message us to book a trial.', 'बिहेको सिजन आयो। [Month] का लागि सीमित ब्राइडल स्लट। ट्रायलका लागि म्यासेज गर्नुहोस्।'),
  },
  {
    id: 'a3b', biz: 'tara',
    title: d('Winter hair-care tip', 'जाडोमा कपाल हेरचाह टिप'),
    headline: d('Winter hair tip', 'जाडो कपाल टिप'),
    due: d('Sat 4:00 PM', 'शनिबार ४:००'),
    platforms: ['IG', 'TT'], format: d('Reel · 0:30', 'रिल · ०:३०'),
    caption: d('Dry hair in winter? 3 simple steps from our stylists. Save this for later.', 'जाडोमा कपाल सुख्खा? हाम्रा स्टाइलिस्टका ३ सजिला टिप। पछि हेर्न सेभ गर्नुहोस्।'),
  },
  {
    id: 'a4', biz: 'hariyali',
    title: d('Fresh tomatoes — Rs. [X]/kg', 'ताजा गोलभेडा — रु. [X]/केजी'),
    headline: d('Fresh tomatoes', 'ताजा गोलभेडा'),
    due: d('Today 7:00 PM', 'आज बेलुका ७:००'),
    platforms: ['FB', 'Viber'], format: d('Single image · 1:1', 'एक फोटो · १:१'),
    caption: d('Fresh tomatoes from our farm, Rs. [X] per kg. Pick up at the haat bazaar on [Day].', 'हाम्रो खेतको ताजा गोलभेडा, रु. [X] प्रति केजी। [Day] को हाटबजारमा पाइन्छ।'),
  },
  {
    id: 'a5', biz: 'expense',
    title: d('Track your Dashain spending', 'दशैँको खर्च हिसाब राख्नुहोस्'),
    headline: d('Dashain budget', 'दशैँ बजेट'),
    due: d('Fri 8:00 AM', 'शुक्रबार बिहान ८:००'),
    platforms: ['FB', 'IG', 'TT'], format: d('Reel · 0:30', 'रिल · ०:३०'),
    caption: d('Dashain shopping list getting long? Add every expense in 2 taps and see your festival budget at a glance.', 'दशैँको किनमेल लिस्ट लामो भयो? हरेक खर्च २ ट्यापमा राख्नुहोस्, चाडको बजेट एकै नजरमा हेर्नुहोस्।'),
  },
]

/** Two sample drafts for the person's own business, so their Home is not empty. */
export function myApproveItems(name: string): ApproveItem[] {
  return [
    {
      id: 'm1', biz: 'me',
      title: d(`Weekend offer at ${name}: [X]% off`, `${name} मा सप्ताहान्त अफर: [X]% छुट`),
      headline: d('Weekend offer [X]% off', 'सप्ताहान्त अफर [X]% छुट'),
      due: d('Today 6:00 PM', 'आज बेलुका ६:००'),
      platforms: ['FB', 'IG'], format: d('Single image · 4:5', 'एक फोटो · ४:५'),
      caption: d(`This weekend only: [X]% off at ${name}. Valid till [Date]. Message us to order.`, `यो सप्ताहान्त मात्र: ${name} मा [X]% छुट। [Date] सम्म। अर्डरका लागि म्यासेज गर्नुहोस्।`),
    },
    {
      id: 'm2', biz: 'me',
      title: d('Thank you to our customers', 'हाम्रा ग्राहकलाई धन्यवाद'),
      headline: d('Thank you!', 'धन्यवाद!'),
      due: d('Tomorrow 9:00 AM', 'भोलि बिहान ९:००'),
      platforms: ['FB'], format: d('Carousel · 3 slides', 'क्यारोसेल · ३ स्लाइड'),
      caption: d(`Thank you for choosing ${name}. Your support keeps us going.`, `${name} रोज्नुभएकोमा धन्यवाद। तपाईंको साथले हामीलाई अघि बढाउँछ।`),
    },
  ]
}

export type Reply = {
  id: string
  biz: string
  who: string
  platform: string
  kind: 'message' | 'comment'
  time: L
  tag: 'booking' | 'question' | 'complaint' | 'order'
  reason?: 'complaint' | 'medical' | 'refund' | 'advice'
  msg: L
  draft: L | null
  safeLine?: L
  safe: boolean
  booking?: { service: L; day: L; asked: number; slots: L[] }
  order?: { item: L; unit: L; qty: number; price: number }
}

export const REPLIES: Reply[] = [
  { id: 'r1', biz: 'tara', who: 'Sita K.', platform: 'IG', kind: 'message', time: d('12 min', '१२ मिनेट'), tag: 'booking',
    msg: d('Facial ko lagi Saturday 2 baje slot cha?', 'फेसियलको लागि शनिबार २ बजे स्लट छ?'),
    booking: { service: d('facial', 'फेसियल'), day: d('Saturday', 'शनिबार'), asked: 1, slots: [d('11:00 AM', 'बिहान ११:००'), d('2:00 PM', 'दिउँसो २:००'), d('4:30 PM', 'बेलुका ४:३०')] },
    draft: d('Yes! Saturday 2:00 PM is free. Shall we book it for you?', 'छ! शनिबार २:०० बजे खाली छ। तपाईंको नाममा बुक गरौँ?'), safe: true },
  { id: 'r2', biz: 'ipo', who: 'Bikash T.', platform: 'FB', kind: 'comment', time: d('25 min', '२५ मिनेट'), tag: 'question',
    msg: d('Minimum kati kitta bharna milcha?', 'न्यूनतम कति कित्ता भर्न मिल्छ?'),
    draft: d('Minimum is [X] units for this issue. You can apply via Mero Share.', 'यो इस्युमा न्यूनतम [X] कित्ता हो। मेरो सेयरबाट भर्न सकिन्छ।'), safe: true },
  { id: 'r3', biz: 'tara', who: 'Anita R.', platform: 'FB', kind: 'comment', time: d('1 h', '१ घण्टा'), tag: 'complaint', reason: 'complaint',
    msg: d('Last time ko hair colour ramro bhayena.', 'अघिल्लो पटकको हेयर कलर राम्रो भएन।'),
    safeLine: d('Sorry about that. Please message us, we will fix it for free.', 'माफ गर्नुहोस्। म्यासेज गर्नुहोस्, हामी निःशुल्क मिलाइदिन्छौँ।'),
    draft: null, safe: false },
  { id: 'r4', biz: 'hariyali', who: 'Ram B.', platform: 'Viber', kind: 'message', time: d('18 min', '१८ मिनेट'), tag: 'order',
    msg: d('Bholi ko lagi 3 kg golbheda chaiyo.', 'भोलिको लागि ३ केजी गोलभेडा चाहियो।'),
    order: { item: d('tomatoes', 'गोलभेडा'), unit: d('kg', 'केजी'), qty: 3, price: 80 },
    draft: d('Confirmed: 3 kg tomatoes, Rs. 240. Pick up tomorrow at the haat bazaar.', 'पक्का: ३ केजी गोलभेडा, रु. २४०। भोलि हाटबजारमा लिनुहोस्।'), safe: true },
  { id: 'r5', biz: 'tara', who: 'Puja M.', platform: 'IG', kind: 'comment', time: d('40 min', '४० मिनेट'), tag: 'question',
    msg: d('Keratin ko price kati ho?', 'केराटिनको मूल्य कति हो?'),
    draft: d('Keratin starts at Rs. [X]. We sent you the full price list in a message.', 'केराटिन रु. [X] देखि सुरु हुन्छ। पूरा मूल्य सूची म्यासेजमा पठायौँ।'), safe: true },
  { id: 'r6', biz: 'tara', who: 'Kabita S.', platform: 'FB', kind: 'message', time: d('2 h', '२ घण्टा'), tag: 'complaint', reason: 'medical',
    msg: d('Pregnant chu, hair colour garda safe huncha?', 'गर्भवती छु, कपाल रंगाउँदा सुरक्षित हुन्छ?'),
    safeLine: d('Thank you for asking. Please check with your doctor first, then we can suggest gentle options.', 'सोध्नुभएकोमा धन्यवाद। पहिले डाक्टरसँग सोध्नुहोस्, अनि हामी हल्का विकल्प सुझाउँछौँ।'),
    draft: null, safe: false },
  { id: 'r7', biz: 'expense', who: 'Suman G.', platform: 'FB', kind: 'message', time: d('3 h', '३ घण्टा'), tag: 'complaint', reason: 'refund',
    msg: d('Premium kineko thiye, paisa firta paucha?', 'प्रिमियम किनेको थिएँ, पैसा फिर्ता पाउँछु?'),
    safeLine: d('Sorry for the trouble. Please share your payment ID and we will check it today.', 'असुविधाको लागि माफ गर्नुहोस्। भुक्तानी ID पठाउनुहोस्, आजै हेर्छौँ।'),
    draft: null, safe: false },
  { id: 'r8', biz: 'ipo', who: 'Nabin K.', platform: 'TT', kind: 'comment', time: d('1 h', '१ घण्टा'), tag: 'complaint', reason: 'advice',
    msg: d('Kun share kinda profit huncha?', 'कुन सेयर किन्दा नाफा हुन्छ?'),
    safeLine: d('We share news, not buy or sell advice. Please talk to a licensed broker.', 'हामी समाचार दिन्छौँ, किन्ने-बेच्ने सल्लाह होइन। लाइसेन्स भएको ब्रोकरसँग सोध्नुहोस्।'),
    draft: null, safe: false },
  { id: 'r9', biz: 'me', who: 'Gita P.', platform: 'FB', kind: 'comment', time: d('8 min', '८ मिनेट'), tag: 'question',
    msg: d('Tapai haru kati baje samma khulla hunu huncha?', 'तपाईंहरू कति बजेसम्म खुला हुनुहुन्छ?'),
    draft: d('We are open every day from 9 AM to 7 PM. You are welcome any time!', 'हामी हरेक दिन बिहान ९ देखि बेलुका ७ बजेसम्म खुला छौँ। जुनसुकै बेला आउनुहोस्!'), safe: true },
]

export type DoneItem = { id: string; biz: string; title: L; state: 'posted' | 'approved'; when: L; by: string; from?: ApproveItem }

export const DONE_ITEMS: DoneItem[] = [
  { id: 'd1', biz: 'ipo', title: d('Result day: did you get it?', 'नतिजा: पर्‍यो कि परेन?'), state: 'posted', when: d('Posted 9:02 AM · FB, TT', 'बिहान ९:०२ पोस्ट भयो · FB, TT'), by: 'Rks' },
  { id: 'd2', biz: 'tara', title: d('Thank you, 500 happy clients', '५०० खुसी ग्राहक, धन्यवाद'), state: 'approved', when: d('Goes out 6:00 PM · FB, IG', 'बेलुका ६:०० जान्छ · FB, IG'), by: 'Rks' },
]

export const AGENT_ACTIVITY = [
  { agent: 'planner', text: d('Planned 5 posts for Dashain week', 'दशैँ हप्ताका ५ पोस्ट योजना बनायो'), time: d('8:10 AM', 'बिहान ८:१०') },
  { agent: 'writer', text: d('Wrote Nepali + English captions for 3 posts', '३ पोस्टको नेपाली + अंग्रेजी क्याप्सन लेख्यो'), time: d('8:14 AM', 'बिहान ८:१४') },
  { agent: 'designer', text: d('Made carousel for IPO post in brand colours', 'IPO पोस्टको क्यारोसेल ब्रान्ड रङमा बनायो'), time: d('8:20 AM', 'बिहान ८:२०') },
  { agent: 'editor', text: d('Checked facts (2 sources) and safe claims', 'तथ्य (२ स्रोत) र सुरक्षित दाबी जाँच्यो'), time: d('8:22 AM', 'बिहान ८:२२') },
] as const

export const AGENTS: Record<string, L> = {
  planner: d('Planner', 'योजनाकार'), writer: d('Writer', 'लेखक'), designer: d('Designer', 'डिजाइनर'), editor: d('Editor', 'सम्पादक'),
}

export const TAGS: Record<string, L> = {
  booking: d('Booking', 'बुकिङ'), question: d('Question', 'प्रश्न'), complaint: d('Needs you', 'तपाईं चाहिन्छ'), order: d('Order', 'अर्डर'),
}

/* ---------- Notifications (§6.11) ---------- */
export type NotifLink = { to: 'approve' | 'replies' | 'hub' | 'calendar' | 'insights' | 'done' | 'plans'; id?: string }
export type Notif = {
  id: string; day: 'today' | 'yesterday'; kind: 'action' | 'system'; biz: string | null; icon: string
  tone: 'warn' | 'danger' | 'success' | 'primary' | 'neutral'; unread: boolean; title: L; detail: L; time: L; agent?: string; link: NotifLink
}

export const NOTIFICATIONS: Notif[] = [
  { id: 'n1', day: 'today', kind: 'action', biz: 'ipo', icon: 'file-text', tone: 'warn', unread: true,
    title: d('[Company] IPO post needs approval', '[Company] IPO पोस्ट स्वीकृति चाहिन्छ'),
    detail: d('Goes out in 40 min. Carousel · 5 slides for FB, TT, YT.', '४० मिनेटमा जान्छ। क्यारोसेल · ५ स्लाइड FB, TT, YT।'),
    time: d('9:20 AM', 'बिहान ९:२०'), agent: 'planner', link: { to: 'approve', id: 'a1' } },
  { id: 'n2', day: 'today', kind: 'action', biz: 'tara', icon: 'message-circle', tone: 'warn', unread: true,
    title: d('Anita R. is unhappy with a hair colour', 'अनिता आर. हेयर कलरबाट खुसी हुनुहुन्न'),
    detail: d('Complaint on Facebook. We did not reply for you.', 'Facebook मा गुनासो। हामीले जवाफ दिएनौँ।'),
    time: d('8:55 AM', 'बिहान ८:५५'), agent: 'editor', link: { to: 'replies' } },
  { id: 'n3', day: 'today', kind: 'action', biz: 'tara', icon: 'link-2', tone: 'danger', unread: true,
    title: d('Instagram needs re-login', 'Instagram मा फेरि लगइन चाहिन्छ'),
    detail: d('Posts to Instagram are paused until you sign in again.', 'फेरि लगइन नगरेसम्म Instagram पोस्ट रोकिन्छ।'),
    time: d('8:30 AM', 'बिहान ८:३०'), link: { to: 'hub' } },
  { id: 'n4', day: 'today', kind: 'action', biz: 'ipo', icon: 'shield', tone: 'warn', unread: false,
    title: d('A line was blocked as investment advice', 'एउटा लाइन लगानी सल्लाह भनेर रोकियो'),
    detail: d('"Sure profit" was taken out of the IPO caption. Check the new line.', '"पक्का नाफा" IPO क्याप्सनबाट हटाइयो। नयाँ लाइन हेर्नुहोस्।'),
    time: d('8:22 AM', 'बिहान ८:२२'), agent: 'editor', link: { to: 'approve', id: 'a1' } },
  { id: 'n5', day: 'today', kind: 'system', biz: 'tara', icon: 'calendar', tone: 'primary', unread: true,
    title: d('Planner made 5 posts for Dashain week', 'प्लानरले दशैँ हप्ताका ५ पोस्ट बनायो'),
    detail: d('3 are waiting in Approve. See the week in Calendar.', '३ वटा स्वीकृतिमा छन्। पात्रोमा हप्ता हेर्नुहोस्।'),
    time: d('8:10 AM', 'बिहान ८:१०'), agent: 'planner', link: { to: 'calendar' } },
  { id: 'n6', day: 'today', kind: 'system', biz: 'ipo', icon: 'check-circle', tone: 'success', unread: false,
    title: d('Posted: Result day — did you get it?', 'पोस्ट भयो: नतिजा — पर्‍यो कि परेन?'),
    detail: d('Went out on Facebook and TikTok.', 'Facebook र TikTok मा गयो।'),
    time: d('9:02 AM', 'बिहान ९:०२'), link: { to: 'done' } },
  { id: 'n7', day: 'yesterday', kind: 'action', biz: null, icon: 'activity', tone: 'warn', unread: false,
    title: d('80% of this month’s posts used', 'यो महिनाको ८०% पोस्ट प्रयोग भयो'),
    detail: d('[X] posts left (sample). Upgrade or buy a pack before you run out.', '[X] पोस्ट बाँकी (नमूना)। सकिनुअघि अपग्रेड वा प्याक किन्नुहोस्।'),
    time: d('6:40 PM', 'बेलुका ६:४०'), link: { to: 'plans' } },
  { id: 'n8', day: 'yesterday', kind: 'system', biz: 'hariyali', icon: 'message-circle', tone: 'success', unread: false,
    title: d('4 safe replies sent for you', '४ सुरक्षित जवाफ पठाइयो'),
    detail: d('Price and pick-up questions on Viber.', 'Viber मा मूल्य र लिने ठाउँका प्रश्न।'),
    time: d('5:15 PM', 'बेलुका ५:१५'), agent: 'writer', link: { to: 'replies' } },
  { id: 'n9', day: 'yesterday', kind: 'system', biz: null, icon: 'bar-chart-2', tone: 'primary', unread: false,
    title: d('Your weekly report is ready', 'हप्ताको रिपोर्ट तयार छ'),
    detail: d('Reach went up [X]% (sample). Best time: 7 PM.', 'पहुँच [X]% बढ्यो (नमूना)। राम्रो समय: बेलुका ७।'),
    time: d('8:00 AM', 'बिहान ८:००'), link: { to: 'insights' } },
  { id: 'n10', day: 'yesterday', kind: 'system', biz: 'expense', icon: 'star', tone: 'primary', unread: false,
    title: d('Designer made a Reel cover in brand colours', 'डिजाइनरले ब्रान्ड रङमा रिल कभर बनायो'),
    detail: d('For “Track your Dashain spending”.', '“दशैँको खर्च हिसाब राख्नुहोस्” को लागि।'),
    time: d('7:45 AM', 'बिहान ७:४५'), agent: 'designer', link: { to: 'approve', id: 'a5' } },
  { id: 'n11', day: 'yesterday', kind: 'system', biz: null, icon: 'file', tone: 'neutral', unread: false,
    title: d('Payment received', 'भुक्तानी प्राप्त भयो'),
    detail: d('Rs. [X] via eSewa for this month (sample). Receipt saved in Plan.', 'यो महिनाको रु. [X] eSewa बाट (नमूना)। रसिद प्लानमा छ।'),
    time: d('7:00 AM', 'बिहान ७:००'), link: { to: 'plans' } },
]

/* ---------- Plans and payment (§6.12). Sample prices; yearly = 10 × monthly. ---------- */
export type Plan = { id: string; name: L; price: number | null; sub: L; feats: L[]; bizLimit: number }
export const PLANS: Plan[] = [
  { id: 'free', name: d('Free', 'निःशुल्क'), price: 0, bizLimit: 1, sub: d('Try it with one business', 'एउटा व्यवसायमा चलाएर हेर्नुहोस्'),
    feats: [d('1 business', '१ व्यवसाय'), d('8 posts a month', 'महिनामा ८ पोस्ट'), d('Share yourself', 'आफैँ सेयर'), d('Nepali + English', 'नेपाली + अंग्रेजी')] },
  { id: 'basic', name: d('Basic', 'बेसिक'), price: 499, bizLimit: 1, sub: d('For one shop or salon', 'एउटा पसल वा सैलुनका लागि'),
    feats: [d('1 business', '१ व्यवसाय'), d('30 posts a month', 'महिनामा ३० पोस्ट'), d('Auto-post on schedule', 'तालिकामा आफैँ पोस्ट'), d('Reply helper', 'जवाफ सहायक'), d('Weekly report', 'हप्ताको रिपोर्ट')] },
  { id: 'creator', name: d('Creator', 'क्रिएटर'), price: 1999, bizLimit: 1, sub: d('Video first, more posts', 'भिडियो पहिला, धेरै पोस्ट'),
    feats: [d('1 business', '१ व्यवसाय'), d('60 posts a month', 'महिनामा ६० पोस्ट'), d('Video Studio · 60 min', 'भिडियो स्टुडियो · ६० मिनेट'), d('Subtitles', 'सबटाइटल'), d('Licensed music', 'लाइसेन्स भएको संगीत')] },
  { id: 'agency', name: d('Agency', 'एजेन्सी'), price: 2999, bizLimit: 5, sub: d('Run up to 5 businesses', '५ वटासम्म व्यवसाय चलाउनुहोस्'),
    feats: [d('Up to 5 businesses', '५ वटासम्म व्यवसाय'), d('150 posts a month', 'महिनामा १५० पोस्ट'), d('Business switcher', 'व्यवसाय छान्ने'), d('Team & client roles', 'टिम र ग्राहक भूमिका'), d('Video Studio · 60 min', 'भिडियो स्टुडियो · ६० मिनेट')] },
  { id: 'enterprise', name: d('Enterprise', 'इन्टरप्राइज'), price: null, bizLimit: 50, sub: d('Banks, brands, many approvers', 'बैंक, ब्रान्ड, धेरै स्वीकृतकर्ता'),
    feats: [d('Approval chains', 'स्वीकृति क्रम'), d('Audit trail', 'अडिट ट्रेल'), d('Single sign-on', 'सिंगल साइन-अन'), d('Own support person', 'आफ्नै सहयोगी')] },
]
export const PACKS = [
  { id: 'posts', icon: 'file-text', name: d('10 extra posts', '१० थप पोस्ट'), price: 199 },
  { id: 'video', icon: 'film', name: d('30 video minutes', '३० भिडियो मिनेट'), price: 299 },
  { id: 'credits', icon: 'star', name: d('100 AI credits', '१०० AI क्रेडिट'), price: 149 },
]
export const PAY_METHODS = [
  { id: 'esewa', name: 'eSewa', sub: d('Wallet', 'वालेट'), color: '#41A124', icon: 'credit-card' },
  { id: 'khalti', name: 'Khalti', sub: d('Wallet', 'वालेट'), color: '#5C2D91', icon: 'credit-card' },
  { id: 'connectips', name: 'ConnectIPS', sub: d('Bank account', 'बैंक खाता'), color: '#1D4F91', icon: 'home' },
]

/* ---------- Create / Editor copy per business (data-create.js) ---------- */
export type BizCopy = {
  field: L; options: L[]; cta: L; variants: L[]; hashtags: string[]; risky: L; riskyWhy: L; facts: L
}
export const BIZ_COPY: Record<string, BizCopy> = {
  tara: {
    field: d('Service', 'सेवा'), options: [d('Facial', 'फेसियल'), d('Hair colour', 'हेयर कलर'), d('Bridal makeup', 'ब्राइडल मेकअप')],
    cta: d('Book on Messenger', 'Messenger मा बुक गर्नुहोस्'),
    variants: [d('Festive look', 'चाडको रूप'), d('Book now', 'अहिले बुक'), d('Thank you', 'धन्यवाद')],
    hashtags: ['#TaraBeauty', '#Facial', '#Dashain', '#Kathmandu'],
    risky: d(' Guaranteed pimple-free skin in one visit!', ' एकै पटकमा डन्डिफोर पूरै हट्ने ग्यारेन्टी!'),
    riskyWhy: d('“Guaranteed pimple-free skin” is a medical promise', '“डन्डिफोर हट्ने ग्यारेन्टी” स्वास्थ्य दाबी हो'),
    facts: d('Offer % and dates match your offer sheet', 'छुट % र मिति तपाईंको अफर पानासँग मिल्छ'),
  },
  ipo: {
    field: d('Topic', 'विषय'), options: [d('IPO open', 'IPO खुल्यो'), d('Result day', 'नतिजा'), d('How to apply', 'कसरी भर्ने')],
    cta: d('Apply on Mero Share', 'मेरो सेयरबाट भर्नुहोस्'),
    variants: [d('Clear facts', 'स्पष्ट तथ्य'), d('Deadline', 'अन्तिम दिन'), d('How to apply', 'कसरी भर्ने')],
    hashtags: ['#IPONepal', '#MeroShare', '#NEPSE'],
    risky: d(' Sure profit on listing day!', ' लिस्टिङमा पक्का नाफा!'),
    riskyWhy: d('“Sure profit” is investment advice', '“पक्का नाफा” लगानी सल्लाह हो'),
    facts: d('Dates and units match 2 sources (issue manager + SEBON)', 'मिति र कित्ता २ स्रोतसँग मिल्छ (इस्यु म्यानेजर + सेबोन)'),
  },
  expense: {
    field: d('Feature', 'फिचर'), options: [d('Add expense', 'खर्च थप्ने'), d('Budget', 'बजेट'), d('Reports', 'रिपोर्ट')],
    cta: d('Download free', 'निःशुल्क डाउनलोड'),
    variants: [d('Tip', 'टिप'), d('Try now', 'अहिले चलाउनुहोस्'), d('Thank you', 'धन्यवाद')],
    hashtags: ['#ExpenseBook', '#Budget', '#Dashain'],
    risky: d(' Save Rs. 10,000 every month, guaranteed!', ' हरेक महिना रु. १०,००० बचत पक्का!'),
    riskyWhy: d('“Guaranteed savings” is a money promise', '“पक्का बचत” पैसाको दाबी हो'),
    facts: d('Feature names match the app (v[X])', 'फिचरका नाम एपसँग मिल्छ (v[X])'),
  },
  hariyali: {
    field: d('Product', 'उत्पादन'), options: [d('Tomatoes', 'गोलभेडा'), d('Cauliflower', 'काउली'), d('Eggs', 'अण्डा')],
    cta: d('Call to order', 'अर्डरका लागि फोन गर्नुहोस्'),
    variants: [d('Fresh today', 'आजको ताजा'), d('Order now', 'अर्डर गर्नुहोस्'), d('Thank you', 'धन्यवाद')],
    hashtags: ['#HariyaliKrishi', '#FreshVeg', '#HaatBazaar'],
    risky: d(' Cures acidity, 100% guaranteed!', ' ग्यास्ट्रिक निको पार्छ, १००% ग्यारेन्टी!'),
    riskyWhy: d('“Cures acidity” is a health claim', '“ग्यास्ट्रिक निको” स्वास्थ्य दाबी हो'),
    facts: d('Price matches today’s price list', 'मूल्य आजको मूल्य सूचीसँग मिल्छ'),
  },
  me: {
    field: d('Product', 'उत्पादन'), options: [d('Best seller', 'धेरै बिक्ने'), d('New arrival', 'नयाँ आएको'), d('Offer', 'अफर')],
    cta: d('Message to order', 'अर्डरका लागि म्यासेज गर्नुहोस्'),
    variants: [d('Festive look', 'चाडको रूप'), d('Order now', 'अहिले अर्डर'), d('Thank you', 'धन्यवाद')],
    hashtags: ['#Nepal', '#ShopLocal', '#Offer'],
    risky: d(' Best price in all of Nepal, guaranteed!', ' नेपालभरिमै सबैभन्दा सस्तो, ग्यारेन्टी!'),
    riskyWhy: d('“Best price in Nepal, guaranteed” is a promise we cannot check', '“नेपालभरिमै सस्तो, ग्यारेन्टी” जाँच्न नमिल्ने दाबी हो'),
    facts: d('Price and dates match your offer', 'मूल्य र मिति तपाईंको अफरसँग मिल्छ'),
  },
}

/** Planner suggestions ("From an idea"). */
export const IDEAS: Record<string, { title: L; why: L; format: L }[]> = {
  tara: [
    { title: d('Before / after: Dashain glow facial', 'अघि / पछि: दशैँ ग्लो फेसियल'), why: d('Facial posts got the most saves last month', 'गत महिना फेसियल पोस्ट सबैभन्दा धेरै सेभ भए'), format: d('Carousel · 3', 'क्यारोसेल · ३') },
    { title: d('Meet our stylist: [Name]', 'हाम्रा स्टाइलिस्ट: [Name]'), why: d('Faces build trust; ask for consent first', 'अनुहारले भरोसा बढाउँछ; पहिले अनुमति लिनुहोस्'), format: d('Single image · 4:5', 'एक फोटो · ४:५') },
    { title: d('Tihar mehendi slots open', 'तिहार मेहन्दी स्लट खुला'), why: d('Tihar is in [X] days', 'तिहार [X] दिनमा'), format: d('Story · 9:16', 'स्टोरी · ९:१६') },
  ],
  ipo: [
    { title: d('IPO calendar for this week', 'यो हप्ताको IPO पात्रो'), why: d('[X] issues open this week', 'यो हप्ता [X] इस्यु खुल्छन्'), format: d('Carousel · 5', 'क्यारोसेल · ५') },
    { title: d('Common mistakes in ASBA forms', 'ASBA फारममा हुने गल्ती'), why: d('Many questions in replies this week', 'यो हप्ता जवाफमा धेरै प्रश्न'), format: d('Reel · 0:30', 'रिल · ०:३०') },
    { title: d('Result day: how to check', 'नतिजा कसरी हेर्ने'), why: d('[Company] result on [Date]', '[Company] को नतिजा [Date] मा'), format: d('Single image · 1:1', 'एक फोटो · १:१') },
  ],
  expense: [
    { title: d('Dashain budget in 3 steps', '३ चरणमा दशैँ बजेट'), why: d('Festival spending peaks next week', 'अर्को हप्ता चाडको खर्च बढ्छ'), format: d('Carousel · 4', 'क्यारोसेल · ४') },
    { title: d('Where did my salary go?', 'मेरो तलब कहाँ गयो?'), why: d('Relatable posts get more shares', 'आफ्नै जस्तो लाग्ने पोस्ट धेरै सेयर हुन्छ'), format: d('Reel · 0:20', 'रिल · ०:२०') },
    { title: d('New: monthly report PDF', 'नयाँ: मासिक रिपोर्ट PDF'), why: d('Feature launched [Date]', '[Date] मा फिचर आयो'), format: d('Single image · 4:5', 'एक फोटो · ४:५') },
  ],
  hariyali: [
    { title: d('This week’s fresh vegetables', 'यो हप्ताको ताजा तरकारी'), why: d('Haat bazaar on [Day]', '[Day] मा हाटबजार'), format: d('Single image · 1:1', 'एक फोटो · १:१') },
    { title: d('From our farm to your kitchen', 'हाम्रो खेतदेखि तपाईंको भान्सासम्म'), why: d('Farm videos reach new people', 'खेतका भिडियो नयाँ मान्छेसम्म पुग्छन्'), format: d('Reel · 0:30', 'रिल · ०:३०') },
    { title: d('Bulk order for Tihar', 'तिहारका लागि थोक अर्डर'), why: d('Tihar is in [X] days', 'तिहार [X] दिनमा'), format: d('Story · 9:16', 'स्टोरी · ९:१६') },
  ],
  me: [
    { title: d('Behind the counter: meet the team', 'काउन्टर पछाडि: हाम्रो टिम'), why: d('Faces build trust; ask for consent first', 'अनुहारले भरोसा बढाउँछ; पहिले अनुमति लिनुहोस्'), format: d('Single image · 4:5', 'एक फोटो · ४:५') },
    { title: d('Tihar offer week', 'तिहार अफर हप्ता'), why: d('Tihar is in [X] days', 'तिहार [X] दिनमा'), format: d('Carousel · 3', 'क्यारोसेल · ३') },
    { title: d('3 questions customers ask most', 'ग्राहकले धेरै सोध्ने ३ प्रश्न'), why: d('Many questions in replies this week', 'यो हप्ता जवाफमा धेरै प्रश्न'), format: d('Reel · 0:30', 'रिल · ०:३०') },
  ],
}

export const PAST_POSTS = [
  { id: 'p1', title: d('Teej special offer', 'तीज विशेष अफर'), reach: '4.2k', when: d('2 months ago', '२ महिना अघि') },
  { id: 'p2', title: d('Thank you, 500 happy clients', '५०० खुसी ग्राहक, धन्यवाद'), reach: '3.1k', when: d('3 weeks ago', '३ हप्ता अघि') },
  { id: 'p3', title: d('New Year greeting', 'नयाँ वर्षको शुभकामना'), reach: '2.6k', when: d('6 months ago', '६ महिना अघि') },
]

export const RECENT_DRAFTS = [
  { id: 'rd1', headline: d('Tihar mehendi', 'तिहार मेहन्दी'), title: d('Tihar mehendi slots open', 'तिहार मेहन्दी स्लट खुला'), edited: d('Edited 2 h ago', '२ घण्टा अघि बदलियो'), format: d('Story · 9:16', 'स्टोरी · ९:१६') },
  { id: 'rd2', headline: d('Hair spa week', 'हेयर स्पा हप्ता'), title: d('Hair spa week: [X]% off', 'हेयर स्पा हप्ता: [X]% छुट'), edited: d('Edited yesterday', 'हिजो बदलियो'), format: d('Single image · 4:5', 'एक फोटो · ४:५') },
]

export const VOICE_LINE: Record<string, string> = {
  tara: 'दशैँमा फेसियलमा बीस प्रतिशत छुट, असोज मसान्तसम्म मात्र',
  ipo: '[Company] को आईपीओ आइतबारदेखि खुल्छ, न्यूनतम दस कित्ता',
  expense: 'दशैँको खर्च दुई ट्यापमा राख्नुहोस्, निःशुल्क एप',
  hariyali: 'ताजा गोलभेडा किलोको [X] रुपैयाँ, शनिबार हाटबजारमा',
  me: 'यो हप्ता सबै सामानमा दस प्रतिशत छुट, शनिबारसम्म मात्र',
}

/** Sample AI captions, used when the real ai-caption function has no API key yet. */
export function sampleCaptions(idea: string, bizName: string, lang: 'ne' | 'en') {
  const line = idea.trim() || (lang === 'en' ? 'Something new' : 'केही नयाँ')
  return lang === 'en'
    ? [
        { text: `${line} at ${bizName}! Come early, stock is limited. Message us to order.`, hashtags: ['#Nepal', '#ShopLocal'] },
        { text: `Good news from ${bizName}: ${line}. Valid till [Date]. See you soon!`, hashtags: ['#Offer', '#Kathmandu'] },
        { text: `${line}. Made with care by ${bizName}. Tag a friend who needs this!`, hashtags: ['#MadeInNepal'] },
      ]
    : [
        { text: `${bizName} मा ${line}! छिटो आउनुहोस्, स्टक सीमित छ। अर्डरका लागि म्यासेज गर्नुहोस्।`, hashtags: ['#नेपाल', '#ShopLocal'] },
        { text: `${bizName} बाट खुसीको खबर: ${line}। [Date] सम्म मात्र। चाँडै भेटौँ!`, hashtags: ['#अफर', '#Kathmandu'] },
        { text: `${line}। ${bizName} ले माया गरेर बनाएको। चाहिने साथीलाई ट्याग गर्नुहोस्!`, hashtags: ['#MadeInNepal'] },
      ]
}
