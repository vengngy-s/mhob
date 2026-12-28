import { Minus, Plus } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export function Servings({ value, onChange, name }: { value: number; onChange: (n: number) => void; name?: string }) {
  const { t, people } = useI18n();
  const label = (s: string) => (name ? `${s}: ${name}` : s);
  return (
    <div className="flex items-center gap-1">
      <button className="btn btn-line no-print min-w-11 px-0!" aria-label={label(t('fewer'))} disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={18} aria-hidden /></button>
      <output className="min-w-24 text-center font-bold" aria-live="polite">{people(value)}</output>
      <button className="btn btn-line no-print min-w-11 px-0!" aria-label={label(t('moreServings'))} disabled={value >= 50} onClick={() => onChange(value + 1)}><Plus size={18} aria-hidden /></button>
    </div>
  );
}
