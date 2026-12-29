import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ExternalLink, Share2, ShoppingBasket } from 'lucide-react';
import { amountText, scaleQuantity } from '../../shared/units';
import { photoCredit, postSite } from '../../shared/photos';
import { imageUrl, type FoodDetail, type FoodImage, type Recipe } from '../../shared/types';
import { useData } from '../lib/api';
import { putDishes, useList } from '../lib/list';
import { useTitle } from '../lib/title';
import { sourceText } from '../../shared/sources';
import { LEVELS, MEAL_NAMES, SPICE, Text, useI18n } from '../lib/i18n';
import { BowlArt, clothFor } from '../components/BowlArt';
import { Servings } from '../components/Servings';
import { RateDish, SaveButton } from '../components/Social';
import { cloth, DishGrid, DishPhoto, LoadError } from '../components/ui';

function Credit({ image }: { image: FoodImage }) {
  const { t } = useI18n();
  const { author, source, licence, licenceUrl, site } = photoCredit(image.key, image.credit);
  if (!source) return `${t('photo')}: ${author}`;
  return (
    <>
      {t('photo')}: <a className="link" href={source} target="_blank" rel="noreferrer">{author}</a>,{' '}
      {licenceUrl ? <a className="link" href={licenceUrl} target="_blank" rel="noreferrer">{licence}</a> : licence}, {site}
    </>
  );
}

