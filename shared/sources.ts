/** Credit lines used on many recipes. The stored text is English. The Khmer is shown on Khmer pages. */
export const MENU_SOURCE = 'Daily menu shared by Sean. Amounts and steps written for Mhob, checked by a home cook but not yet kitchen-tested';
export const MHOB_SOURCE = 'Written for Mhob. Checked by a home cook but not yet kitchen-tested';
export const NIPH_SOURCE = 'Nutrition Laboratory, School of Public Health, NIPH (2025), adapted from the Nham cookbook. Checked by a home cook';
export const COOKBOOK_SOURCE = 'Based on the Khmer cookbook by Long Saving, digitized by the Buddhist Institute and eLibrary of Cambodia. Amounts and times written for Mhob, checked by a home cook but not yet kitchen-tested';
export const COOKBOOK_NEW_SOURCE = 'Based on the Khmer cookbook by Long Saving, digitized by the Buddhist Institute and eLibrary of Cambodia. Amounts and times written for Mhob, not yet checked by a cook';
/** The 190 dishes that the site owner reviewed on 28 December 2026. */
export const COOKBOOK_REVIEWED_SOURCE = 'Based on the Khmer cookbook by Long Saving, digitized by the Buddhist Institute and eLibrary of Cambodia. Amounts and times written for Mhob, reviewed by Sean but not yet kitchen-tested';

const KHMER: Record<string, string> = {
  [MENU_SOURCE]: 'ម៉ឺនុយប្រចាំថ្ងៃ ចែករំលែកដោយ Sean។ បរិមាណ និងវិធីធ្វើសរសេរដោយ Mhob បានពិនិត្យដោយអ្នកចម្អិនតាមផ្ទះ ប៉ុន្តែមិនទាន់បានចម្អិនសាកល្បងទេ។',
  [MHOB_SOURCE]: 'សរសេរដោយ Mhob។ បានពិនិត្យដោយអ្នកចម្អិនតាមផ្ទះ ប៉ុន្តែមិនទាន់បានចម្អិនសាកល្បងទេ។',
  [NIPH_SOURCE]: 'មន្ទីរពិសោធន៍អាហារូបត្ថម្ភ សាលាសុខភាពសាធារណៈ NIPH (2025) កែសម្រួលពីសៀវភៅ Nham។ បានពិនិត្យដោយអ្នកចម្អិនតាមផ្ទះ។',
  [COOKBOOK_SOURCE]: 'ផ្អែកតាមសៀវភៅធ្វើម្ហូបរបស់ ឡុង សាវីង ដែលពុទ្ធសាសនបណ្ឌិត្យ និង eLibrary of Cambodia បានធ្វើជាឌីជីថល។ បរិមាណ និងរយៈពេលសរសេរដោយ Mhob បានពិនិត្យដោយអ្នកចម្អិនតាមផ្ទះ ប៉ុន្តែមិនទាន់បានចម្អិនសាកល្បងទេ។',
  [COOKBOOK_NEW_SOURCE]: 'ផ្អែកតាមសៀវភៅធ្វើម្ហូបរបស់ ឡុង សាវីង ដែលពុទ្ធសាសនបណ្ឌិត្យ និង eLibrary of Cambodia បានធ្វើជាឌីជីថល។ បរិមាណ និងរយៈពេលសរសេរដោយ Mhob មិនទាន់បានពិនិត្យដោយអ្នកចម្អិនទេ។',
  [COOKBOOK_REVIEWED_SOURCE]: 'ផ្អែកតាមសៀវភៅធ្វើម្ហូបរបស់ ឡុង សាវីង ដែលពុទ្ធសាសនបណ្ឌិត្យ និង eLibrary of Cambodia បានធ្វើជាឌីជីថល។ បរិមាណ និងរយៈពេលសរសេរដោយ Mhob បានពិនិត្យដោយ Sean ប៉ុន្តែមិនទាន់បានចម្អិនសាកល្បងទេ។',
};
export const sourceText = (source: string, lang: 'km' | 'en') => (lang === 'km' && KHMER[source]) || source;
