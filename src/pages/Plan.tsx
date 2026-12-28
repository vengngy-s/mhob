import { useState } from 'react';
import { Link } from 'react-router';
import { Plus, RefreshCw, ShoppingBasket, Sparkles, X } from 'lucide-react';
import { MEALS, type Meal } from '../../shared/meals';
import { isOver } from '../../shared/plan';
import type { ListDish } from '../../shared/shopping';
import type { FoodCard } from '../../shared/types';
import { api } from '../lib/api';
import { MEAL_NAMES, useI18n } from '../lib/i18n';
import { putDishes } from '../lib/list';
import { clearPlan, dayKey, nextDays, setMeals, setPeople, toggleMeal, usePlan, type PlanDish } from '../lib/plan';
import { useTitle } from '../lib/title';
import { ClearButton } from '../components/ClearButton';
import { DishPicker } from '../components/DishPicker';
import { DishThumb } from '../components/DishThumb';
import { SendButton } from '../components/SendButton';
import { Servings } from '../components/Servings';

/** Only as wide as the number of meals needs. Written out so Tailwind can find the names. */
const COLUMNS: Record<number, string> = { 1: '', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-2' };

export function Plan() {
  const { t, lang, pair, date, people } = useI18n();
  const plan = usePlan();
  const [picking, setPicking] = useState<{ date: string; meal: Meal; title: string } | null>(null);
  const [busy, setBusy] = useState(''); // Which button is working.
  const [failed, setFailed] = useState(false);
  const [sent, setSent] = useState(0);
  useTitle(t('plan'));

  const days = nextDays().map((d, i) => ({ key: dayKey(d), label: i === 0 ? t('todayShort') : i === 1 ? t('tomorrow') : '', name: date(d) }));
  const slots = days.flatMap((d) => plan.meals.map((meal) => ({ date: d.key, meal, dishes: plan.days[d.key]?.[meal] ?? [] })));
  const planned = slots.flatMap((s) => s.dishes);
  const hour = new Date().getHours();
  // Nobody needs an idea for a lunch that has passed.
  const empty = slots.filter((s) => !s.dishes.length && !(s.date === days[0].key && isOver(s.meal, hour)));
  const name = (d: PlanDish) => (lang === 'km' ? d.nameKm || d.nameEn : d.nameEn || d.nameKm);

  const run = async (what: string, work: () => Promise<void>) => {
    setBusy(what);
    setFailed(false);
    setSent(0);
    try { await work(); } catch { setFailed(true); } finally { setBusy(''); }
  };
  const suggest = (meals: Meal[]) => api<Array<FoodCard | null>>(`/api/plan?${new URLSearchParams({ meals: meals.join(','), used: [...new Set(planned.map((d) => d.slug))].join(',') })}`);
  const fill = () => run('fill', async () => {
    const found = await suggest(empty.map((s) => s.meal));
    setMeals(empty.flatMap((s, i) => (found[i] ? [{ date: s.date, meal: s.meal, dishes: [found[i]] }] : [])));
  });
  const swap = (slot: (typeof slots)[number], at: number) => run(`${slot.date}${slot.meal}${at}`, async () => {
    const [other] = await suggest([slot.meal]);
    if (other) setMeals([{ ...slot, dishes: slot.dishes.map((d, i) => (i === at ? other : d)) }]);
  });
  const shop = () => run('shop', async () => {
    const times = new Map<string, number>();
    for (const d of planned) times.set(d.slug, (times.get(d.slug) ?? 0) + 1);
    const recipes = await api<ListDish[]>(`/api/shopping?dishes=${[...times.keys()].join(',')}`);
    putDishes(recipes.map((r) => ({ ...r, servings: plan.people * times.get(r.slug)! })));
    setSent(recipes.length);
  });
  const text = () => [
    `${t('plan')} (${people(plan.people)})`,
    ...days.flatMap((d) => {
      const meals = slots.filter((s) => s.date === d.key && s.dishes.length);
      return meals.length ? [`\n${d.name}`, ...meals.map((s) => `- ${pair(MEAL_NAMES[s.meal])}: ${s.dishes.map(name).join(', ')}`)] : [];
    }),
  ].join('\n');

  return (
    <div className="page pt-10">
      <h1 className="text-3xl sm:text-4xl">{t('plan')}</h1>
      <p className="mt-2 max-w-[60ch] text-stem">{t('planHelp')}</p>
      <div className="no-print mt-6 flex flex-wrap items-end gap-x-10 gap-y-5">
        <div>
          <p id="plan-meals" className="mb-1 text-sm font-semibold text-stem">{t('planMeals')}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="plan-meals">
            {MEALS.map((m) => <button key={m} aria-pressed={plan.meals.includes(m)} onClick={() => toggleMeal(m)} className={`btn border-[1.5px] border-leaf ${plan.meals.includes(m) ? 'btn-main' : 'btn-line'}`}>{pair(MEAL_NAMES[m])}</button>)}
          </div>
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold text-stem">{t('planPeople')}</p>
          <Servings value={plan.people} onChange={setPeople} />
        </div>
      </div>
      <div className="no-print mt-6 flex flex-wrap items-center gap-3">
        {!!empty.length && <button className={`btn ${planned.length ? 'btn-line' : 'btn-main'}`} disabled={!!busy} onClick={() => void fill()}><Sparkles size={18} aria-hidden />{planned.length ? t('fillPlan') : t('suggestPlan')}</button>}
        {!!planned.length && <button className="btn btn-main" disabled={!!busy} onClick={() => void shop()}><ShoppingBasket size={19} aria-hidden />{t('planToList')}</button>}
        {!!planned.length && <SendButton text={text} send={t('sendPlan')} copy={t('copyPlan')} className="btn-line" />}
      </div>
      <div aria-live="polite">
        {!!sent && <p className="mt-4 w-fit rounded-lg bg-leaf-soft px-4 py-2.5">{lang === 'km' ? `បានដាក់ ${sent} មុខក្នុងបញ្ជីទិញឥវ៉ាន់។` : `${sent} ${sent === 1 ? 'dish is' : 'dishes are'} on your shopping list.`} <Link className="link font-semibold" to="/list">{t('openList')}</Link></p>}
        {failed && <p className="mt-4 font-semibold text-chilli">{t('loadError')}</p>}
      </div>

      <ol className="mt-7 border-t border-line">
        {days.map((d) => (
          <li key={d.key} className="grid gap-x-8 gap-y-3 border-b border-line py-5 md:grid-cols-[9.5rem_1fr]">
            <h2 className="font-sans text-lg leading-snug font-bold md:pt-2">{d.label && <span className="block text-chilli">{d.label}</span>}{d.name}</h2>
            <div className={`grid gap-x-6 gap-y-4 ${COLUMNS[plan.meals.length]}`}>
              {slots.filter((s) => s.date === d.key).map((s) => {
                const where = `${d.name}, ${pair(MEAL_NAMES[s.meal])}`;
                return (
                  <section key={s.meal} aria-label={where} className={s.dishes.length ? '' : 'print:hidden'}>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-sans text-sm font-semibold text-stem">{pair(MEAL_NAMES[s.meal])}</h3>
                      <button className="no-print grid size-11 place-items-center rounded-lg text-leaf hover:bg-leaf-soft" aria-label={`${t('addDish')}: ${where}`} onClick={() => setPicking({ date: s.date, meal: s.meal, title: where })}><Plus size={21} aria-hidden /></button>
                    </div>
                    {s.dishes.length ? (
                      <ul className="space-y-2">
                        {s.dishes.map((dish, i) => (
                          <li key={`${dish.slug}${i}`} className={`flex items-center gap-3 ${busy === `${s.date}${s.meal}${i}` ? 'opacity-50' : ''}`}>
                            <Link to={`/food/${dish.slug}`} className="group flex min-w-0 flex-1 items-center gap-3"><DishThumb dish={dish} /><span className="min-w-0 leading-snug font-bold group-hover:underline">{name(dish)}</span></Link>
                            <span className="no-print flex shrink-0 text-stem">
                              <button className="grid h-11 w-9 place-items-center rounded-lg hover:bg-husk" disabled={!!busy} aria-label={`${t('swapDish')}: ${name(dish)}`} onClick={() => void swap(s, i)}><RefreshCw size={18} aria-hidden /></button>
                              <button className="grid h-11 w-9 place-items-center rounded-lg hover:bg-husk" aria-label={`${t('remove')}: ${name(dish)}`} onClick={() => setMeals([{ ...s, dishes: s.dishes.filter((_, n) => n !== i) }])}><X size={19} aria-hidden /></button>
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-stem">{t('noDishYet')}</p>}
                  </section>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
      <p className="no-print mt-6 text-sm text-stem">{t('planHere')}</p>
      {!!planned.length && <div className="mt-2"><ClearButton label={t('clearPlan')} ask={t('clearPlanAsk')} onClear={() => { clearPlan(); setSent(0); }} /></div>}

      {picking && (
        <DishPicker title={picking.title} meal={picking.meal} onClose={() => setPicking(null)} onPick={(dish) => {
          const now = plan.days[picking.date]?.[picking.meal] ?? [];
          if (!now.some((x) => x.slug === dish.slug)) setMeals([{ ...picking, dishes: [...now, dish] }]);
          setSent(0);
          setPicking(null);
        }} />
      )}
    </div>
  );
}
