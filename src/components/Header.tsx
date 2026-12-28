import { Link, NavLink } from 'react-router';
import { ShoppingBasket } from 'lucide-react';
import angkor from '../art/angkor.webp';
import basket from '../art/basket.webp';
import basketCurve from '../art/basket-curve.webp';
import curve from '../art/curve.webp';
import flower from '../art/flower.webp';
import leaf from '../art/leaf-left.webp';
import { useI18n } from '../lib/i18n';
import { useList } from '../lib/list';
import { useMe } from '../lib/me';

/**
 * The bar and its decorations come from one picture in which the bar is 92 units high and the leaves rise
 * 71 units above it. --u is the size of one unit, so everything keeps fitting together (see "Header" in index.css).
 * Wide screens get one row. Others get the brand on green and the menu on cream below it.
 */
const Art = ({ src, className }: { src: string; className: string }) => <img src={src} alt="" aria-hidden className={`pointer-events-none max-w-none select-none ${className}`} />;

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { user } = useMe();
  const { dishes } = useList();
  const nav = ({ isActive }: { isActive: boolean }) =>
    `border-b-[3px] pt-1.5 pb-0.5 font-semibold whitespace-nowrap hover:border-turmeric ${isActive ? 'border-turmeric' : 'border-transparent'}`;
  return (
    <header className="site-header">
      <div className="bar">
        <div className="bar-green">
          <Art src={angkor} className="art-angkor" />
          <Art src={leaf} className="art-leaf" />
          <Link to="/" className="brand" aria-label="Mhob">
            <img src="/logo.png" alt="" width="56" height="56" className="brand-logo" />
            <span lang="km" className="text-[1.6rem] leading-[1.8] max-[359px]:hidden">ម្ហូប</span>
            <span lang="en" className="text-[1.4rem] max-sm:hidden xl:max-[1535px]:hidden">Mhob</span>
          </Link>
          <Art src={basket} className="art-basket" />
        </div>
        <Art src={curve} className="art-curve" />
        <nav className="bar-nav">
          <NavLink to="/today" className={nav}>{t('navToday')}</NavLink>
          <NavLink to="/food" end className={nav}>{t('library')}</NavLink>
          <NavLink to="/plan" className={nav}>{t('navPlan')}</NavLink>
          <NavLink to="/saved" className={nav}>{user ? t('navSaved') : t('signIn')}</NavLink>
        </nav>
        <Art src={basketCurve} className="art-basket-curve" />
        <div className="bar-tools">
          <NavLink to="/list" aria-label={`${t('list')} (${dishes.length})`} className={({ isActive }) => `relative grid size-11 shrink-0 place-items-center rounded-xl hover:bg-[#0f3a20] ${isActive ? 'bg-[#0f3a20] ring-2 ring-turmeric' : 'bg-[#12401f]'}`}>
            <ShoppingBasket size={24} aria-hidden />
            {!!dishes.length && <span aria-hidden className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-turmeric px-1 text-xs leading-none font-bold text-ink">{dishes.length}</span>}
          </NavLink>
          <div className="flex shrink-0 rounded-xl bg-[#12401f] p-1" role="group" aria-label="Language">
            {(['km', 'en'] as const).map((l) => (
              <button key={l} lang={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                className={`min-h-9 rounded-lg px-3 text-[0.95rem] leading-normal font-semibold ${lang === l ? 'bg-[#fdf4d8] text-leaf' : 'text-rice'}`}>
                {l === 'km' ? 'ខ្មែរ' : 'English'}
              </button>
            ))}
          </div>
        </div>
        <Art src={flower} className="art-flower" />
      </div>
    </header>
  );
}
