import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Dices, RefreshCw } from 'lucide-react';
import { MEALS, mealAt, type Meal } from '../../shared/meals';
import type { Reason } from '../../shared/recommend';
import type { TodayResult } from '../../shared/types';
import { api, recentDishes, rememberDishes } from '../lib/api';
import { MEAL_NAMES, MEAL_NOW, Text, useI18n } from '../lib/i18n';
import { BowlArt } from './BowlArt';
import { cloth, DishPhoto, LoadError, Select } from './ui';

/** The cloth changes with the time of day. */
const MEAL_CLOTH: Record<Meal | 'late', string> = {
  breakfast: '#8A5A0B', lunch: '#A83226', snack: '#2F6B4A', dinner: '#2F4470', late: '#3B3357',
};

function useReason() {
  const { lang, pair, minutes } = useI18n();
  return (r: Reason): string => {
    const km = lang === 'km';
    switch (r.code) {
      case 'meal': return km ? `សមជា${pair(MEAL_NAMES[r.meal])}` : `Good for ${MEAL_NAMES[r.meal][1].toLowerCase()}`;
      case 'quick': return km ? `ឆ្អិនក្នុង ${minutes(r.minutes)}` : `Ready in ${minutes(r.minutes)}`;
      case 'withinLimit': return km ? `មិនលើស ${minutes(r.minutes)}` : `Under your ${minutes(r.minutes)} limit`;
      case 'slow': return km ? `ត្រូវការ ${minutes(r.minutes)} គួរចាប់ផ្ដើមពីព្រលឹម` : `Takes ${minutes(r.minutes)}, so start early`;
      case 'notRecent': return km ? 'មិនទាន់បានណែនាំថ្មីៗនេះ' : 'Not suggested to you recently';
      case 'featured': return km ? 'ម្ហូបពេញនិយម' : 'A Khmer favourite';
      case 'surprise': return km ? 'ជ្រើសដោយចៃដន្យ' : 'Picked at random';
    }
  };
}

/** The home page has room for two reasons, so it leaves out the obvious one. */
function shortList(reasons: Reason[], full: boolean) {
  if (full) return reasons;
  const useful = reasons.filter((r) => r.code !== 'meal');
  return (useful.length ? useful : reasons).slice(0, 2);
}

/** Dishes laid out on a krama, the way a shared meal looks from above. */
export function Suggestions({ full = false }: { full?: boolean }) {
  const { t, pair } = useI18n();
  const reason = useReason();
  const [meal, setMeal] = useState<Meal | null>(() => mealAt(new Date()));
  const [limit, setLimit] = useState('');
  const [result, setResult] = useState<TodayResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const latest = useRef(0);

  const load = useCallback(async (options: { surprise?: boolean } = {}) => {
    if (!meal) { setResult(null); return; }
    const call = ++latest.current;
    setBusy(true);
    setFailed(false);
    try {
      const q = new URLSearchParams({ meal, maxMinutes: limit, recent: recentDishes().join(','), surprise: options.surprise ? '1' : '' });
      const next = await api<TodayResult>(`/api/today?${q}`);
      if (call !== latest.current) return;
      setResult(next);
      rememberDishes(next.items.map((i) => i.slug));
    } catch {
      if (call === latest.current) setFailed(true);
    } finally {
      if (call === latest.current) setBusy(false);
    }
  }, [meal, limit]);
  useEffect(() => { void load(); }, [load]);

  const Title = full ? 'h1' : 'h2';
  const color = MEAL_CLOTH[meal ?? 'late'];
  const items = result?.items ?? [];

  return (
    <section style={{ ...cloth(color), background: color }} className="text-rice transition-colors duration-500">
      <div className="page pt-8 pb-6 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <Title className="text-[1.9rem] sm:text-5xl">{meal ? pair(MEAL_NOW[meal]) : t('todayTitle')}</Title>
          <div className="flex flex-wrap gap-2">
            {MEALS.map((m) => (
              <button key={m} onClick={() => setMeal(m)} aria-pressed={meal === m}
                className={`min-h-11 rounded-lg px-4 leading-normal font-semibold ${meal === m ? 'bg-rice text-ink' : 'bg-black/20 hover:bg-black/35'}`}>
                {pair(MEAL_NAMES[m])}
              </button>
            ))}
          </div>
        </div>
        {!meal && <p className="mt-4 text-lg">{t('lateNight')}</p>}
      </div>

      {meal && (
        <div className="krama">
          <div className="page py-8 sm:py-10" aria-live="polite" aria-busy={busy}>
            {failed ? <div className="rounded-xl bg-rice text-ink"><LoadError retry={() => void load()} /></div>
              : result && !items.length ? <p className="rounded-xl bg-rice p-6 text-ink">{t('noneToday')}</p>
              : (
                <ul className={`grid min-h-64 gap-x-6 gap-y-8 ${items.length === 1 ? 'mx-auto max-w-md' : 'sm:grid-cols-3'} ${busy ? 'opacity-60' : ''} transition-opacity`}>
                  {items.map((f, i) => (
                    <li key={f.slug}>
                      <Link to={`/food/${f.slug}`} className="group flex items-center gap-4 text-ink sm:block">
                        <div className={`w-[42%] shrink-0 sm:mx-auto sm:w-full ${i === 1 && items.length === 3 ? 'sm:max-w-[19rem]' : 'sm:max-w-[16.5rem] sm:pt-6'}`}>
                          <DishPhoto src={f.image} className="aspect-square w-full rounded-full border-[7px] border-[#fffdf5] object-cover shadow-[6px_9px_0_rgb(29_42_32/0.18)]">
                            <BowlArt slug={f.slug} category={f.category} className="w-full transition-transform duration-500 group-hover:rotate-12" />
                          </DishPhoto>
                        </div>
                        <div className="min-w-0 flex-1 rounded-xl bg-rice px-4 py-3 sm:mt-3 sm:text-center">
                          <h3 className="font-sans text-xl leading-snug font-bold group-hover:underline group-hover:underline-offset-4"><Text km={f.nameKm} en={f.nameEn} /></h3>
                          <p className="mt-1 text-[0.95rem] leading-relaxed text-stem">
                            {shortList(f.reasons, full).map((r) => <span key={r.code} className="block">{reason(r)}</span>)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
          </div>
        </div>
      )}

      {meal && (
        <div className="page flex flex-wrap items-end gap-3 py-4">
          <button className="btn bg-rice text-ink hover:bg-white" disabled={busy} onClick={() => void load()}><RefreshCw size={18} aria-hidden />{t('otherIdeas')}</button>
          <button className="btn bg-black/20 hover:bg-black/35" disabled={busy} onClick={() => void load({ surprise: true })}><Dices size={20} aria-hidden />{t('surprise')}</button>
          {full && (
            <div className="w-full text-ink sm:ml-auto sm:w-64 [&_span]:text-rice">
              <Select label={t('time')} value={limit} onChange={setLimit}><TimeOptions /></Select>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function TimeOptions() {
  const { t, lang, minutes } = useI18n();
  return (
    <>
      <option value="">{t('anyTime')}</option>
      {[20, 30, 45, 60, 90].map((n) => <option key={n} value={n}>{lang === 'km' ? `មិនលើស ${minutes(n)}` : `Up to ${minutes(n)}`}</option>)}
    </>
  );
}
