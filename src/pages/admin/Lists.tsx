import { useState } from 'react';
import { normalizeText } from '../../../shared/text';
import { api, useData } from '../../lib/api';
import { LoadError } from '../../components/ui';
import { Input, useAction } from './parts';

interface CategoryRow { id: string; slug: string; nameKm: string; nameEn: string; sortOrder: number; uses: number }
const NEW_CATEGORY: CategoryRow = { id: '', slug: '', nameKm: '', nameEn: '', sortOrder: 100, uses: 0 };

export function Categories() {
  const { data, error, reload } = useData<CategoryRow[]>('/api/admin/categories');
  const [added, setAdded] = useState(0);
  if (error) return <LoadError retry={reload} />;
  return (
    <>
      <h2 className="text-2xl">Categories</h2>
      <ul className="mt-4">{data?.map((c) => <CategoryItem key={c.id} row={c} reload={reload} />)}</ul>
      <h3 className="mt-8 font-sans text-lg font-bold">Add a category</h3>
      <ul><CategoryItem key={added} row={NEW_CATEGORY} reload={() => { setAdded(added + 1); reload(); }} /></ul>
    </>
  );
}

function CategoryItem({ row, reload }: { row: CategoryRow; reload: () => void }) {
  const [c, setC] = useState(row);
  const { run, busy, note } = useAction();
  const save = () => run(async () => {
    await api(`/api/admin/categories${row.id ? `/${row.id}` : ''}`, { method: row.id ? 'PUT' : 'POST', body: c });
    reload();
    return 'Saved.';
  });
  const remove = () => run(async () => { await api(`/api/admin/categories/${row.id}`, { method: 'DELETE' }); reload(); });
  return (
    <li className="border-b border-line py-4">
      <form className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1.2fr_1.5fr_1.5fr_0.6fr_auto]" onSubmit={(e) => { e.preventDefault(); void save(); }}>
        {row.id ? <p className="py-2 text-stem">{row.slug}, {row.uses} {row.uses === 1 ? 'dish' : 'dishes'}</p>
          : <Input label="Code (a-z and dashes)" value={c.slug} onChange={(slug) => setC({ ...c, slug: slug.toLowerCase() })} />}
        <Input km label="Khmer name" value={c.nameKm} onChange={(nameKm) => setC({ ...c, nameKm })} />
        <Input label="English name" value={c.nameEn} onChange={(nameEn) => setC({ ...c, nameEn })} />
        <Input type="number" label="Order" value={String(c.sortOrder)} onChange={(v) => setC({ ...c, sortOrder: Math.round(Number(v) || 0) })} />
        <div className="flex gap-1"><button className="btn btn-line" disabled={busy}>{row.id ? 'Save' : 'Add category'}</button>
          {row.id && row.uses === 0 && <button type="button" className="btn btn-danger" disabled={busy} onClick={() => void remove()}>Delete</button>}</div>
      </form>
      {note}
    </li>
  );
}

interface IngredientRow { id: string; nameKm: string; nameEn: string; uses: number }

export function Ingredients() {
  const { data, error, reload } = useData<IngredientRow[]>('/api/admin/ingredients');
  const [q, setQ] = useState('');
  if (error) return <LoadError retry={reload} />;
  const rows = data?.filter((i) => normalizeText(`${i.nameKm} ${i.nameEn}`).includes(normalizeText(q))) ?? [];
  return (
    <>
      <h2 className="text-2xl">Ingredients</h2>
      <p className="mt-1 max-w-[65ch] text-stem">New ingredients are created when you save or import a recipe. A name changed here changes in every recipe.</p>
      <input type="search" className="field mt-4 max-w-sm" aria-label="Search ingredients" placeholder="Search ingredients" value={q} onChange={(e) => setQ(e.target.value)} />
      <ul className="mt-3">{rows.map((i) => <IngredientItem key={i.id} row={i} reload={reload} />)}</ul>
    </>
  );
}

function IngredientItem({ row, reload }: { row: IngredientRow; reload: () => void }) {
  const [i, setI] = useState(row);
  const { run, busy, note } = useAction();
  const changed = i.nameKm !== row.nameKm || i.nameEn !== row.nameEn;
  return (
    <li className="border-b border-line py-3">
      <form className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[2fr_2fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); void run(async () => { await api(`/api/admin/ingredients/${row.id}`, { method: 'PUT', body: i }); reload(); return 'Saved.'; }); }}>
        <Input km label="Khmer" value={i.nameKm} onChange={(nameKm) => setI({ ...i, nameKm })} />
        <Input label="English" value={i.nameEn} onChange={(nameEn) => setI({ ...i, nameEn })} />
        <p className="py-2 text-stem">{row.uses} {row.uses === 1 ? 'recipe' : 'recipes'}</p>
        <div className="flex gap-1"><button className="btn btn-line" disabled={busy || !changed}>Save</button>
          {row.uses === 0 && <button type="button" className="btn btn-danger" disabled={busy} onClick={() => void run(async () => { await api(`/api/admin/ingredients/${row.id}`, { method: 'DELETE' }); reload(); })}>Delete</button>}</div>
      </form>
      {note}
    </li>
  );
}

export function Activity() {
  const { data, error, reload } = useData<Array<{ id: string; actor: string; action: string; target: string; createdAt: string }>>('/api/admin/activity');
  if (error) return <LoadError retry={reload} />;
  return (
    <>
      <h2 className="text-2xl">Activity</h2>
      <p className="mt-1 text-stem">The last 100 changes.</p>
      {data && !data.length && <p className="mt-4">Nothing has changed yet.</p>}
      <ul className="mt-4 border-t border-line">
        {data?.map((a) => (
          <li key={a.id} className="grid gap-x-4 border-b border-line py-2 sm:grid-cols-[12rem_10rem_1fr_auto]">
            <span className="text-stem">{new Date(a.createdAt).toLocaleString('en-GB')}</span><span>{a.action.replace('.', ' ')}</span><span className="font-semibold break-all">{a.target}</span><span className="text-stem">{a.actor}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
