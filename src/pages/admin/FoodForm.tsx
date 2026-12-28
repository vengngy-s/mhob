import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { MEALS, type Meal } from '../../../shared/meals';
import { UNIT_KEYS, UNITS, type Unit } from '../../../shared/units';
import { imageUrl, type Difficulty, type FoodImage, type Recipe, type Status } from '../../../shared/types';
import { api, useData } from '../../lib/api';
import { shrinkPhoto } from '../../lib/photo';
import { LoadError } from '../../components/ui';
import { Field, Input, useAction } from './parts';

interface AdminFood {
  id: string; slug: string; nameKm: string; nameEn: string; descriptionKm: string; descriptionEn: string; categorySlug: string;
  mealTypes: Meal[]; region: string; spiciness: number | null; tags: string[]; status: Status; isFeatured: boolean; isSample: boolean; photoLink: string; photoLinkBy: string;
  images: FoodImage[]; recipes: Recipe[];
}
const EMPTY: AdminFood = {
  id: '', slug: '', nameKm: '', nameEn: '', descriptionKm: '', descriptionEn: '', categorySlug: '', mealTypes: [], region: '',
  spiciness: null, tags: [], status: 'draft', isFeatured: false, isSample: false, photoLink: '', photoLinkBy: '', images: [], recipes: [],
};

export function FoodForm() {
  const { id = 'new' } = useParams();
  const { data, error, reload } = useData<AdminFood>(id === 'new' ? null : `/api/admin/foods/${id}`);
  if (error) return error.status === 404 ? <p>This dish was not found. <Link className="link" to="/admin">Back to dishes</Link></p> : <LoadError retry={reload} />;
  const food = id === 'new' ? EMPTY : data;
  if (!food) return <p role="status">Loading…</p>;
  return (
    <>
      <Details key={food.id || 'new'} food={food} />
      {food.id && <><Photos food={food} reload={reload} /><Recipes food={food} reload={reload} /></>}
    </>
  );
}

