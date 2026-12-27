import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { MEALS } from '../../shared/meals';
import type { Category, FoodCard, FoodList, IngredientOption } from '../../shared/types';
import { api, useData } from '../lib/api';
import { useTitle } from '../lib/title';
import { MEAL_NAMES, useI18n } from '../lib/i18n';
import { TimeOptions } from '../components/Suggestions';
import { DishGrid, GridSkeleton, LoadError, Select } from '../components/ui';

const FILTERS = ['q', 'category', 'meal', 'ingredient', 'maxMinutes'];

export function Library() {
  const { t, lang, pair } = useI18n();
  useTitle(t('library'));
  const [params, setParams] = useSearchParams();
  const get = (k: string) => params.get(k) ?? '';
  const set = (k: string, v: string) => setParams((p) => { if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });

  // Wait until typing pauses before searching.
  const [q, setQ] = useState(get('q'));
  const inUrl = get('q');
  useEffect(() => { setQ((now) => (now.trim() === inUrl ? now : inUrl)); }, [inUrl]);
  useEffect(() => {
    if (q.trim() === inUrl) return;
    const timer = setTimeout(() => set('q', q.trim()), 300);
    return () => clearTimeout(timer);
  }, [q]);

  const path = `/api/foods?${new URLSearchParams(FILTERS.filter(get).map((k) => [k, get(k)]))}`;
  const list = useData<FoodList>(path);
  const categories = useData<Category[]>('/api/categories');
  const ingredients = useData<IngredientOption[]>('/api/ingredients');

  const [extra, setExtra] = useState<{ path: string; items: FoodCard[]; page: number }>({ path, items: [], page: 1 });
  const more = extra.path === path ? extra : { path, items: [], page: 1 };
  const [moreFailed, setMoreFailed] = useState(false);
  const loadMore = async () => {
    setMoreFailed(false);
    try {
      const next = await api<FoodList>(`${path}&page=${more.page + 1}`);
      setExtra({ path, items: [...more.items, ...next.items], page: more.page + 1 });
    } catch { setMoreFailed(true); }
  };
  const items = [...(list.data?.items ?? []), ...more.items];
  const name = (v: { nameKm: string; nameEn: string }) => (lang === 'km' ? v.nameKm || v.nameEn : v.nameEn || v.nameKm);

  return (
    <div className="page pt-10">
      <h1 className="text-3xl sm:text-4xl">{t('library')}</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
        <label className="col-span-2 lg:col-span-1">
          <span className="mb-1 block text-sm font-semibold text-stem">{t('search')}</span>
          <input type="search" className="field" placeholder={t('searchHint')} value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <Select label={t('type')} value={get('category')} onChange={(v) => set('category', v)}>
          <option value="">{t('allCategories')}</option>
          {categories.data?.map((c) => <option key={c.slug} value={c.slug}>{name(c)}</option>)}
        </Select>
        <Select label={t('meal')} value={get('meal')} onChange={(v) => set('meal', v)}>
          <option value="">{t('allMeals')}</option>
          {MEALS.map((m) => <option key={m} value={m}>{pair(MEAL_NAMES[m])}</option>)}
        </Select>
        <Select label={t('ingredient')} value={get('ingredient')} onChange={(v) => set('ingredient', v)}>
          <option value="">{t('allIngredients')}</option>
          {ingredients.data?.map((i) => <option key={i.id} value={i.id}>{name(i)}</option>)}
        </Select>
        <Select label={t('time')} value={get('maxMinutes')} onChange={(v) => set('maxMinutes', v)}><TimeOptions /></Select>
      </div>

      <div className="mt-4 flex min-h-8 items-center gap-5 text-stem" aria-live="polite">
        {list.data && <span>{lang === 'km' ? `${list.data.total} មុខ` : `${list.data.total} ${list.data.total === 1 ? 'dish' : 'dishes'}`}</span>}
        {FILTERS.some(get) && <button className="link font-semibold" onClick={() => { setQ(''); setParams({}, { replace: true }); }}>{t('clear')}</button>}
      </div>

      <div className={`mt-5 transition-opacity ${list.loading && list.data ? 'opacity-60' : ''}`}>
        {list.error ? <LoadError retry={list.reload} />
          : !list.data ? <GridSkeleton />
          : items.length ? <DishGrid foods={items} />
          : <div className="rounded-xl border border-line p-6"><p className="text-xl font-bold">{t('none')}</p><p className="mt-1 text-stem">{t('noneHelp')}</p></div>}
      </div>
      {moreFailed && <p role="alert" className="mt-6 text-chilli">{t('loadError')}</p>}
      {list.data && items.length < list.data.total && <button className="btn btn-line mt-10" onClick={() => void loadMore()}>{t('more')}</button>}
    </div>
  );
}
