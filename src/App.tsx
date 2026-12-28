import { lazy, Suspense, useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router';
import { useI18n } from './lib/i18n';
import { InstallButton } from './components/Install';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { Library } from './pages/Library';
import { Food } from './pages/Food';
import { Today } from './pages/Today';
import { Saved } from './pages/Saved';
import { Plan } from './pages/Plan';
import { Shopping } from './pages/Shopping';
import { Privacy } from './pages/Privacy';

const Admin = lazy(() => import('./pages/admin/Admin'));

function NotFound() {
  const { t } = useI18n();
  return <div className="page py-20"><h1 className="text-3xl">{t('notFound')}</h1><Link to="/food" className="btn btn-main mt-6">{t('seeAll')}</Link></div>;
}

export function App() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-turmeric focus:p-3">{t('skip')}</a>
      <Header />
      <main id="main" className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/food" element={<Library />} />
          <Route path="/food/:slug" element={<Food key={pathname} />} />
          <Route path="/today" element={<Today />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/list" element={<Shopping />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/admin/*" element={<Suspense fallback={<p className="page py-20">{t('loading')}…</p>}><Admin /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="mt-20 border-t border-line">
        <div className="page flex flex-wrap items-center gap-x-6 gap-y-3 py-8 text-stem"><p>{t('footer')}</p><Link className="link" to="/privacy">{t('privacy')}</Link><InstallButton className="btn btn-line" /></div>
      </footer>
    </div>
  );
}