function Details({ food }: { food: AdminFood }) {
  const navigate = useNavigate();
  const categories = useData<Array<{ slug: string; nameEn: string }>>('/api/admin/categories');
  const [f, setF] = useState(food);
  const [tags, setTags] = useState(food.tags.join(', '));
  const { run, busy, note } = useAction();
  const set = <K extends keyof AdminFood>(k: K, v: AdminFood[K]) => setF((x) => ({ ...x, [k]: v }));

  const save = () => run(async () => {
    const body = { ...f, tags: tags.split(',').map((x) => x.trim()).filter(Boolean) };
    if (food.id) { await api(`/api/admin/foods/${food.id}`, { method: 'PUT', body }); return 'Saved. Public pages update within a minute.'; }
    const created = await api<{ id: string }>('/api/admin/foods', { body });
    void navigate(`/admin/dishes/${created.id}`, { replace: true });
  });
  const remove = () => {
    if (!confirm(`Delete "${f.nameEn || f.nameKm}" with all its recipes and photos? This cannot be undone.`)) return;
    void run(async () => { await api(`/api/admin/foods/${food.id}`, { method: 'DELETE' }); void navigate('/admin'); });
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl">{food.id ? f.nameEn || f.nameKm : 'Add a dish'}</h2>
        {food.id && food.status === 'published' && <Link className="link" to={`/food/${food.slug}`}>View on site</Link>}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Input km label="Khmer name" value={f.nameKm} onChange={(v) => set('nameKm', v)} />
        <Input label="English name" value={f.nameEn} onChange={(v) => set('nameEn', v)} />
        <Input km long label="Khmer description" value={f.descriptionKm} onChange={(v) => set('descriptionKm', v)} />
        <Input long label="English description" value={f.descriptionEn} onChange={(v) => set('descriptionEn', v)} />
        <Field label="Category">
          <select className="field" required value={f.categorySlug} onChange={(e) => set('categorySlug', e.target.value)}>
            <option value="">Choose a category</option>
            {categories.data?.map((c) => <option key={c.slug} value={c.slug}>{c.nameEn}</option>)}
          </select>
        </Field>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold text-stem">Meals</legend>
          <div className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-1">
            {MEALS.map((m) => <Check key={m} label={m[0].toUpperCase() + m.slice(1)} checked={f.mealTypes.includes(m)}
              onChange={(on) => set('mealTypes', MEALS.filter((x) => (x === m ? on : f.mealTypes.includes(x))))} />)}
          </div>
        </fieldset>
        <Input label="Region, if known" value={f.region} onChange={(v) => set('region', v)} />
        <Field label="Heat">
          <select className="field" value={f.spiciness ?? ''} onChange={(e) => set('spiciness', e.target.value === '' ? null : Number(e.target.value))}>
            <option value="">Not known</option>{['Not spicy', 'Mild', 'Spicy', 'Very spicy'].map((x, i) => <option key={x} value={i}>{x}</option>)}
          </select>
        </Field>
        <Input label="Link to a photo post" hint="A public post on Facebook, Instagram, TikTok or YouTube. We only link to it." value={f.photoLink} onChange={(v) => set('photoLink', v)} />
        <Input label="Page or person who posted it" value={f.photoLinkBy} onChange={(v) => set('photoLinkBy', v)} />
        <Input label="Tags" hint="Separate with commas. Add other spellings here so search finds them." value={tags} onChange={setTags} />
        <Field label="Status">
          <select className="field" value={f.status} onChange={(e) => set('status', e.target.value as Status)}><option value="draft">Draft</option><option value="published">Published</option></select>
        </Field>
      </div>
      <div className="mt-4 flex flex-wrap gap-6">
        <Check label="Feature on the home page" checked={f.isFeatured} onChange={(v) => set('isFeatured', v)} />
        <Check label="Sample data, not checked by a cook" checked={f.isSample} onChange={(v) => set('isSample', v)} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button className="btn btn-main" disabled={busy}>{food.id ? 'Save dish' : 'Add dish'}</button>
        {food.id && <button type="button" className="btn btn-danger" disabled={busy} onClick={remove}>Delete dish</button>}
        {note}
      </div>
      {!food.id && <p className="mt-3 text-stem">You can add photos and recipes after this step.</p>}
    </form>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex items-center gap-2"><input type="checkbox" className="size-5 accent-leaf" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
}

function Photos({ food, reload }: { food: AdminFood; reload: () => void }) {
  const { run, busy, note } = useAction();
  const [file, setFile] = useState<File | null>(null);
  const [credit, setCredit] = useState('');
  const [allowed, setAllowed] = useState(false);
  const [inputKey, setInputKey] = useState(0);
  const upload = () => run(async () => {
    if (!file) throw new Error('Choose a photo first.');
    const form = new FormData();
    form.set('full', await shrinkPhoto(file, 1400), 'full.jpg');
    form.set('thumb', await shrinkPhoto(file, 560), 'thumb.jpg');
    form.set('altText', food.nameEn || food.nameKm);
    form.set('credit', credit);
    await api(`/api/admin/foods/${food.id}/images`, { form });
    setFile(null); setAllowed(false); setInputKey((k) => k + 1);
    reload();
    return 'Photo added.';
  });
  const change = (path: string, method: string) => run(async () => { await api(path, { method }); reload(); });
  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="text-2xl">Photos</h2>
      {!food.images.length && <p className="mt-2 text-stem">No photos yet. The site shows a drawing until you add one.</p>}
      <ul className="mt-4 flex flex-wrap gap-4">
        {food.images.map((i) => (
          <li key={i.id} className="w-40">
            <img src={imageUrl(i.key, 'thumb')} alt={i.altText} className="aspect-square w-full rounded-lg object-cover" />
            <div className="flex items-center justify-between">
              {i.isMain ? <span className="py-2 text-sm font-semibold">Main photo</span> : <button className="link py-2 text-sm" disabled={busy} onClick={() => void change(`/api/admin/images/${i.id}/main`, 'POST')}>Make main</button>}
              <button className="btn btn-danger px-2!" aria-label="Delete photo" disabled={busy} onClick={() => { if (confirm('Delete this photo? This cannot be undone.')) void change(`/api/admin/images/${i.id}`, 'DELETE'); }}><Trash2 size={18} /></button>
            </div>
          </li>
        ))}
      </ul>
      <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); void upload(); }}>
        <Field label="Add a photo"><input key={inputKey} type="file" accept="image/*" className="field" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></Field>
        <Input label="Photo by" value={credit} onChange={setCredit} />
        <Check label="We took this photo or have permission to use it" checked={allowed} onChange={setAllowed} />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2"><button className="btn btn-line" disabled={busy || !file || !allowed}>Upload photo</button>{note}</div>
      </form>
    </section>
  );
}

