import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search } from 'lucide-react';
import type { Category, FoodList } from '../../shared/types';
import { useData } from '../lib/api';
import { useTitle } from '../lib/title';
import { useI18n } from '../lib/i18n';
import { BowlArt, clothFor } from '../components/BowlArt';
import { InstallCard } from '../components/Install';
import { Suggestions } from '../components/Suggestions';
import { cloth, DishGrid, GridSkeleton, LoadError } from '../components/ui';

export function Home() {
  const { t, lang } = useI18n();
  useTitle(null);
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const foods = useData<FoodList>('/api/foods');
  const categories = useData<Category[]>('/api/categories');
  const items = foods.data?.items ?? [];
  const featured = items.filter((f) => f.isFeatured).slice(0, 4);
  const others = items.filter((f) => !featured.includes(f)).slice(0, 8);

  return (
    <>
      <h1 className="sr-only">Mhob ម្ហូប</h1>
      <Suggestions />
      <div className="page">
        <InstallCard />
        <form role="search" className="mt-10 flex max-w-2xl gap-2" onSubmit={(e) => { e.preventDefault(); void navigate(`/food?q=${encodeURIComponent(q.trim())}`); }}>
          <label className="min-w-0 flex-1"><span className="sr-only">{t('search')}</span>
            <input type="search" className="field min-h-13 text-lg" placeholder={t('searchHint')} value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <button className="btn btn-main min-h-13"><Search size={20} aria-hidden /><span className="max-sm:sr-only">{t('search')}</span></button>
        </form>

        {!!categories.data?.length && (
          <section className="mt-14">
            <h2 className="text-2xl">{t('categories')}</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-5">
              {categories.data.filter((c) => c.count > 0).map((c) => (
                <li key={c.slug} className="border-b border-line">
                  <Link to={`/food?category=${c.slug}`} className="group flex items-center gap-3 py-2.5">
                    <span className="krama krama-soft size-12 shrink-0 rounded-full p-1" style={cloth(clothFor(c.slug))}><BowlArt slug={`category-${c.slug}`} category={c.slug} /></span>
                    <span className="leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">{lang === 'km' ? c.nameKm : c.nameEn}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-14">
          <h2 className="mb-5 text-2xl">{t('featured')}</h2>
          {foods.error ? <LoadError retry={foods.reload} />
            : !foods.data ? <GridSkeleton count={4} />
            : items.length ? <DishGrid foods={featured.length ? featured : items.slice(0, 4)} /> : <p>{t('emptyLibrary')}</p>}
        </section>
        {!!others.length && featured.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-2xl">{t('recent')}</h2>
            <DishGrid foods={others} />
          </section>
        )}
        <Link to="/food" className="btn btn-line mt-10">{t('seeAll')}</Link>
      </div>
    </>
  );
}
