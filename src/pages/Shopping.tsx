import { Link } from 'react-router';
import { Check, X } from 'lucide-react';
import { lineAmount, shoppingLines, type Line } from '../../shared/shopping';
import { useI18n } from '../lib/i18n';
import { clearList, putDishes, removeDish, setGot, useList } from '../lib/list';
import { useTitle } from '../lib/title';
import { ClearButton } from '../components/ClearButton';
import { DishThumb } from '../components/DishThumb';
import { SendButton } from '../components/SendButton';
import { Servings } from '../components/Servings';

export function Shopping() {
  const { t, lang, people } = useI18n();
  const { dishes, got } = useList();
  useTitle(t('list'));
  if (!dishes.length) {
    return (
      <div className="page pt-10">
        <h1 className="text-3xl sm:text-4xl">{t('list')}</h1>
        <div className="mt-7 rounded-xl border border-line p-6"><p className="text-xl font-bold">{t('noList')}</p><p className="mt-1 max-w-[60ch] text-stem">{t('noListHelp')}</p><Link to="/food" className="btn btn-main mt-5">{t('seeAll')}</Link></div>
      </div>
    );
  }

  const name = (x: { km: string; en: string }) => (lang === 'km' ? x.km || x.en : x.en || x.km);
  const dishName = (recipe: string) => { const d = dishes.find((x) => x.recipe === recipe)!; return name({ km: d.nameKm, en: d.nameEn }); };
  const lines = shoppingLines(dishes);
  const groups = [{ title: t('toBuy'), lines: lines.filter((l) => !l.staple) }, { title: t('atHome'), lines: lines.filter((l) => l.staple) }].filter((g) => g.lines.length);

  /** Sends what is still missing, for example to somebody who is already at the market. */
  const text = () => [
    t('list'), dishes.map((d) => `${dishName(d.recipe)} (${people(d.servings)})`).join(', '),
    ...groups.map((g) => ({ ...g, lines: g.lines.filter((l) => !got.includes(l.key)) })).filter((g) => g.lines.length)
      .map((g) => `\n${g.title}\n${g.lines.map((l) => `- ${name(l)}: ${lineAmount(l, lang) || t('toTaste')}`).join('\n')}`),
  ].join('\n');

  const row = (l: Line) => {
    const on = got.includes(l.key);
    return (
      <li key={l.key} className="border-b border-line">
        <label className="grid cursor-pointer grid-cols-[1.6rem_1fr_auto] items-start gap-x-3 py-2.5">
          <input type="checkbox" checked={on} onChange={(e) => setGot(l.key, e.target.checked)} className="peer sr-only" />
          <span aria-hidden className={`mt-0.5 grid size-6 place-items-center rounded-md border-[1.5px] border-leaf peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-turmeric ${on ? 'bg-leaf text-rice' : 'bg-[#fffdf6]'}`}>{on && <Check size={17} strokeWidth={3} />}</span>
          <span>
            <span className={`font-semibold ${on ? 'text-stem line-through' : ''}`}>{name(l)}</span>
            {dishes.length > 1 && <span className="block text-sm leading-relaxed text-stem">{l.recipes.map(dishName).join(', ')}</span>}
          </span>
          <span className={`max-w-[11rem] text-right tabular-nums ${on ? 'text-stem line-through' : ''}`}>{lineAmount(l, lang) || t('toTaste')}</span>
        </label>
      </li>
    );
  };

  return (
    <div className="page pt-10">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <h1 className="text-3xl sm:text-4xl">{t('list')}</h1>
        <SendButton text={text} send={t('sendList')} copy={t('copyList')} />
      </div>
      <div className="mt-7 grid gap-x-12 gap-y-10 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section>
          <h2 className="text-xl">{t('listDishes')}</h2>
          <ul className="mt-3 border-t border-line">
            {dishes.map((d) => (
              <li key={d.recipe} className="flex items-center gap-x-4 border-b border-line py-3">
                <Link to={`/food/${d.slug}`} tabIndex={-1} aria-hidden className="max-[359px]:hidden"><DishThumb dish={d} /></Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/food/${d.slug}`} className="font-bold hover:underline">{dishName(d.recipe)}</Link>
                  <div className="mt-1 w-fit"><Servings value={d.servings} name={dishName(d.recipe)} onChange={(servings) => putDishes([{ ...d, servings }])} /></div>
                </div>
                <button className="no-print grid size-11 place-items-center rounded-lg text-stem hover:bg-husk" aria-label={`${t('remove')}: ${dishName(d.recipe)}`} onClick={() => removeDish(d.recipe)}><X size={20} aria-hidden /></button>
              </li>
            ))}
          </ul>
          <p className="no-print mt-4"><Link className="link" to="/food">{t('addDishes')}</Link></p>
        </section>
        <div className="space-y-10">
          {groups.map((g) => (
            <section key={g.title}>
              <div className="flex items-baseline justify-between gap-4"><h2 className="text-xl">{g.title}</h2><p className="tabular-nums text-stem">{g.lines.filter((l) => got.includes(l.key)).length} / {g.lines.length}</p></div>
              <ul className="mt-3 border-t border-line">{g.lines.map(row)}</ul>
            </section>
          ))}
          <div className="no-print">
            <p className="max-w-[55ch] text-sm text-stem">{t('listHere')}</p>
            <div className="mt-2"><ClearButton label={t('clearList')} ask={t('clearAsk')} onClear={clearList} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
