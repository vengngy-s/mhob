import { Heart, Star } from 'lucide-react';
import type { Rating } from '../../shared/types';
import { useI18n } from '../lib/i18n';
import { useMe } from '../lib/me';

const STARS = [1, 2, 3, 4, 5];

/** The heart on a dish card. The card itself is a link, so this sits beside it, not inside. */
export function HeartButton({ slug, name }: { slug: string; name: string }) {
  const { t } = useI18n();
  const { saved, save } = useMe();
  const on = saved.includes(slug);
  return (
    <button aria-pressed={on} aria-label={`${t('save')}: ${name}`} onClick={() => void save(slug, !on)}
      className="no-print absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-rice text-chilli hover:bg-husk">
      <Heart size={21} aria-hidden fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export function SaveButton({ slug }: { slug: string }) {
  const { t } = useI18n();
  const { saved, save } = useMe();
  const on = saved.includes(slug);
  return (
    <button aria-pressed={on} className="btn btn-line" onClick={() => void save(slug, !on)}>
      <Heart size={18} aria-hidden className="text-chilli" fill={on ? 'currentColor' : 'none'} />{on ? t('savedDone') : t('save')}
    </button>
  );
}

/** "★ 4.5 (12)". Shows nothing until somebody has rated the dish. */
export function Average({ stars, ratings }: Rating) {
  const { t } = useI18n();
  if (stars === null) return null;
  return (
    <span className="whitespace-nowrap">
      <Star size={15} aria-hidden fill="currentColor" className="mr-1 inline align-[-0.1em] text-turmeric" />
      <span className="sr-only">{t('average')} </span><span className="font-semibold text-ink">{stars.toFixed(1)}</span> ({ratings})
    </span>
  );
}

export function RateDish({ slug, rating }: { slug: string; rating: Rating }) {
  const { t, lang } = useI18n();
  const { rated, rate, fresh } = useMe();
  const mine = rated[slug] ?? 0;
  const now = fresh[slug] ?? rating;
  return (
    <section className="no-print mt-6" aria-labelledby="rate-title">
      <h2 id="rate-title" className="font-sans text-base font-bold">{mine ? t('yourRating') : t('rateThis')}</h2>
      <div className="flex flex-wrap items-center gap-x-4">
        <div className="-ml-2 flex" role="group" aria-labelledby="rate-title">
          {STARS.map((n) => (
            <button key={n} aria-pressed={n === mine} aria-label={lang === 'km' ? `ផ្កាយ ${n}` : `${n} ${n === 1 ? 'star' : 'stars'}`} onClick={() => void rate(slug, n)}
              className={`grid size-11 place-items-center ${n <= mine ? 'text-turmeric' : 'text-stem hover:text-turmeric'}`}>
              <Star size={27} strokeWidth={1.6} aria-hidden fill={n <= mine ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <p className="text-stem" aria-live="polite">{now.stars === null ? t('noRatings') : <Average {...now} />}</p>
        {!!mine && <button className="link text-sm" onClick={() => void rate(slug, null)}>{t('removeRating')}</button>}
      </div>
    </section>
  );
}