export function Food() {
  const { slug = '' } = useParams();
  const { t, lang, pair } = useI18n();
  const { data: food, error, reload } = useData<FoodDetail>(`/api/foods/${encodeURIComponent(slug)}`);
  const [broken, setBroken] = useState<string | null>(null); // Key of a photo that could not be loaded.
  const [photo, setPhoto] = useState(0);
  const [chosen, setChosen] = useState(0);
  const [copied, setCopied] = useState(false);
  const title = food ? (lang === 'km' ? food.nameKm || food.nameEn : food.nameEn || food.nameKm) : null;
  useTitle(title);

  if (error) {
    return (
      <div className="page py-16">
        {error.status === 404
          ? <><h1 className="text-3xl">{t('dishNotFound')}</h1><Link to="/food" className="btn btn-main mt-6">{t('seeAll')}</Link></>
          : <LoadError retry={reload} />}
      </div>
    );
  }
  if (!food) return <div role="status" className="page grid gap-8 py-10 md:grid-cols-2"><span className="sr-only">{t('loading')}</span><div className="aspect-square rounded-xl bg-husk" /><div className="h-40 rounded-xl bg-husk" /></div>;

  const recipe = food.recipes[chosen] ?? food.recipes[0];
  const image = food.images[photo];
  const second = lang === 'km' ? food.nameKm && food.nameEn : food.nameEn && food.nameKm;

  const share = async () => {
    const url = `${location.origin}/food/${food.slug}`;
    try {
      if (navigator.share) { await navigator.share({ title: title ?? 'Mhob', url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* the person closed the share sheet */ }
  };

  return (
    <article className="page pt-6 sm:pt-10">
      <div className="grid gap-x-12 gap-y-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <figure>
            <div className="krama aspect-[5/4] overflow-hidden rounded-xl md:aspect-square" style={cloth(clothFor(food.category.slug))}>
              <DishPhoto src={image ? imageUrl(image.key) : null} alt={image?.altText || title || ''} className="size-full object-cover" onBroken={() => setBroken(image?.key ?? null)}>
                <BowlArt slug={food.slug} category={food.category.slug} className="size-full p-[4%]" />
              </DishPhoto>
            </div>
            <figcaption className="mt-2 text-sm text-stem">{image && broken !== image.key ? image.credit && <Credit image={image} /> : t('drawing')}</figcaption>
            {food.photoLink && (
              <p className="no-print mt-3">
                <a className="btn btn-line" href={food.photoLink} target="_blank" rel="noreferrer"><ExternalLink size={18} className="shrink-0" aria-hidden /><span>{t('photoAt')} {postSite(food.photoLink)}</span></a>
                {food.photoLinkBy && <span className="mt-1 block text-sm text-stem">{t('photoBy')} {food.photoLinkBy}</span>}
              </p>
            )}
          </figure>
          {food.images.length > 1 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {food.images.map((im, i) => (
                <button key={im.id} onClick={() => setPhoto(i)} aria-pressed={i === photo} aria-label={`${t('photo')} ${i + 1}`}
                  className={`size-16 overflow-hidden rounded-lg border-[3px] ${i === photo ? 'border-leaf' : 'border-transparent'}`}>
                  <img src={imageUrl(im.key, 'thumb')} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-[2rem] sm:text-5xl"><Text km={food.nameKm} en={food.nameEn} /></h1>
          {second && <p lang={lang === 'km' ? 'en' : 'km'} className="mt-1 text-xl text-stem">{second}</p>}
          <p className="mt-4 max-w-[60ch] text-lg"><Text km={food.descriptionKm} en={food.descriptionEn} /></p>
          <Facts recipe={recipe} food={food} />
          <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1">
            <Link className="link" to={`/food?category=${food.category.slug}`}>{lang === 'km' ? food.category.nameKm : food.category.nameEn}</Link>
            {food.mealTypes.map((m) => <Link key={m} className="link" to={`/food?meal=${m}`}>{pair(MEAL_NAMES[m])}</Link>)}
          </p>
          <div className="no-print mt-5 flex flex-wrap gap-3">
            <SaveButton slug={food.slug} />
            <button className="btn btn-line" onClick={() => void share()}><Share2 size={18} aria-hidden /><span aria-live="polite">{copied ? t('copied') : t('share')}</span></button>
          </div>
          <RateDish slug={food.slug} rating={food} />
          {food.isSample && <p className="mt-6 max-w-[60ch] rounded-xl bg-husk px-4 py-3 text-[0.98rem]">{t('sampleNote')}</p>}
        </div>
      </div>

      {food.recipes.length > 1 && (
        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label={t('versions')}>
          {food.recipes.map((r, i) => (
            <button key={r.id} onClick={() => setChosen(i)} aria-pressed={r === recipe} className={`btn ${r === recipe ? 'btn-main' : 'btn-line'}`}>
              {r.nameKm || r.nameEn ? <Text km={r.nameKm} en={r.nameEn} /> : `${t('version')} ${i + 1}`}
            </button>
          ))}
        </div>
      )}
      <RecipeBody key={recipe.id} recipe={recipe} food={food} />

      {!!food.related.length && (
        <section className="no-print mt-20"><h2 className="mb-5 text-2xl">{t('related')}</h2><DishGrid foods={food.related} /></section>
      )}
    </article>
  );
}

function Facts({ recipe, food }: { recipe: Recipe; food: FoodDetail }) {
  const { t, pair, minutes } = useI18n();
  const facts: Array<[string, string]> = [
    [t('prep'), minutes(recipe.prepMinutes)],
    [t('cook'), minutes(recipe.cookMinutes)],
    [t('total'), minutes(recipe.prepMinutes + recipe.cookMinutes)],
    [t('level'), pair(LEVELS[recipe.difficulty])],
  ];
  if (food.spiciness !== null) facts.push([t('spice'), pair(SPICE[food.spiciness])]);
  if (food.region) facts.push([t('region'), food.region]);
  return (
    <dl className="mt-6 grid grid-cols-3 gap-x-5 border-t border-line">
      {facts.map(([k, v]) => <div key={k} className="border-b border-line py-2.5"><dt className="text-sm text-stem">{k}</dt><dd className="leading-snug font-bold">{v}</dd></div>)}
    </dl>
  );
}

/** Puts this recipe on the shopping list for the chosen number of servings. */
function AddToList({ recipe, food, servings }: { recipe: Recipe; food: FoodDetail; servings: number }) {
  const { t, people } = useI18n();
  const listed = useList().dishes.find((d) => d.recipe === recipe.id);
  const add = () => putDishes([{
    slug: food.slug, recipe: recipe.id, nameKm: food.nameKm, nameEn: food.nameEn, category: food.category.slug,
    image: food.images[0] ? imageUrl(food.images[0].key, 'thumb') : null, base: recipe.servings, servings,
    ingredients: recipe.ingredients.map((i) => ({ km: i.ingredientKm, en: i.ingredientEn, quantity: i.quantity, unit: i.unit })),
  }]);
  return (
    <div className="no-print mt-4 flex flex-wrap items-center gap-x-5 gap-y-2" aria-live="polite">
      {listed?.servings !== servings && <button className="btn btn-main" onClick={add}><ShoppingBasket size={19} aria-hidden />{listed ? `${t('changeInList')} ${people(servings)}` : t('addToList')}</button>}
      {listed && <Link className="link font-semibold" to="/list">{t('inList')} ({people(listed.servings)})</Link>}
    </div>
  );
}

function RecipeBody({ recipe, food }: { recipe: Recipe; food: FoodDetail }) {
  const { t, lang } = useI18n();
  const [servings, setServings] = useState(recipe.servings);
  return (
    <div className="mt-12 grid gap-x-12 gap-y-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl">{t('ingredients')}</h2>
          <Servings value={servings} onChange={setServings} />
        </div>
        <AddToList recipe={recipe} food={food} servings={servings} />
        <ul className="mt-4 border-t border-line">
          {recipe.ingredients.map((i, n) => {
            const amount = i.quantity === null ? t('toTaste')
              : amountText(scaleQuantity(i.quantity, recipe.servings, servings), i.unit, lang);
            return (
              <li key={n} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-2">
                <div>
                  <span className="font-semibold"><Text km={i.ingredientKm} en={i.ingredientEn} /></span>
                  {(i.noteKm || i.noteEn) && <span className="block text-[0.95rem] leading-relaxed text-stem"><Text km={i.noteKm} en={i.noteEn} /></span>}
                  {(i.substituteKm || i.substituteEn) && <span className="block text-[0.95rem] leading-relaxed text-stem">{t('or')} <Text km={i.substituteKm} en={i.substituteEn} /></span>}
                </div>
                <span className="text-right tabular-nums">{amount}</span>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl">{t('steps')}</h2>
        <ol className="mt-5 space-y-6">
          {recipe.steps.map((s, n) => (
            <li key={n} className="grid grid-cols-[2.75rem_1fr] text-lg">
              <span lang="en" className="font-display text-2xl leading-[1.3] text-chilli" aria-hidden>{n + 1}</span>
              <p className="max-w-[60ch]"><Text km={s.textKm} en={s.textEn} /></p>
            </li>
          ))}
        </ol>
        {(recipe.tipsKm || recipe.tipsEn) && (
          <div className="mt-8 rounded-xl bg-leaf-soft px-5 py-4"><h3 className="font-sans text-lg font-bold">{t('tips')}</h3><p className="mt-1 max-w-[60ch]"><Text km={recipe.tipsKm} en={recipe.tipsEn} /></p></div>
        )}
        {recipe.source && <p className="mt-6 text-sm text-stem">{t('source')}: {sourceText(recipe.source, lang)}</p>}
      </section>
    </div>
  );
}
