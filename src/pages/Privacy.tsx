import { useI18n } from '../lib/i18n';
import { useTitle } from '../lib/title';

const ISSUES = 'https://github.com/vengngy-s/mhob/issues';

const TEXT: Array<{ title: [string, string]; points: Array<[string, string]> }> = [
  { title: ['ពេលមិនបានចូលគណនី', 'Without signing in'], points: [
    ['អ្នកអាចមើលរូបមន្តទាំងអស់ដោយមិនបាច់មានគណនី។ យើងមិនប្រើការផ្សាយពាណិជ្ជកម្ម ឬឧបករណ៍តាមដានទេ។', 'You can read every recipe without an account. We use no advertising and no tracking tools.'],
    ['ភាសាដែលអ្នកជ្រើស ម្ហូបដែលទើបណែនាំ ផែនការម្ហូប បញ្ជីទិញឥវ៉ាន់ និងរូបមន្តដែលធ្លាប់បើក ត្រូវរក្សាទុកក្នុងឧបករណ៍របស់អ្នកប៉ុណ្ណោះ។', 'Your language choice, recently suggested dishes, meal plan, shopping list and copies of recipes you open stay on your own device.'],
    ['រូបថតខ្លះផ្ទុកមកពី Wikimedia Commons និង Flickr ដូច្នេះគេហទំព័រទាំងនោះអាចឃើញអាសយដ្ឋានអ៊ីនធឺណិតរបស់អ្នក។', 'Some photos load from Wikimedia Commons and Flickr, so those sites can see your internet address.'],
  ] },
  { title: ['ពេលចូលគណនីដោយ Google', 'When you sign in with Google'], points: [
    ['យើងរក្សាទុកឈ្មោះ អ៊ីមែល និងតំណរូបប្រវត្តិរូប Google របស់អ្នក។ យើងមិនឃើញពាក្យសម្ងាត់របស់អ្នកទេ។', 'We keep your name, email address and the link to your Google profile picture. We never see your password.'],
    ['យើងរក្សាទុកម្ហូបដែលអ្នករក្សាទុក និងផ្កាយដែលអ្នកដាក់។ អ្នកផ្សេងឃើញតែមធ្យមភាគ និងចំនួនអ្នកវាយតម្លៃ មិនឃើញឈ្មោះអ្នកទេ។', 'We keep the dishes you save and the stars you give. Other people see only the average and the number of ratings, never your name.'],
    ['ដើម្បីរក្សាការចូលគណនីឱ្យមានសុវត្ថិភាព យើងប្រើខូគីមួយ ហើយរក្សាទុកអាសយដ្ឋានអ៊ីនធឺណិត និងប្រភេទកម្មវិធីរុករករបស់អ្នក។', 'To keep you signed in safely, we use a cookie and store your internet address and browser type.'],
  ] },
  { title: ['កន្លែងរក្សាទុក និងការចែករំលែក', 'Where it is kept'], points: [
    ['ទិន្នន័យស្ថិតនៅលើសេវា Neon (សិង្ហបុរី) និង Cloudflare ដែលដំណើរការគេហទំព័រនេះ។ យើងមិនលក់ទិន្នន័យទេ។', 'The data is held by Neon (Singapore) and Cloudflare, the services that run this site. We do not sell it.'],
  ] },
  { title: ['លុបទិន្នន័យរបស់អ្នក', 'Deleting your data'], points: [
    ['បើកទំព័រ “ម្ហូបរក្សាទុក” រួចចុច “លុបគណនី”។ ឈ្មោះ អ៊ីមែល ម្ហូបរក្សាទុក និងការវាយតម្លៃរបស់អ្នក នឹងត្រូវលុបភ្លាមៗ។', 'Open “Saved dishes” and choose “Delete account”. Your name, email, saved dishes and ratings are deleted at once.'],
  ] },
];

export function Privacy() {
  const { t, pair, lang } = useI18n();
  useTitle(t('privacy'));
  return (
    <div className="page pt-10">
      <h1 className="text-3xl sm:text-4xl">{t('privacy')}</h1>
      {TEXT.map((part) => (
        <section key={part.title[1]} className="mt-9 max-w-[65ch]">
          <h2 className="text-xl">{pair(part.title)}</h2>
          {part.points.map((p) => <p key={p[1]} className="mt-3">{pair(p)}</p>)}
        </section>
      ))}
      <p className="mt-9 max-w-[65ch]">{lang === 'km' ? 'មានសំណួរ? ' : 'Questions? '}<a className="link" href={ISSUES} target="_blank" rel="noreferrer">{lang === 'km' ? 'សរសេរមកយើងនៅលើ GitHub' : 'Write to us on GitHub'}</a></p>
      <p className="mt-3 text-sm text-stem">{lang === 'km' ? 'ធ្វើបច្ចុប្បន្នភាព៖ ២៨ ធ្នូ ២០២៦' : 'Updated 28 December 2026'}</p>
    </div>
  );
}
