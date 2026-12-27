import { useMemo, useState } from 'react';
import { autoMap, buildRecords, missingColumns, SHEETS, SHEET_NAMES, type Mapping, type ParsedRecord, type RawSheets } from '../../../shared/importer';
import type { ImportOutcome, ImportResult } from '../../../shared/types';
import { api, useData } from '../../lib/api';
import { downloadCsvTemplates, downloadTemplate, readFiles } from '../../lib/spreadsheet';
import { LoadError } from '../../components/ui';
import { Badge, useAction } from './parts';

const OUTCOMES: Record<ImportOutcome, { label: string; tone: 'plain' | 'good' | 'warn' | 'bad' }> = {
  imported: { label: 'Published', tone: 'good' }, draft: { label: 'Draft', tone: 'plain' }, duplicate: { label: 'Duplicate, skipped', tone: 'plain' },
  review: { label: 'Needs review', tone: 'warn' }, invalid: { label: 'Invalid', tone: 'bad' }, failed: { label: 'Failed', tone: 'bad' },
};
const BATCH = 10;
const invalidResult = (p: ParsedRecord): ImportResult => ({
  rowRef: p.record.rowRef.slice(0, 120), name: (p.record.food.nameEn || p.record.food.nameKm || p.record.rowRef).slice(0, 300),
  outcome: 'invalid', message: p.errors.join('. ').slice(0, 2000),
});

export function Import() {
  const { run, busy, note } = useAction();
  const [file, setFile] = useState<{ name: string; sheets: RawSheets; ignored: string[] } | null>(null);
  const [mapping, setMapping] = useState<Mapping>({});
  const [results, setResults] = useState<ImportResult[] | null>(null);
  const [stage, setStage] = useState<'map' | 'preview' | 'done'>('map');
  const [progress, setProgress] = useState('');
  const [historyKey, setHistoryKey] = useState(0);

  const problems = useMemo(() => (file ? missingColumns(file.sheets, mapping) : []), [file, mapping]);
  const parsed = useMemo(() => (file && !problems.length ? buildRecords(file.sheets, mapping) : []), [file, mapping, problems]);
  const valid = parsed.filter((p) => !p.errors.length);
  const invalid = parsed.filter((p) => p.errors.length).map(invalidResult);

  const choose = (files: File[]) => files.length && run(async () => {
    const read = await readFiles(files);
    setFile({ name: files.map((f) => f.name).join(', ').slice(0, 300), ...read });
    setMapping(autoMap(read.sheets));
    setResults(null); setStage('map');
  });

  const batches = async (path: string) => {
    const all: ImportResult[] = [];
    for (let i = 0; i < valid.length; i += BATCH) {
      setProgress(`${Math.min(i + BATCH, valid.length)} of ${valid.length}`);
      all.push(...await api<ImportResult[]>(path, { body: { records: valid.slice(i, i + BATCH).map((p) => p.record) } }));
    }
    setProgress('');
    return all;
  };
  const preview = () => run(async () => { setResults([...invalid, ...await batches('/api/admin/imports/preview')]); setStage('preview'); });
  const confirmImport = () => run(async () => {
    const { id } = await api<{ id: string }>('/api/admin/imports', { body: { fileName: file!.name } });
    for (let i = 0; i < invalid.length; i += 100) {
      await api(`/api/admin/imports/${id}/records`, { body: { invalid: invalid.slice(i, i + 100).map(({ rowRef, name, message }) => ({ rowRef, name, message })) } });
    }
    try {
      setResults([...invalid, ...await batches(`/api/admin/imports/${id}/records`)]);
      setStage('done');
    } catch (e) {
      throw new Error(`The import stopped partway: ${e instanceof Error ? e.message : e} Run it again. Dishes already saved will be skipped.`);
    } finally { setHistoryKey((k) => k + 1); }
  });

  return (
    <>
      <h2 className="text-2xl">Import from Excel or CSV</h2>
      <p className="mt-2 max-w-[65ch]">Upload one .xlsx file with a sheet for each part, or several .csv files named after the sheets. Nothing is saved until you confirm.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn btn-line" onClick={() => void run(downloadTemplate)}>Download Excel template</button>
        <button className="btn btn-line" onClick={downloadCsvTemplates}>Download CSV templates</button>
      </div>
      <label className="mt-6 block max-w-xl"><span className="mb-1 block text-sm font-semibold text-stem">Choose files</span>
        <input type="file" multiple accept=".xlsx,.csv" className="field" disabled={busy} onChange={(e) => void choose([...(e.target.files ?? [])])} />
      </label>
      <div className="mt-4" aria-live="polite">{busy ? <p>Working… {progress}</p> : note}</div>

      {file && stage === 'map' && (
        <section className="mt-8">
          <h3 className="font-sans text-xl font-bold">Match the columns</h3>
          {!!file.ignored.length && <p className="mt-1 text-stem">Not used, because the name does not match a sheet: {file.ignored.join(', ')}</p>}
          {SHEET_NAMES.filter((n) => file.sheets[n]?.length).map((name) => (
            <details key={name} className="mt-3 rounded-xl border border-line p-4" open={problems.some((p) => p.startsWith(`${name}:`))}>
              <summary className="cursor-pointer font-semibold">{name}, {file.sheets[name]!.length - 1} rows</summary>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {SHEETS[name].map((c) => (
                  <label key={c.key}><span className="mb-1 block text-sm font-semibold text-stem">{c.key}{c.required && ' (required)'}</span>
                    <select className="field" value={mapping[name]?.[c.key] ?? ''} onChange={(e) => {
                      const next = { ...mapping[name] };
                      if (e.target.value === '') delete next[c.key]; else next[c.key] = Number(e.target.value);
                      setMapping({ ...mapping, [name]: next });
                    }}>
                      <option value="">Not in this file</option>
                      {file.sheets[name]![0].map((h, i) => <option key={i} value={i}>{String(h ?? `Column ${i + 1}`)}</option>)}
                    </select>
                  </label>
                ))}
              </div>
            </details>
          ))}
          {problems.length
            ? <p role="alert" className="mt-4 font-semibold text-chilli">Still needed: {problems.join('; ')}</p>
            : <button className="btn btn-main mt-5" disabled={busy || !parsed.length} onClick={() => void preview()}>Check {parsed.length} {parsed.length === 1 ? 'record' : 'records'}</button>}
        </section>
      )}

      {results && stage !== 'map' && (
        <section className="mt-8">
          <h3 className="font-sans text-xl font-bold">{stage === 'preview' ? 'This is what will happen' : 'Import finished'}</h3>
          <Counts counts={countOutcomes(results)} total={results.length} />
          <ResultList rows={results} />
          {stage === 'preview' && (
            <div className="mt-5 flex flex-wrap gap-3">
              <button className="btn btn-main" disabled={busy} onClick={() => void confirmImport()}>Confirm import</button>
              <button className="btn btn-line" disabled={busy} onClick={() => setStage('map')}>Back to columns</button>
            </div>
          )}
        </section>
      )}
      <History key={historyKey} />
    </>
  );
}