type Draft = Omit<Recipe, 'id'>;
const BLANK_INGREDIENT: Recipe['ingredients'][number] = { ingredientKm: '', ingredientEn: '', quantity: null, unit: null, noteKm: '', noteEn: '', substituteKm: '', substituteEn: '' };
const BLANK_RECIPE: Draft = {
  nameKm: '', nameEn: '', prepMinutes: 0, cookMinutes: 0, servings: 4, difficulty: 'easy', tipsKm: '', tipsEn: '', source: '', status: 'draft', isDefault: false,
  ingredients: [BLANK_INGREDIENT], steps: [{ textKm: '', textEn: '' }],
};

function Recipes({ food, reload }: { food: AdminFood; reload: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="mt-12 border-t border-line pt-8">
      <h2 className="text-2xl">Recipes</h2>
      <p className="mt-1 text-stem">A dish can have several, such as a traditional one and your family’s.</p>
      <ul className="mt-4 space-y-3">
        {food.recipes.map((r, i) => (
          <li key={r.id} className="rounded-xl border border-line">
            <button className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left font-semibold" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)}>
              <span>{r.nameEn || r.nameKm || `Recipe ${i + 1}`}{r.isDefault && ' (shown first)'}</span>
              <span className="font-normal text-stem">{r.status === 'published' ? 'Published' : 'Draft'}, {open === r.id ? 'close' : 'edit'}</span>
            </button>
            {open === r.id && <RecipeForm start={r} id={r.id} foodId={food.id} done={reload} />}
          </li>
        ))}
        {open === 'new' && <li className="rounded-xl border border-line"><RecipeForm start={BLANK_RECIPE} foodId={food.id} done={() => { setOpen(null); reload(); }} /></li>}
      </ul>
      {open !== 'new' && <button className="btn btn-line mt-4" onClick={() => setOpen('new')}>Add recipe</button>}
    </section>
  );
}

