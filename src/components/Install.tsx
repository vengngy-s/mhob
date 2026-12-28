import { useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { useI18n, type StringKey } from '../lib/i18n';
import { askInstall, isApple, isInsideApp, isPhone, useInstall } from '../lib/install';

/** Installs at once where the browser allows it, and otherwise shows the steps for this phone. */
export function InstallButton({ className }: { className: string }) {
  const { t } = useI18n();
  const { canAsk, installed } = useInstall();
  const dialog = useRef<HTMLDialogElement>(null);
  if (installed) return null;
  const steps: StringKey[] = isInsideApp ? ['installOutside', isApple ? 'installOutsideApple' : 'installOutsideAndroid']
    : isApple ? ['installApple1', 'installApple2', 'installApple3']
    : isPhone ? ['installAndroid1', 'installAndroid2'] : ['installComputer'];
  return (
    <>
      <button className={className} onClick={() => (canAsk ? void askInstall() : dialog.current?.showModal())}><Download size={18} aria-hidden />{t('install')}</button>
      <dialog ref={dialog} aria-labelledby="install-title" className="m-auto w-[min(26rem,calc(100vw-2.5rem))] rounded-xl bg-rice p-6 text-ink backdrop:bg-ink/50">
        <div className="flex items-center gap-4"><img src="/logo.png" alt="" width="56" height="56" className="size-14" /><h2 id="install-title" className="text-2xl">{t('installTitle')}</h2></div>
        <ol className="mt-4 list-decimal space-y-2 pl-6">{steps.map((s) => <li key={s}>{t(s)}</li>)}</ol>
        <button className="btn btn-main mt-6" onClick={() => dialog.current?.close()}>{t('close')}</button>
      </dialog>
    </>
  );
}

const HIDDEN = 'mhob-no-install';
const wasHidden = () => { try { return localStorage.getItem(HIDDEN) === '1'; } catch { return false; } };

/** A quiet suggestion on the home page. Once closed, it does not come back. */
export function InstallCard() {
  const { t } = useI18n();
  const { canAsk, installed } = useInstall();
  const [hidden, setHidden] = useState(wasHidden);
  if (installed || hidden || !(isPhone || canAsk)) return null;
  const hide = () => { setHidden(true); try { localStorage.setItem(HIDDEN, '1'); } catch { /* private browsing */ } };
  return (
    <section aria-labelledby="install-card" className="relative mt-10 flex max-w-2xl gap-4 rounded-xl bg-leaf-soft p-4 pr-12">
      <img src="/logo.png" alt="" width="64" height="64" className="size-16 shrink-0" />
      <div>
        <h2 id="install-card" className="font-sans text-lg leading-snug font-bold">{t('installTitle')}</h2>
        <p className="mt-1 text-[0.98rem] leading-relaxed">{t('installWhy')}</p>
        <InstallButton className="btn btn-main mt-3" />
      </div>
      <button className="absolute top-1.5 right-1.5 grid size-11 place-items-center rounded-lg text-stem hover:bg-rice" aria-label={t('close')} onClick={hide}><X size={20} aria-hidden /></button>
    </section>
  );
}
