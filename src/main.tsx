import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource/young-serif';
import './index.css';
import { I18nProvider } from './lib/i18n';
import { MeProvider } from './lib/me';
import { startOffline } from './lib/install';
import { App } from './App';

startOffline();
createRoot(document.getElementById('root')!).render(
  <I18nProvider><BrowserRouter><MeProvider><App /></MeProvider></BrowserRouter></I18nProvider>,
);
