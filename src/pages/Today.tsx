import { Suggestions } from '../components/Suggestions';
import { useTitle } from '../lib/title';
import { useI18n } from '../lib/i18n';

export function Today() {
  useTitle(useI18n().t('todayTitle'));
  return <Suggestions full />;
}
