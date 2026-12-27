import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/noto-sans-khmer';
import '@fontsource/young-serif';
import '@fontsource/moul/khmer-400.css';
import './index.css';
import { I18nProvider } from './lib/i18n';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <I18nProvider><BrowserRouter><App /></BrowserRouter></I18nProvider>,
);