function RecipeForm({ start, id, foodId, done }: { start: Draft; id?: string; foodId: string; done: () => void }) {
  const [r, setR] = useState<Draft>(start);
  const { run, busy, note } = useAction();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setR((x) => ({ ...x, [k]: v }));
  const setIngredient = (n: number, change: Partial<Recipe['ingredients'][number]>) => set('ingredients', r.ingredients.map((x, i) => (i === n ? { ...x, ...change } : x)));
  const setStep = (n: number, change: Partial<Recipe['steps'][number]>) => set('steps', r.steps.map((x, i) => (i === n ? { ...x, ...change } : x)));
  const move = <T,>(list: T[], n: number, by: number) => { const c = [...list]; const [x] = c.splice(n, 1); c.splice(n + by, 0, x); return c; };
  const whole = (v: string) => Math.max(0, Math.round(Number(v) || 0));

  const save = () => run(async () => {
    const body = {
      ...r,
      // Ignore rows that were added but never filled in.
      ingredients: r.ingredients.filter((i) => i.ingredientKm || i.ingredientEn || i.quantity),
      steps: r.steps.filter((s) => s.textKm || s.textEn),
    };
    await api(id ? `/api/admin/recipes/${id}` : `/api/admin/foods/${foodId}/recipes`, { method: id ? 'PUT' : 'POST', body });
    done();
    return 'Saved. Public pages update within a minute.';
  });
  const remove = () => {
    if (confirm('Delete this recipe? This cannot be undone.')) void run(async () => { await api(`/api/admin/recipes/${id}`, { method: 'DELETE' }); done(); });
  };
  const rowButtons = (list: 'ingredients' | 'steps', n: number) => (
    <div className="flex">
      <button type="button" className="btn px-2!" aria-label="Move up" disabled={n === 0} onClick={() => set(list, move(r[list] as any[], n, -1) as any)}><ArrowUp size={18} /></button>
      <button type="button" className="btn px-2!" aria-label="Move down" disabled={n === r[list].length - 1} onClick={() => set(list, move(r[list] as any[], n, 1) as any)}><ArrowDown size={18} /></button>
      <button type="button" className="btn btn-danger px-2!" aria-label="Remove" onClick={() => set(list, (r[list] as any[]).filter((_, i) => i !== n) as any)}><Trash2 size={18} /></button>
    </div>
  );

  return (
    <form className="space-y-6 border-t border-line p-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input km label="Khmer recipe name, if different" value={r.nameKm} onChange={(v) => set('nameKm', v)} />
        <Input label="English recipe name, if different" value={r.nameEn} onChange={(v) => set('nameEn', v)} />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Input type="number" label="Prep (minutes)" value={String(r.prepMinutes)} onChange={(v) => set('prepMinutes', whole(v))} />
        <Input type="number" label="Cooking (minutes)" value={String(r.cookMinutes)} onChange={(v) => set('cookMinutes', whole(v))} />
        <Input type="number" label="Servings" value={String(r.servings || '')} onChange={(v) => set('servings', whole(v))} />
        <Field label="Level"><select className="field" value={r.difficulty} onChange={(e) => set('difficulty', e.target.value as Difficulty)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></Field>
      </div>

      <div>
        <h3 className="font-sans text-lg font-bold">Ingredients</h3>
        <ol className="mt-2 space-y-5">
          {r.ingredients.map((i, n) => (
            <li key={n} className="grid grid-cols-2 items-end gap-3 border-b border-line pb-5 sm:grid-cols-[2fr_2fr_1fr_1fr_auto]">
              <Input km label="Khmer" value={i.ingredientKm} onChange={(v) => setIngredient(n, { ingredientKm: v })} />
              <Input label="English" value={i.ingredientEn} onChange={(v) => setIngredient(n, { ingredientEn: v })} />
              <Input type="number" label="Amount" value={i.quantity === null ? '' : String(i.quantity)} onChange={(v) => setIngredient(n, { quantity: v === '' ? null : Number(v) })} />
              <Field label="Unit"><select className="field" value={i.unit ?? ''} onChange={(e) => setIngredient(n, { unit: (e.target.value || null) as Unit | null })}><option value="">None</option>{UNIT_KEYS.map((u) => <option key={u} value={u}>{UNITS[u].en || u}</option>)}</select></Field>
              {rowButtons('ingredients', n)}
              <details className="col-span-2 sm:col-span-5" open={!!(i.noteKm || i.noteEn || i.substituteKm || i.substituteEn)}>
                <summary className="cursor-pointer text-sm font-semibold text-stem">Preparation and substitute</summary>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <Input km label="Preparation in Khmer" value={i.noteKm} onChange={(v) => setIngredient(n, { noteKm: v })} />
                  <Input label="Preparation in English" value={i.noteEn} onChange={(v) => setIngredient(n, { noteEn: v })} />
                  <Input km label="Substitute in Khmer" value={i.substituteKm} onChange={(v) => setIngredient(n, { substituteKm: v })} />
                  <Input label="Substitute in English" value={i.substituteEn} onChange={(v) => setIngredient(n, { substituteEn: v })} />
                </div>
              </details>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-stem">Leave the amount empty for “to taste”.</p>
        <button type="button" className="btn btn-line mt-3" onClick={() => set('ingredients', [...r.ingredients, BLANK_INGREDIENT])}>Add ingredient</button>
      </div>

      <div>
        <h3 className="font-sans text-lg font-bold">Steps</h3>
        <ol className="mt-2 space-y-4">
          {r.steps.map((s, n) => (
            <li key={n} className="grid items-end gap-3 border-b border-line pb-4 sm:grid-cols-[1fr_1fr_auto]">
              <Input km long label={`Step ${n + 1} in Khmer`} value={s.textKm} onChange={(v) => setStep(n, { textKm: v })} />
              <Input long label={`Step ${n + 1} in English`} value={s.textEn} onChange={(v) => setStep(n, { textEn: v })} />
              {rowButtons('steps', n)}
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-line mt-3" onClick={() => set('steps', [...r.steps, { textKm: '', textEn: '' }])}>Add step</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input km long label="Tip in Khmer" value={r.tipsKm} onChange={(v) => set('tipsKm', v)} />
        <Input long label="Tip in English" value={r.tipsEn} onChange={(v) => set('tipsEn', v)} />
        <Input label="Source or credit" hint="Who shared this recipe?" value={r.source} onChange={(v) => set('source', v)} />
        <Field label="Status"><select className="field" value={r.status} onChange={(e) => set('status', e.target.value as Status)}><option value="draft">Draft</option><option value="published">Published</option></select></Field>
      </div>
      <Check label="Show this recipe first" checked={r.isDefault} onChange={(v) => set('isDefault', v)} />
      <div className="flex flex-wrap items-center gap-4">
        <button className="btn btn-main" disabled={busy}>Save recipe</button>
        {id && <button type="button" className="btn btn-danger" disabled={busy} onClick={remove}>Delete recipe</button>}
        {note}
      </div>
    </form>
  );
}
