import { useCallback, useEffect, useState } from 'react';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string, options: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const response = await fetch(path, {
    method: options.method ?? (options.body || options.form ? 'POST' : 'GET'),
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    body: options.form ?? (options.body ? JSON.stringify(options.body) : undefined),
  });
  const data = await response.json().catch(() => null) as any;
  if (!response.ok) throw new ApiError(response.status, data?.error ?? 'Something went wrong. Try again.');
  return data as T;
}

/** Loads JSON. Keeps showing the previous result while a new one loads. */
export function useData<T>(path: string | null) {
  const [state, setState] = useState<{ data: T | null; error: ApiError | null; loading: boolean }>({ data: null, error: null, loading: !!path });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api<T>(path).then(
      (data) => live && setState({ data, error: null, loading: false }),
      (e) => live && setState({ data: null, error: e instanceof ApiError ? e : new ApiError(0, String(e)), loading: false }),
    );
    return () => { live = false; };
  }, [path, attempt]);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}

const RECENT = 'mhob-recent';
/** Dishes recommended on this device, newest first. */
export function recentDishes(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}
export function rememberDishes(slugs: string[]) {
  try { localStorage.setItem(RECENT, JSON.stringify([...new Set([...slugs, ...recentDishes()])].slice(0, 12))); } catch { /* private browsing */ }
}
