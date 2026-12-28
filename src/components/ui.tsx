import { useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import type { FoodCard } from '../../shared/types';
import { Text, useI18n } from '../lib/i18n';
import { BowlArt, clothFor } from './BowlArt';
import { Average, HeartButton } from './Social';

export const cloth = (color: string) => ({ '--cloth': color }) as CSSProperties;

/** A dish photo. If it cannot be loaded, the drawing is shown instead. */
export function DishPhoto({ src, alt = '', lazy, className, onBroken, children }: { src: string | null; alt?: string; lazy?: boolean; className: string; onBroken?: () => void; children: ReactNode }) {
  const [broken, setBroken] = useState<string | null>(null);
  if (!src || broken === src) return children;
  return <img src={src} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" onError={() => { setBroken(src); onBroken?.(); }} className={className} />;
}

export function DishTile({ food }: { food: FoodCard }) {
  const { t, minutes, lang } = useI18n();
  const second = lang === 'km' ? food.nameEn : food.nameKm;
  const first = lang === 'km' ? food.nameKm : food.nameEn;
  return (
    <div className="relative">
      <Link to={`/food/${food.slug}`} className="group block">
        <div className="krama krama-soft aspect-square overflow-hidden rounded-xl" style={cloth(clothFor(food.category))}>
          <DishPhoto src={food.image} lazy className="size-full object-cover">
            <BowlArt slug={food.slug} category={food.category} className="size-full p-[9%] transition-transform duration-300 group-hover:rotate-6" />
          </DishPhoto>
        </div>
        <p className="mt-3 text-lg leading-snug font-bold group-hover:underline group-hover:underline-offset-4"><Text km={food.nameKm} en={food.nameEn} /></p>
        {first && second && <p lang={lang === 'km' ? 'en' : 'km'} className="text-[0.95rem] leading-relaxed text-stem">{second}</p>}
        <p className="text-[0.95rem] text-stem">
          {minutes(food.totalMinutes)}{food.stars !== null && <span className="ml-3"><Average {...food} /></span>}
          {food.isSample && <span className="ml-2 rounded bg-husk px-1.5 py-0.5 text-xs font-medium">{t('sample')}</span>}
        </p>
      </Link>
      <HeartButton slug={food.slug} name={first || second} />
    </div>
  );
}

export function DishGrid({ foods }: { foods: FoodCard[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {foods.map((f) => <li key={f.slug}><DishTile food={f} /></li>)}
    </ul>
  );
}

export function GridSkeleton({ count = 8 }: { count?: number }) {
  const { t } = useI18n();
  return (
    <div role="status" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      <span className="sr-only">{t('loading')}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i}><div className="aspect-square rounded-xl bg-husk" /><div className="mt-3 h-5 w-3/4 rounded bg-husk" /></div>
      ))}
    </div>
  );
}

export function LoadError({ retry }: { retry: () => void }) {
  const { t } = useI18n();
  return (
    <div role="alert" className="rounded-xl border border-line p-6">
      <p>{t('loadError')}</p>
      <button className="btn btn-line mt-3" onClick={retry}>{t('retry')}</button>
    </div>
  );
}

export function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-sm font-semibold text-stem">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>{children}</select>
    </label>
  );
}
