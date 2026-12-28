import { lazy, Suspense, useEffect } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { ShoppingBasket } from 'lucide-react';
import { useI18n } from './lib/i18n';
import { useList } from './lib/list';
import { useMe } from './lib/me';
import { Home } from './pages/Home';
import { Library } from './pages/Library';
import { Food } from './pages/Food';
import { Today } from './pages/Today';
import { Saved } from './pages/Saved';
import { Plan } from './pages/Plan';
import { Shopping } from './pages/Shopping';
import { Privacy } from './pages/Privacy';

const Admin = lazy(() => import('./pages/admin/Admin'));

function Header() {
  const { t, lang, setLang } = useI18n();
  const { user } = useMe();
  const { dishes } = useList();
  const nav = ({ isActive }: { isActive: boolean }) =>
    `py-2 font-semibold underline-offset-8 decoration-2 decoration-turmeric hover:underline ${isActive ? 'underline' : ''}`;
  return (
    <header className="bg-leaf text-rice">
      <div className="page flex flex-wrap items-center gap-y-0 py-2 lg:gap-x-7">
        <Link to="/" className="flex items-center gap-2.5 py-1 font-display text-2xl" aria-label="Mhob">
          <img src="/logo.png" alt="" width="48" height="48" className="size-12" />
          <span lang="km" className="leading-[1.8] max-[359px]:hidden">ម្ហូប</span><span lang="en" className="text-xl max-sm:hidden">Mhob</span>
        </Link>
        <NavLink to="/list" aria-label={`${t('list')} (${dishes.length})`} className={({ isActive }) => `relative order-2 mr-2 ml-auto grid size-11 place-items-center rounded-lg hover:bg-[#153726] lg:order-3 ${isActive ? 'bg-[#153726]' : ''}`}>
          <ShoppingBasket size={24} aria-hidden />
          {!!dishes.length && <span aria-hidden className="absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-turmeric px-1 text-xs leading-none font-bold text-ink">{dishes.length}</span>}
        </NavLink>
        <div className="order-2 flex gap-1 rounded-lg bg-[#153726] p-1 lg:order-3" role="group" aria-label="Language">
          {(['km', 'en'] as const).map((l) => (
            <button key={l} lang={l} onClick={() => setLang(l)} aria-pressed={lang === l}
              className={`min-h-9 rounded-md px-3 text-[0.95rem] leading-normal font-semibold ${lang === l ? 'bg-rice text-leaf' : 'text-rice'}`}>
              {l === 'km' ? 'ខ្មែរ' : 'English'}
            </button>
          ))}
        </div>
        <nav className="order-3 flex w-full flex-wrap gap-x-4 text-[0.95rem] lg:order-2 lg:w-auto sm:gap-x-6 sm:text-base">
          <NavLink to="/today" className={nav}>{t('navToday')}</NavLink>
          <NavLink to="/food" end className={nav}>{t('library')}</NavLink>
          <NavLink to="/plan" className={nav}>{t('navPlan')}</NavLink>
          <NavLink to="/saved" className={nav}>{user ? t('navSaved') : t('signIn')}</NavLink>
        </nav>
      </div>
    </header>
  );
}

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
        <p className="page flex flex-wrap gap-x-6 gap-y-2 py-8 text-stem">{t('footer')} <Link className="link" to="/privacy">{t('privacy')}</Link></p>
      </footer>
    </div>
  );
}
