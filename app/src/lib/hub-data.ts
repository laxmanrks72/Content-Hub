// Sample settings for Hub (prototype pages/Hub.jsx): content rules, agents, team, usage.
// Swap for the real tables (business_rules, agent_runs, team_members, usage) later.
import type { L } from './demo-data'

const d = (en: string, ne: string): L => ({ en, ne })

export const RULES: Record<string, [L, boolean][]> = {
  me: [[d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true], [d('Ask me before any offer', 'अफर अघि मलाई सोध्ने'), true], [d('No “best in Nepal” or “guaranteed” claims', '“नेपालमै उत्तम” वा “ग्यारेन्टी” दाबी नगर्ने'), true], [d('Write in Nepali and English', 'नेपाली र अंग्रेजी दुवैमा'), false]],
  tara: [[d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true], [d('No before/after photo without consent', 'सहमति बिना अघि/पछि फोटो नराख्ने'), true], [d('No medical or skin-cure claims', 'औषधि वा छाला निको हुने दाबी नगर्ने'), true], [d('Write in Nepali and English', 'नेपाली र अंग्रेजी दुवैमा'), false]],
  ipo: [[d('No investment advice', 'लगानी सल्लाह नदिने'), true], [d('Add “not investment advice” line', '“यो लगानी सल्लाह होइन” थप्ने'), true], [d('Check dates with 2 sources', 'मिति २ स्रोतसँग जाँच्ने'), true], [d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true]],
  expense: [[d('No “guaranteed savings” claims', '“पक्का बचत” दाबी नगर्ने'), true], [d('Show real app screens only', 'एपको साँचो स्क्रिन मात्र'), true], [d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true]],
  hariyali: [[d('Prices always in रुपैयाँ', 'मूल्य सधैँ रुपैयाँमा'), true], [d('Say “organic” only if certified', 'प्रमाणित भए मात्र “अर्गानिक” भन्ने'), true], [d('Simple Nepali words', 'सजिलो नेपाली शब्द'), true]],
}

export const HUB_AGENTS = [
  { id: 'planner', icon: 'calendar', name: d('Planner', 'प्लानर'), last: d('8:22 AM', 'बिहान ८:२२'), next: d('Sun 7:00 AM', 'आइत बिहान ७:००'), log: d('Planned 6 posts for next week, added Ghatasthapana.', 'अर्को हप्ताका ६ पोस्ट योजना, घटस्थापना थपियो।') },
  { id: 'writer', icon: 'edit-3', name: d('Writer', 'लेखक'), last: d('8:24 AM', 'बिहान ८:२४'), next: d('2:00 PM', 'दिउँसो २:००'), log: d('Wrote 3 captions and 4 reply drafts.', '३ क्याप्सन र ४ जवाफ ड्राफ्ट लेखियो।') },
  { id: 'designer', icon: 'image', name: d('Designer', 'डिजाइनर'), last: d('8:26 AM', 'बिहान ८:२६'), next: d('2:05 PM', 'दिउँसो २:०५'), log: d('Made 2 carousels in your brand colours.', 'ब्रान्ड रङमा २ क्यारोसेल बनाइयो।') },
  { id: 'editor', icon: 'shield', name: d('Editor', 'एडिटर'), last: d('8:27 AM', 'बिहान ८:२७'), next: d('2:10 PM', 'दिउँसो २:१०'), log: d('Checked 5 drafts, 1 claim fixed.', '५ ड्राफ्ट जाँचियो, १ दाबी सच्याइयो।') },
]

export const ROLES: Record<string, L> = { owner: d('Owner', 'मालिक'), approver: d('Approver', 'स्वीकृतकर्ता'), editor: d('Editor', 'सम्पादक'), client: d('Client', 'ग्राहक') }
export const TEAM: [string, string, L][] = [
  ['[Name]', 'approver', d('Can approve posts', 'पोस्ट स्वीकृत गर्न सक्छ')],
  ['[Name]', 'editor', d('Can edit, not approve', 'सम्पादन, स्वीकृति होइन')],
]

export const USAGE: [L, number, number][] = [[d('Posts', 'पोस्ट'), 12, 60], [d('Video minutes', 'भिडियो मिनेट'), 18, 60], [d('AI credits', 'AI क्रेडिट'), 140, 300]]

export const SAMPLE_ACCOUNTS: Record<string, string> = {
  tara: '@tarabeauty, @tara.beauty', ipo: '@iponepal', expense: '@dailybook', hariyali: '@hariyalikrishi',
}