function countOutcomes(rows: ImportResult[]) {
  const counts: Partial<Record<ImportOutcome, number>> = {};
  for (const r of rows) counts[r.outcome] = (counts[r.outcome] ?? 0) + 1;
  return counts;
}

function Counts({ counts, total }: { counts: Partial<Record<ImportOutcome, number>>; total?: number }) {
  return (
    <p className="mt-2 flex flex-wrap gap-2">
      {total !== undefined && <Badge>{total} total</Badge>}
      {(Object.keys(OUTCOMES) as ImportOutcome[]).filter((o) => counts[o]).map((o) => <Badge key={o} tone={OUTCOMES[o].tone}>{counts[o]} {OUTCOMES[o].label.toLowerCase()}</Badge>)}
    </p>
  );
}

function ResultList({ rows }: { rows: ImportResult[] }) {
  return (
    <ul className="mt-4 max-h-[28rem] overflow-y-auto border-y border-line">
      {rows.map((r, i) => (
        <li key={i} className="flex flex-wrap items-baseline gap-x-4 border-b border-line py-2 last:border-0">
          <span className="min-w-48 flex-1"><span className="font-semibold">{r.name}</span> <span className="text-sm text-stem">{r.rowRef}</span>{r.message && <span className="block text-[0.95rem] text-stem">{r.message}</span>}</span>
          <Badge tone={OUTCOMES[r.outcome].tone}>{OUTCOMES[r.outcome].label}</Badge>
        </li>
      ))}
    </ul>
  );
}

interface Job { id: string; fileName: string; createdBy: string; createdAt: string; waiting: number; counts: Partial<Record<ImportOutcome, number>> }

function History() {
  const { data, error, reload } = useData<Job[]>('/api/admin/imports');
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="mt-14 border-t border-line pt-8">
      <h3 className="font-sans text-xl font-bold">Import history</h3>
      {error && <LoadError retry={reload} />}
      {data && !data.length && <p className="mt-2 text-stem">No imports yet.</p>}
      <ul className="mt-3 space-y-3">
        {data?.map((j) => (
          <li key={j.id} className="rounded-xl border border-line p-4">
            <button className="w-full text-left" aria-expanded={open === j.id} onClick={() => setOpen(open === j.id ? null : j.id)}>
              <span className="font-semibold break-words">{j.fileName}</span>
              <span className="block text-sm text-stem">{new Date(j.createdAt).toLocaleString('en-GB')} by {j.createdBy}{j.waiting > 0 && `. ${j.waiting} waiting for you`}</span>
              <Counts counts={j.counts} />
            </button>
            {open === j.id && <JobRecords id={j.id} changed={reload} />}
          </li>
        ))}
      </ul>
    </section>
  );
}

function JobRecords({ id, changed }: { id: string; changed: () => void }) {
  const { data, error, reload } = useData<Array<ImportResult & { id: string; resolvedAt: string | null }>>(`/api/admin/imports/${id}`);
  const { run, busy, note } = useAction();
  if (error) return <LoadError retry={reload} />;
  const decide = (r: { id: string; name: string }, decision: 'approve' | 'discard') => run(async () => {
    const result = await api<ImportResult>(`/api/admin/import-records/${r.id}/${decision}`, { method: 'POST' });
    reload(); changed();
    return decision === 'approve' ? `${r.name}: ${OUTCOMES[result.outcome].label}. ${result.message}` : `${r.name}: discarded.`;
  });
  return (
    <div className="mt-3">
      {note}
      <ul className="mt-2 border-t border-line">
        {data?.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-2 last:border-0">
            <span className="min-w-48 flex-1"><span className="font-semibold">{r.name}</span>{r.message && <span className="block text-[0.95rem] text-stem">{r.message}</span>}</span>
            <Badge tone={OUTCOMES[r.outcome].tone}>{r.outcome === 'review' && r.resolvedAt ? 'Discarded' : OUTCOMES[r.outcome].label}</Badge>
            {(r.outcome === 'review' || r.outcome === 'failed') && !r.resolvedAt && (
              <span className="flex gap-2">
                <button className="btn btn-line" disabled={busy} onClick={() => void decide(r, 'approve')}>Import anyway</button>
                <button className="btn btn-danger" disabled={busy} onClick={() => void decide(r, 'discard')}>Discard</button>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
