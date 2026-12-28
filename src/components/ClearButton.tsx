import { useState } from 'react';
import { useI18n } from '../lib/i18n';

/** Asks once before emptying something. */
export function ClearButton({ label, ask, onClear }: { label: string; ask: string; onClear: () => void }) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  if (!asking) return <button className="btn btn-danger no-print -ml-4" onClick={() => setAsking(true)}>{label}</button>;
  return (
    <div role="alert" className="no-print max-w-[60ch] rounded-xl border border-line p-5">
      <p>{ask}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn btn-danger border-[1.5px] border-chilli" onClick={() => { onClear(); setAsking(false); }}>{t('clearYes')}</button>
        <button className="btn btn-line" onClick={() => setAsking(false)}>{t('clearNo')}</button>
      </div>
    </div>
  );
}
