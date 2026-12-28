import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { FoodCard } from '../../shared/types';
import { useData } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useMe } from '../lib/me';
import { useTitle } from '../lib/title';
import { DishGrid, GridSkeleton, LoadError } from '../components/ui';

export function Saved() {
  const { t } = useI18n();
  const { ready, user, signIn } = useMe();
  const [params] = useSearchParams();
  useTitle(user ? t('saved') : t('signIn'));
  if (!ready) return <div className="page pt-10"><GridSkeleton count={4} /></div>;
  if (user) return <SavedList />;
  return (
    <div className="page py-12 sm:py-16">
      <h1 className="text-3xl sm:text-4xl">{t('signInTitle')}</h1>
      <p className="mt-3 max-w-[55ch] text-lg">{t('signInWhy')}</p>
      {params.has('error') && <p role="alert" className="mt-4 font-semibold text-chilli">{t('signInFailed')}</p>}
      <button className="btn btn-main mt-6" onClick={() => void signIn('/saved')}>{t('signInGoogle')}</button>
      <p className="mt-5 max-w-[55ch] text-sm text-stem">{t('privacyShort')} <Link className="link" to="/privacy">{t('privacy')}</Link></p>
    </div>
  );
}

function SavedList() {
  const { t } = useI18n();
  const { user, saved, signOut, deleteAccount } = useMe();
  const { data, error, reload } = useData<FoodCard[]>('/api/me/saved');
  const [asking, setAsking] = useState(false);
  // Dishes leave the page as soon as their heart is switched off.
  const foods = data?.filter((f) => saved.includes(f.slug));
  return (
    <div className="page pt-10">
      <h1 className="text-3xl sm:text-4xl">{t('saved')}</h1>
      <div className="mt-7">
        {error ? <LoadError retry={reload} />
          : !foods ? <GridSkeleton count={4} />
          : foods.length ? <DishGrid foods={foods} />
          : <div className="rounded-xl border border-line p-6"><p className="text-xl font-bold">{t('noSaved')}</p><p className="mt-1 text-stem">{t('noSavedHelp')}</p><Link to="/food" className="btn btn-main mt-5">{t('seeAll')}</Link></div>}
      </div>
      <section className="mt-16 border-t border-line pt-6">
        <h2 className="text-xl">{t('account')}</h2>
        <p className="mt-1">{user!.name} <span className="break-all text-stem">{user!.email}</span></p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn btn-line" onClick={() => void signOut()}>{t('signOut')}</button>
          {user!.isAdmin && <Link className="btn btn-line" to="/admin">Admin</Link>}
          {!asking && <button className="btn btn-danger" onClick={() => setAsking(true)}>{t('deleteAccount')}</button>}
        </div>
        {asking && (
          <div role="alert" className="mt-5 max-w-[60ch] rounded-xl border border-line p-5">
            <p>{t('deleteAsk')}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button className="btn btn-danger border-[1.5px] border-chilli" onClick={() => void deleteAccount()}>{t('deleteYes')}</button>
              <button className="btn btn-line" onClick={() => setAsking(false)}>{t('deleteNo')}</button>
            </div>
          </div>
        )}
        <p className="mt-5 text-sm"><Link className="link" to="/privacy">{t('privacy')}</Link></p>
      </section>
    </div>
  );
}
