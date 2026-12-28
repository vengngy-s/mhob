import { useSyncExternalStore } from 'react';

/** Chrome's own install question, kept until the visitor presses our button. Safari and others have none. */
interface InstallPrompt extends Event { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }
let question: InstallPrompt | null = null;
let installed = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
let state = { canAsk: false, installed };
const listeners = new Set<() => void>();
const tell = () => { state = { canAsk: !!question, installed }; listeners.forEach((l) => l()); };

addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); question = e as InstallPrompt; tell(); });
addEventListener('appinstalled', () => { question = null; installed = true; tell(); });

export const useInstall = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state);
export async function askInstall() {
  const now = question;
  question = null; // It can only be used once.
  await now?.prompt();
  tell();
}

const ua = navigator.userAgent;
/** Newer iPads call themselves a Mac, but no Mac has a touch screen. */
export const isApple = /iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1);
export const isPhone = isApple || /Android/.test(ua);
/** The browser inside Facebook, Messenger, Instagram, TikTok or Line cannot install apps. */
export const isInsideApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview|; wv\)/.test(ua);

export function startOffline() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
