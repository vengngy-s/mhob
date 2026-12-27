import { useState } from 'react';
import { Link } from 'react-router';
import { normalizeText } from '../../../shared/text';
import { useData } from '../../lib/api';
import { LoadError } from '../../components/ui';
import { Badge } from './parts';

interface Row { id: string; slug: string; nameKm: string; nameEn: string; status: string; isSample: boolean; category: string; recipes: number; images: number }

export function FoodTable() {
  const { data, error, reload } = useData<Row[]>('/api/admin/foods');
  const [q, setQ] = useState('');
  const [show, setShow] = useState('');
  if (error) return <LoadError retry={reload} />;
  if (!data) return <p role="status">Loading…</p>;
  const rows = data.filter((r) => normalizeText(`${r.nameKm} ${r.nameEn}`).includes(normalizeText(q)) &&
    (show === '' || (show === 'draft' && r.status === 'draft') || (show === 'sample' && r.isSample) || (show === 'photo' && !r.images)));
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <input type="search" className="field max-w-sm" aria-label="Search dishes" placeholder="Search dishes" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field max-w-52" aria-label="Show" value={show} onChange={(e) => setShow(e.target.value)}>
          <option value="">All dishes</option><option value="draft">Drafts</option><option value="sample">Sample data</option><option value="photo">No photo yet</option>
        </select>
        <Link to="/admin/dishes/new" className="btn btn-main sm:ml-auto">Add dish</Link>
      </div>
      <p className="mt-4 text-stem">{rows.length} of {data.length}</p>
      <ul className="mt-2 border-t border-line">
        {rows.map((r) => (
          <li key={r.id} className="border-b border-line">
            <Link to={`/admin/dishes/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-husk/60">
              <span className="min-w-60 flex-1"><span className="font-bold">{r.nameEn || '(no English name)'}</span> <span lang="km" className="text-stem">{r.nameKm}</span></span>
              <span className="flex flex-wrap gap-1.5">
                {!r.images && <Badge>No photo</Badge>}
                {!r.recipes && <Badge tone="warn">No recipe</Badge>}
                {r.isSample && <Badge tone="warn">Sample</Badge>}
                <Badge tone={r.status === 'published' ? 'good' : 'plain'}>{r.status === 'published' ? 'Published' : 'Draft'}</Badge>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
