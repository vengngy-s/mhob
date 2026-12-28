/** Credit lines used on many recipes. The stored text is English. The Khmer is shown on Khmer pages. */
export const MENU_SOURCE = 'Daily menu shared by Sean. Amounts and steps written for Mhob, checked by a home cook but not yet kitchen-tested';
export const MHOB_SOURCE = 'Written for Mhob. Checked by a home cook but not yet kitchen-tested';
export const NIPH_SOURCE = 'Nutrition Laboratory, School of Public Health, NIPH (2025), adapted from the Nham cookbook. Checked by a home cook';

const KHMER: Record<string, string> = {
  [MENU_SOURCE]: 'ម៉ឺនុយប្រចាំថ្ងៃ ចែករំលែកដោយ Sean។ បរិមាណ និងវិធីធ្វើសរសេរដោយ Mhob បានពិនិត្យដោយអ្នកចម្អិនតាមផ្ទះ ប៉ុន្តែមិនទាន់បានចម្អិនសាកល្បងទេ។',
  [MHOB_SOURCE]: 'សរសេរដោយ Mhob។ បានពិនិត្យដោយអ្នកចម្អិនតាមផ្ទះ ប៉ុន្តែមិនទាន់បានចម្អិនសាកល្បងទេ។',
  [NIPH_SOURCE]: 'មន្ទីរពិសោធន៍អាហារូបត្ថម្ភ សាលាសុខភាពសាធារណៈ NIPH (2025) កែសម្រួលពីសៀវភៅ Nham។ បានពិនិត្យដោយអ្នកចម្អិនតាមផ្ទះ។',
};
export const sourceText = (source: string, lang: 'km' | 'en') => (lang === 'km' && KHMER[source]) || source;
