import { useState } from 'react';
import { NavLink, Route, Routes, useSearchParams } from 'react-router';
import { api, ApiError, useData } from '../../lib/api';
import { useTitle } from '../../lib/title';
import { LoadError } from '../../components/ui';
import { FoodForm } from './FoodForm';
import { FoodTable } from './FoodTable';
import { Import } from './Import';
import { Activity, Categories, Ingredients } from './Lists';

export default function Admin() {
  useTitle('Admin');
  const me = useData<{ email: string; name: string }>('/api/admin/me');
  if (me.error?.status === 401) return <SignIn />;
  if (me.error) return <div className="page py-16"><LoadError retry={me.reload} /></div>;
  if (!me.data) return <p className="page py-16" role="status">Loading…</p>;

  const signOut = async () => {
    await api('/api/auth/sign-out', { body: {} }).catch(() => null);
    location.href = '/';
  };
  return (
    <div className="page pt-8" lang="en">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h1 className="text-3xl">Admin</h1>
        <p className="text-stem">{me.data.email} <button className="link ml-3 font-semibold" onClick={() => void signOut()}>Sign out</button></p>
      </div>
      <nav className="mt-5 mb-8 flex gap-6 overflow-x-auto border-b border-line">
        {[['', 'Dishes'], ['import', 'Import'], ['categories', 'Categories'], ['ingredients', 'Ingredients'], ['activity', 'Activity']].map(([to, label]) => (
          <NavLink key={to} end={!to} to={`/admin/${to}`} className={({ isActive }) => `-mb-px border-b-[3px] py-2.5 font-semibold ${isActive ? 'border-leaf' : 'border-transparent text-stem hover:text-ink'}`}>{label}</NavLink>
        ))}
      </nav>
      <Routes>
        <Route index element={<FoodTable />} />
        <Route path="dishes/:id" element={<FoodForm />} />
        <Route path="import" element={<Import />} />
        <Route path="categories" element={<Categories />} />
        <Route path="ingredients" element={<Ingredients />} />
        <Route path="activity" element={<Activity />} />
      </Routes>
    </div>
  );
}

function SignIn() {
  const [params] = useSearchParams();
  const [error, setError] = useState(params.has('error') ? 'That Google account is not on the admin list.' : '');
  const [busy, setBusy] = useState(false);
  const signIn = async () => {
    setBusy(true);
    try {
      const { url } = await api<{ url: string }>('/api/auth/sign-in/social', {
        body: { provider: 'google', callbackURL: '/admin', errorCallbackURL: '/admin' },
      });
      location.href = url;
    } catch (e) {
      setError(e instanceof ApiError && e.status === 503 ? e.message : 'Google sign-in did not start. Try again in a moment.');
      setBusy(false);
    }
  };
  return (
    <div className="page py-16" lang="en">
      <h1 className="text-3xl">Admin sign-in</h1>
      <p className="mt-3 max-w-[55ch]">Only people on the admin list can add or change dishes. You don’t need an account to browse.</p>
      {error && <p role="alert" className="mt-4 font-semibold text-chilli">{error}</p>}
      <button className="btn btn-main mt-6" disabled={busy} onClick={() => void signIn()}>Sign in with Google</button>
    </div>
  );
}
