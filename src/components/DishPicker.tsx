import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Meal } from '../../shared/meals';
import type { FoodCard, FoodList } from '../../shared/types';
import { useData } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useMe } from '../lib/me';
import type { PlanDish } from '../lib/plan';
import { LoadError } from './ui';
import { DishThumb } from './DishThumb';

/** A window for choosing one dish. It starts with saved dishes, then dishes that suit the meal. */
export function DishPicker({ title, meal, onPick, onClose }: { title: string; meal: Meal; onPick: (d: PlanDish) => void; onClose: () => void }) {
  const { t, lang, minutes } = useI18n();
  const { user } = useMe();
  const dialog = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    // On a phone this would open the keyboard over the list.
    if (matchMedia('(pointer: fine)').matches) search.current?.focus();
  }, []);
  useEffect(() => { const timer = setTimeout(() => setQ(text.trim()), 300); return () => clearTimeout(timer); }, [text]);
  const saved = useData<FoodCard[]>(user ? '/api/me/saved' : null);
  const found = useData<FoodList>(`/api/foods?${new URLSearchParams(q ? { q } : { meal })}`);
  const mine = q ? [] : saved.data ?? [];
  const others = (found.data?.items ?? []).filter((f) => !mine.some((m) => m.slug === f.slug));

  const rows = (foods: FoodCard[]) => (
    <ul>
      {foods.map((f) => {
        const [first, second] = lang === 'km' ? [f.nameKm || f.nameEn, f.nameKm && f.nameEn] : [f.nameEn || f.nameKm, f.nameEn && f.nameKm];
        return (
          <li key={f.slug} className="border-b border-line">
            <button className="flex w-full items-center gap-4 py-2.5 text-left hover:bg-husk" onClick={() => onPick(f)}>
              <DishThumb dish={f} />
              <span className="min-w-0"><span className="block leading-snug font-bold">{first}</span><span className="block text-sm text-stem">{second && <span lang={lang === 'km' ? 'en' : 'km'}>{second}, </span>}{minutes(f.totalMinutes)}</span></span>
            </button>
          </li>
        );
      })}
    </ul>
  );
  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="pick-title" className="m-auto h-[min(44rem,calc(100dvh-2rem))] max-h-none w-[min(34rem,calc(100vw-2rem))] max-w-none flex-col overflow-hidden rounded-xl bg-rice text-ink backdrop:bg-ink/50 open:flex">
      <div className="border-b border-line p-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <h2 id="pick-title" className="text-xl">{title}</h2>
          <button className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-stem hover:bg-husk" aria-label={t('close')} onClick={() => dialog.current?.close()}><X size={22} aria-hidden /></button>
        </div>
        <input ref={search} type="search" className="field mt-2" aria-label={t('search')} placeholder={t('searchHint')} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-5" aria-busy={found.loading}>
        {!!mine.length && <><h3 className="pt-4 font-sans font-bold text-stem">{t('saved')}</h3>{rows(mine)}<h3 className="pt-6 font-sans font-bold text-stem">{t('library')}</h3></>}
        {found.error ? <div className="pt-5"><LoadError retry={found.reload} /></div>
          : !found.data ? <p role="status" className="py-6 text-stem">{t('loading')}…</p>
          : others.length || mine.length ? rows(others)
          : <p className="py-6">{t('none')}. {t('noneHelp')}</p>}
      </div>
    </dialog>
  );
}
