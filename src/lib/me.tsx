import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Me, Rating } from '../../shared/types';
import { api, ApiError } from './api';
import { useI18n } from './i18n';

/** What a visitor pressed before signing in. It is finished when they come back from Google. */
type Wish = { slug: string; stars?: number };
const WISH = 'mhob-wish';
const keepWish = (w: Wish | null) => {
  try { if (w) sessionStorage.setItem(WISH, JSON.stringify(w)); else sessionStorage.removeItem(WISH); } catch { /* private browsing */ }
};
const takeWish = (): Wish | null => {
  try {
    const w = JSON.parse(sessionStorage.getItem(WISH) ?? 'null');
    sessionStorage.removeItem(WISH);
    return typeof w?.slug === 'string' ? w : null;
  } catch { return null; }
};

interface MeContext extends Me {
  /** False until we know whether somebody is signed in. */
  ready: boolean;
  /** New averages for dishes this visitor just rated, because the public pages are a minute behind. */
  fresh: Record<string, Rating>;
  save: (slug: string, on: boolean) => Promise<void>;
  rate: (slug: string, stars: number | null) => Promise<void>;
  signIn: (returnTo?: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}
const Context = createContext<MeContext>(null!);
export const useMe = () => useContext(Context);

const NOBODY: Me = { user: null, saved: [], rated: {} };
const rateRequest = (slug: string, stars: number | null) => api<Rating>(`/api/me/ratings/${encodeURIComponent(slug)}`, stars ? { method: 'PUT', body: { stars } } : { method: 'DELETE' });
const saveRequest = (slug: string, on: boolean) => api(`/api/me/saved/${encodeURIComponent(slug)}`, { method: on ? 'PUT' : 'DELETE' });

export function MeProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [me, setMe] = useState<Me>(NOBODY);
  const [ready, setReady] = useState(false);
  const [fresh, setFresh] = useState<Record<string, Rating>>({});
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const user = me.user;

  useEffect(() => {
    if (!problem) return;
    const timer = setTimeout(() => setProblem(''), 6000);
    return () => clearTimeout(timer);
  }, [problem]);

  // Coming back from Google with the Back button shows the old page, so wake its button up.
  useEffect(() => {
    const wake = () => setBusy(false);
    addEventListener('pageshow', wake);
    return () => removeEventListener('pageshow', wake);
  }, []);

  useEffect(() => {
    // Browsing works without this, so a failure here only means "not signed in".
    void (async () => {
      const now = await api<Me>('/api/me').catch(() => NOBODY);
      const wish = takeWish();
      if (now.user && wish) {
        try {
          if (wish.stars) {
            const rating = await rateRequest(wish.slug, wish.stars);
            setFresh((f) => ({ ...f, [wish.slug]: rating }));
            now.rated = { ...now.rated, [wish.slug]: wish.stars };
          } else {
            await saveRequest(wish.slug, true);
            now.saved = [...new Set([...now.saved, wish.slug])];
          }
        } catch { setProblem(t('saveFailed')); }
      }
      setMe(now);
      setReady(true);
    })();
  }, []);

  const failed = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) { setMe(NOBODY); dialog.current?.showModal(); } else setProblem(t('saveFailed'));
  }, [t]);

  const save = useCallback(async (slug: string, on: boolean) => {
    if (!user) { keepWish({ slug }); dialog.current?.showModal(); return; }
    const show = (yes: boolean) => setMe((m) => ({ ...m, saved: yes ? [...new Set([...m.saved, slug])] : m.saved.filter((s) => s !== slug) }));
    show(on);
    try { await saveRequest(slug, on); } catch (e) { show(!on); failed(e); }
  }, [user, failed]);

  const rate = useCallback(async (slug: string, stars: number | null) => {
    if (!user) { keepWish(stars ? { slug, stars } : null); dialog.current?.showModal(); return; }
    const before = me.rated[slug] ?? null;
    const show = (n: number | null) => setMe((m) => {
      const { [slug]: _, ...others } = m.rated;
      return { ...m, rated: n ? { ...others, [slug]: n } : others };
    });
    show(stars);
    try {
      const rating = await rateRequest(slug, stars);
      setFresh((f) => ({ ...f, [slug]: rating }));
    } catch (e) { show(before); failed(e); }
  }, [user, me.rated, failed]);

  const signIn = useCallback(async (returnTo = location.pathname + location.search) => {
    setBusy(true);
    try {
      const { url } = await api<{ url: string }>('/api/auth/sign-in/social', { body: { provider: 'google', callbackURL: returnTo, errorCallbackURL: '/saved' } });
      location.href = url;
    } catch { keepWish(null); setBusy(false); dialog.current?.close(); setProblem(t('signInFailed')); }
  }, [t]);
  const signOut = useCallback(async () => {
    try { await api('/api/auth/sign-out', { body: {} }); setMe(NOBODY); } catch { setProblem(t('saveFailed')); }
  }, [t]);
  const deleteAccount = useCallback(async () => {
    try {
      await api('/api/me', { method: 'DELETE' });
      setMe(NOBODY);
      await api('/api/auth/sign-out', { body: {} }).catch(() => null); // Clears the leftover cookie.
    } catch { setProblem(t('saveFailed')); }
  }, [t]);

  const value = useMemo(() => ({ ...me, ready, fresh, save, rate, signIn, signOut, deleteAccount }), [me, ready, fresh, save, rate, signIn, signOut, deleteAccount]);
  return (
    <Context value={value}>
      {children}
      <dialog ref={dialog} aria-labelledby="sign-in-title" onClose={() => { if (!busy) keepWish(null); }}
        className="m-auto w-[min(26rem,calc(100vw-2.5rem))] rounded-xl bg-rice p-6 text-ink backdrop:bg-ink/50">
        <h2 id="sign-in-title" className="text-2xl">{t('signInTitle')}</h2>
        <p className="mt-2">{t('signInWhy')}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-main" disabled={busy} onClick={() => void signIn()}>{t('signInGoogle')}</button>
          <button className="btn btn-line" onClick={() => dialog.current?.close()}>{t('notNow')}</button>
        </div>
      </dialog>
      <p role="status" className={problem ? 'fixed inset-x-5 bottom-5 z-50 mx-auto w-fit rounded-lg bg-ink px-4 py-2.5 text-rice' : 'sr-only'}>{problem}</p>
    </Context>
  );
}
